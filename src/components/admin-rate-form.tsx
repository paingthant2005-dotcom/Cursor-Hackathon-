"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function AdminRateForm({ rate }: { rate: number }) {
  const router = useRouter();
  const [value, setValue] = useState(rate);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/admin/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rate: value }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not update the rate.");
        return;
      }
      router.refresh();
    } catch {
      setError("Could not update the rate. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-3">
      <label className="text-sm">
        1 Coin = 
        <input
          type="number"
          min={1}
          value={value}
          onChange={(event) => setValue(Number(event.target.value))}
          className="ml-2 w-24 rounded-xl border border-line px-3 py-2"
        />{" "}
        MMK
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending ? "Saving..." : "Save rate"}
      </button>
      {error ? <p className="w-full text-sm text-red-700">{error}</p> : null}
    </form>
  );
}
