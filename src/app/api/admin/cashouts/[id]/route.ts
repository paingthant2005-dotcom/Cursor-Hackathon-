import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { updateCashoutStatus } from "@/lib/store";
import type { CashoutStatus } from "@/lib/types";

const STATUSES: CashoutStatus[] = ["PENDING", "APPROVED", "COMPLETED", "REJECTED"];

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await params;
  const body = (await request.json()) as { status?: string };
  if (!STATUSES.includes(body.status as CashoutStatus)) {
    return NextResponse.json({ error: "Choose a valid cash-out status." }, { status: 400 });
  }

  const result = await updateCashoutStatus(id, body.status as CashoutStatus);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ request: result.request });
}
