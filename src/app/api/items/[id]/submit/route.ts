import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { submitItemForApproval } from "@/lib/store";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Log in to submit a listing." }, { status: 401 });
  }

  const { id } = await params;
  const result = await submitItemForApproval(id, user.id);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ item: result.item });
}
