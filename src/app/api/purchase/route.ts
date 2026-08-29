import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { purchaseItem } from "@/lib/store";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to buy with Loop Coins." }, { status: 401 });
  }

  const body = (await request.json()) as { itemId?: string };
  const result = await purchaseItem(user.id, body.itemId ?? "");
  if ("error" in result) {
    const sold = result.error.includes("already been sold");
    return NextResponse.json({ error: result.error }, { status: sold ? 409 : 400 });
  }

  return NextResponse.json({
    message: `Purchase successful. Contact the seller to arrange pickup or delivery.`,
    purchase: result.purchase,
    balance: result.buyerBalance,
  });
}
