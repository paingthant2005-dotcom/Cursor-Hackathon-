import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { addReview } from "@/lib/store";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to leave a rating." }, { status: 401 });
  }

  const body = (await request.json()) as {
    transactionId?: string;
    rating?: number;
    comment?: string;
  };

  const result = await addReview(
    user.id,
    body.transactionId ?? "",
    Number(body.rating),
    body.comment ?? "",
  );
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ review: result.review });
}
