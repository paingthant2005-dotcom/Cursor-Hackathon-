import { NextResponse } from "next/server";
import { createSessionToken, findDemoUserByEmail, verifyUserPassword } from "@/lib/auth";
import { SESSION_COOKIE } from "@/lib/constants";

export async function POST(request: Request) {
  const body = (await request.json()) as { email?: string; password?: string };
  const user = await findDemoUserByEmail(body.email ?? "");

  if (!user || !(await verifyUserPassword(user, body.password ?? ""))) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const token = await createSessionToken(user.id);
  const response = NextResponse.json({ ok: true, name: user.name });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
