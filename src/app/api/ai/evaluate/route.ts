import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { evaluateProduct } from "@/lib/ai";
import { CATEGORIES, type Category } from "@/lib/constants";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to evaluate a product." }, { status: 401 });
  }

  const body = (await request.json()) as {
    images?: string[];
    category?: string;
    brand?: string;
    model?: string;
    age?: string;
    specifications?: string;
    additionalInfo?: string;
  };

  if (!CATEGORIES.includes(body.category as Category)) {
    return NextResponse.json({ error: "Choose a valid category." }, { status: 400 });
  }

  const result = await evaluateProduct({
    images: body.images ?? [],
    category: body.category as Category,
    brand: body.brand?.trim() ?? "",
    model: body.model?.trim() ?? "",
    age: body.age?.trim() ?? "",
    specifications: body.specifications?.trim() ?? "",
    additionalInfo: body.additionalInfo?.trim() ?? "",
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json(result);
}
