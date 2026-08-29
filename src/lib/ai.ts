import { z } from "zod";
import {
  CATEGORIES,
  CONDITIONS,
  DEFAULT_COIN_RATE,
  type Category,
  type Condition,
} from "./constants";
import { mmkToCoins } from "./utils";
import type { AiEvaluation } from "./types";

const evaluationSchema = z.object({
  productName: z.string().min(1),
  category: z.string().min(1),
  brand: z.string().min(1),
  model: z.string().min(1),
  condition: z.string().min(1),
  observations: z.array(z.string()).default([]),
  warnings: z.array(z.string()).default([]),
  estimatedMinMMK: z.coerce.number().positive().transform(Math.round),
  estimatedMaxMMK: z.coerce.number().positive().transform(Math.round),
  recommendedMMK: z.coerce.number().positive().transform(Math.round),
  confidence: z.coerce.number().min(1).max(100).transform(Math.round),
});

export type EvaluateInput = {
  images: string[];
  category: Category;
  brand: string;
  model: string;
  age: string;
  specifications: string;
  additionalInfo: string;
};

function parseDataUrl(image: string) {
  const match = image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

function normalizeCategory(value: string, fallback: Category): Category {
  const text = value.toLowerCase();
  if (CATEGORIES.includes(value as Category)) return value as Category;
  if (text.includes("phone") || text.includes("smart")) return "Smartphones";
  if (text.includes("laptop") || text.includes("notebook") || text.includes("macbook")) {
    return "Laptops";
  }
  if (text.includes("game") || text.includes("console") || text.includes("controller")) {
    return "Gaming Devices";
  }
  if (text.includes("furniture") || text.includes("chair") || text.includes("desk") || text.includes("shelf")) {
    return "Furniture";
  }
  if (text.includes("electron") || text.includes("monitor") || text.includes("speaker")) {
    return "Electronics";
  }
  return fallback;
}

function normalizeCondition(value: string): Condition {
  const text = value.toLowerCase();
  if (text.includes("excellent") || text.includes("like new") || text.includes("mint")) {
    return "Excellent";
  }
  if (text.includes("poor") || text.includes("bad") || text.includes("heavy wear")) {
    return "Poor";
  }
  if (text.includes("fair") || text.includes("average") || text.includes("used")) {
    return "Fair";
  }
  return "Good";
}

function fallbackEvaluation(input: EvaluateInput): AiEvaluation {
  const bases: Record<Category, number> = {
    Smartphones: 400000,
    Laptops: 450000,
    "Gaming Devices": 50000,
    Electronics: 80000,
    Furniture: 90000,
  };
  const recommended = bases[input.category];
  const name = [input.brand, input.model].filter(Boolean).join(" ") || input.category;

  return {
    productName: name,
    category: input.category,
    brand: input.brand || "Unknown",
    model: input.model || "Unknown",
    condition: "Good",
    observations: [
      "Visible condition estimated from seller-provided information",
      "Listing includes category, brand, and model",
    ],
    warnings: [
      "Image analysis was limited, so Loop used a prototype estimate",
      "Battery health, internals, and hidden damage are unverified",
    ],
    estimatedMinMMK: Math.round(recommended * 0.9),
    estimatedMaxMMK: Math.round(recommended * 1.1),
    recommendedMMK: recommended,
    confidence: 62,
  };
}

function extractJson(text: string) {
  const fenced = text.match(/\{[\s\S]*\}/);
  return JSON.parse(fenced ? fenced[0] : text);
}

function getGroqApiKey() {
  return process.env.AI_API_KEY || process.env.GROQ_API_KEY || "";
}

function toEvaluation(raw: z.infer<typeof evaluationSchema>, input: EvaluateInput): AiEvaluation {
  return {
    productName: raw.productName,
    category: normalizeCategory(raw.category, input.category),
    brand: raw.brand || input.brand || "Unknown",
    model: raw.model || input.model || "Unknown",
    condition: normalizeCondition(raw.condition),
    observations: raw.observations.length ? raw.observations : ["Visible details were limited"],
    warnings: raw.warnings.length
      ? raw.warnings
      : ["Battery health and hidden damage are unverified"],
    estimatedMinMMK: Math.min(raw.estimatedMinMMK, raw.recommendedMMK, raw.estimatedMaxMMK),
    estimatedMaxMMK: Math.max(raw.estimatedMinMMK, raw.recommendedMMK, raw.estimatedMaxMMK),
    recommendedMMK: raw.recommendedMMK,
    confidence: raw.confidence,
  };
}

async function evaluateWithGroq(input: EvaluateInput): Promise<AiEvaluation> {
  const key = getGroqApiKey();
  if (!key) {
    throw new Error("NO_KEY");
  }

  const content: Array<Record<string, unknown>> = [
    {
      type: "text",
      text: `You evaluate second-hand products for Loop, a Myanmar marketplace.
Analyze only visible evidence in the images and the seller notes.
Never claim certainty about hidden attributes such as battery health.
If something cannot be seen, mark it unknown or add a warning.
Identify category, brand, model, and visible condition.
Condition must be one of: Excellent, Good, Fair, Poor.
Category must be one of: ${CATEGORIES.join(", ")}.
Give a realistic second-hand MMK range and a recommended MMK value.
Return a JSON object with keys:
productName, category, brand, model, condition, observations, warnings,
estimatedMinMMK, estimatedMaxMMK, recommendedMMK, confidence.

Seller information:
category=${input.category}
brand=${input.brand}
model=${input.model}
age=${input.age}
specifications=${input.specifications}
additionalInfo=${input.additionalInfo}`,
    },
  ];

  for (const image of input.images.slice(0, 3)) {
    if (!parseDataUrl(image)) {
      throw new Error("INVALID_IMAGE");
    }
    content.push({
      type: "image_url",
      image_url: { url: image },
    });
  }

  const models = ["qwen/qwen3.6-27b", "qwen/qwen3.8-27b"];
  const formats: Array<"json_object" | undefined> = ["json_object", undefined];
  let lastError = "AI_FAILED";

  for (const model of models) {
    for (const format of formats) {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          max_completion_tokens: 1024,
          ...(format ? { response_format: { type: format } } : {}),
          messages: [{ role: "user", content }],
        }),
      });

      const payload = (await response.json()) as {
        error?: { message?: string };
        choices?: Array<{ message?: { content?: string } }>;
      };

      if (!response.ok) {
        lastError = payload.error?.message ?? `Groq ${response.status}`;
        console.error("Groq evaluate failed", model, lastError);
        continue;
      }

      const text = payload.choices?.[0]?.message?.content;
      if (!text) {
        lastError = "Empty Groq response";
        continue;
      }

      try {
        const parsed = evaluationSchema.safeParse(extractJson(text));
        if (!parsed.success) {
          lastError = "Groq JSON did not match the expected valuation shape";
          console.error("Groq evaluate parse failed", parsed.error.flatten());
          continue;
        }
        return toEvaluation(parsed.data, input);
      } catch {
        lastError = "Groq response was not valid JSON";
      }
    }
  }

  throw new Error(lastError);
}

export async function evaluateProduct(input: EvaluateInput) {
  if (input.images.length === 0) {
    return { error: "Please upload a clear image of the product." as const };
  }

  try {
    if (!getGroqApiKey()) {
      const evaluation = fallbackEvaluation(input);
      return {
        evaluation,
        recommendedCoins: mmkToCoins(evaluation.recommendedMMK, DEFAULT_COIN_RATE),
      };
    }

    const evaluation = await evaluateWithGroq(input);
    return {
      evaluation,
      recommendedCoins: mmkToCoins(evaluation.recommendedMMK, DEFAULT_COIN_RATE),
    };
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_IMAGE") {
      return { error: "Please upload a clear image of the product." as const };
    }
    console.error("Product evaluation failed", error);
    const evaluation = fallbackEvaluation(input);
    return {
      evaluation,
      recommendedCoins: mmkToCoins(evaluation.recommendedMMK, DEFAULT_COIN_RATE),
    };
  }
}
