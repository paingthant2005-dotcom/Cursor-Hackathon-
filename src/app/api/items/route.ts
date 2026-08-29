import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { CATEGORIES, LOCATIONS, type Category, type Location } from "@/lib/constants";
import { createEvaluatedItem } from "@/lib/store";
import type { AiEvaluation } from "@/lib/types";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to submit a product." }, { status: 401 });
  }

  const body = (await request.json()) as {
    description?: string;
    category?: string;
    brand?: string;
    model?: string;
    age?: string;
    specifications?: string;
    additionalInfo?: string;
    images?: string[];
    location?: string;
    evaluation?: AiEvaluation;
    recommendedCoins?: number;
  };

  const brand = body.brand?.trim() ?? "";
  const model = body.model?.trim() ?? "";
  const images = body.images ?? [];
  const description = [body.description, body.specifications, body.additionalInfo]
    .filter((part) => part && part.trim())
    .join("\n\n");

  if (!images.length) {
    return NextResponse.json(
      { error: "Please upload a clear image of the product." },
      { status: 400 },
    );
  }
  if (!CATEGORIES.includes(body.category as Category) || !brand || !model) {
    return NextResponse.json(
      { error: "Add category, brand, and model before submitting." },
      { status: 400 },
    );
  }
  if (!body.evaluation || !body.recommendedCoins) {
    return NextResponse.json({ error: "Request an AI evaluation first." }, { status: 400 });
  }

  try {
    const item = await createEvaluatedItem({
      sellerId: user.id,
      description: description || `${brand} ${model}`,
      category: body.category as Category,
      brand,
      model,
      age: body.age?.trim() ?? "",
      images,
      location: LOCATIONS.includes(body.location as Location)
        ? (body.location as Location)
        : user.location,
      evaluation: body.evaluation,
      recommendedCoins: body.recommendedCoins,
    });
    return NextResponse.json({ item });
  } catch (error) {
    console.error("Create item failed", error);
    return NextResponse.json(
      { error: "The listing could not be created. Try a smaller photo and submit again." },
      { status: 500 },
    );
  }
}
