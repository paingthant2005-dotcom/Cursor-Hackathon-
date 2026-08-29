import { NextResponse } from "next/server";
import { createSessionToken } from "@/lib/auth";
import { SESSION_COOKIE } from "@/lib/constants";
import { createUser } from "@/lib/store";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    name?: string;
    email?: string;
    password?: string;
    location?: string;
  };

  const result = await createUser({
    name: body.name ?? "",
    email: body.email ?? "",
    password: body.password ?? "",
    location: body.location ?? "",
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const token = await createSessionToken(result.user.id);
  const response = NextResponse.json({
    ok: true,
    name: result.user.name,
    email: result.user.email,
  });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
