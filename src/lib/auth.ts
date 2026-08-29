import { cache } from "react";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { jwtVerify, SignJWT } from "jose";
import { DEMO_PASSWORD, SESSION_COOKIE } from "./constants";
import { DEMO_USERS } from "./demo-data";
import { getStoreUser, getStoreUserByEmail } from "./store";
import type { DemoUser } from "./types";

type SessionPayload = {
  userId: string;
};

function getSecret() {
  return new TextEncoder().encode(
    process.env.AUTH_SECRET || "loop-mvp-demo-secret-change-me",
  );
}

export async function createSessionToken(userId: string) {
  return new SignJWT({ userId } satisfies SessionPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function readSessionUserId(token: string) {
  const { payload } = await jwtVerify(token, getSecret());
  return typeof payload.userId === "string" ? payload.userId : null;
}

export async function findDemoUserByEmail(email: string) {
  return getStoreUserByEmail(email);
}

export function verifyDemoPassword(password: string) {
  return password === DEMO_PASSWORD;
}

const DEMO_EMAILS = new Set(DEMO_USERS.map((user) => user.email.toLowerCase()));

export async function verifyUserPassword(user: DemoUser, password: string) {
  if (user.passwordHash) {
    return bcrypt.compare(password, user.passwordHash);
  }
  if (DEMO_EMAILS.has(user.email.toLowerCase())) {
    return password === DEMO_PASSWORD;
  }
  return false;
}

export const getSessionUser = cache(async (): Promise<DemoUser | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const userId = await readSessionUserId(token);
    if (!userId) return null;
    return await getStoreUser(userId);
  } catch {
    return null;
  }
});
