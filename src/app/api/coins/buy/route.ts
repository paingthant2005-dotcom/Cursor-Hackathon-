import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { purchaseCoinPackage } from "@/lib/wallet";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to buy coins." }, { status: 401 });
  }

  const body = (await request.json()) as { coins?: number; paymentMethod?: string };
  const result = await purchaseCoinPackage(user.id, Number(body.coins), body.paymentMethod);

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({
    message: `Payment successful — ${result.coins.toLocaleString("en-US")} Loop Coins added.`,
    coins: result.coins,
    balance: result.balance,
  });
}
