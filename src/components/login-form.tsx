"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { DEMO_USERS } from "@/lib/demo-data";
import { DEMO_PASSWORD } from "@/lib/constants";
import { safeNextPath } from "@/lib/utils";

export function LoginForm({ next = "/" }: { next?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_USERS[0].email);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Could not log in.");
        return;
      }

      router.push(safeNextPath(next));
      router.refresh();
    } catch {
      setError("Could not log in. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {DEMO_USERS.map((user) => (
          <button
            key={user.id}
            type="button"
            onClick={() => setEmail(user.email)}
            className={`rounded-full border px-3 py-1.5 text-sm ${
              email === user.email
                ? "border-accent bg-accent-soft text-accent"
                : "border-line bg-card"
            }`}
          >
            {user.name}
          </button>
        ))}
      </div>
      <label className="block text-sm">
        Email
        <input
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1 w-full rounded-xl border border-line bg-card px-3 py-2"
          type="email"
          required
        />
      </label>
      <label className="block text-sm">
        Password
        <input
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1 w-full rounded-xl border border-line bg-card px-3 py-2"
          type="password"
          required
        />
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-accent py-2.5 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending ? "Signing in..." : "Enter Loop"}
      </button>
      <p className="text-xs text-muted">
        Demo accounts use password {DEMO_PASSWORD}. Signed-up accounts use their
        own password.
      </p>
    </form>
  );
}
