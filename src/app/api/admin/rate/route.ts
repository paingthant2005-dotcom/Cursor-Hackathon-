import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { setCoinRate } from "@/lib/store";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const body = (await request.json()) as { rate?: number };
  const result = await setCoinRate(Number(body.rate), user.id);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ rate: result.rate });
}
