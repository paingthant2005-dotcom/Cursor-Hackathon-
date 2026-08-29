"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LOCATIONS, type Location } from "@/lib/constants";
import { safeNextPath } from "@/lib/utils";

export function SignupForm({ next = "/" }: { next?: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [location, setLocation] = useState<Location>("Yangon");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);
    setError("");

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, location }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error ?? "Could not create this account.");
        return;
      }

      router.push(safeNextPath(next));
      router.refresh();
    } catch {
      setError("Could not create this account. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block text-sm">
        Name
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-1 w-full rounded-xl border border-line bg-card px-3 py-2"
          required
        />
      </label>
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
          minLength={6}
          required
        />
      </label>
      <label className="block text-sm">
        Confirm password
        <input
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          className="mt-1 w-full rounded-xl border border-line bg-card px-3 py-2"
          type="password"
          minLength={6}
          required
        />
      </label>
      <label className="block text-sm">
        Location
        <select
          value={location}
          onChange={(event) => setLocation(event.target.value as Location)}
          className="mt-1 w-full rounded-xl border border-line bg-card px-3 py-2"
        >
          {LOCATIONS.map((place) => (
            <option key={place} value={place}>
              {place}
            </option>
          ))}
        </select>
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-accent py-2.5 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending ? "Creating account..." : "Create account"}
      </button>
    </form>
  );
}
