import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { submitCashout } from "@/lib/wallet";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to request a cash-out." }, { status: 401 });
  }

  const body = (await request.json()) as {
    coinAmount?: number;
    paymentMethod?: string;
    paymentAccount?: string;
  };

  const result = await submitCashout(
    user.id,
    Number(body.coinAmount),
    body.paymentMethod ?? "",
    body.paymentAccount ?? "",
  );

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({
    message: "Cash-out request submitted",
    balance: result.balance,
    request: result.request,
  });
}
