import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { listWalletTransactions } from "@/lib/store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to view transactions." }, { status: 401 });
  }

  return NextResponse.json({
    balance: user.coinBalance,
    transactions: await listWalletTransactions(user.id),
  });
}
