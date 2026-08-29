"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminProductActions({
  itemId,
  recommendedCoins,
}: {
  itemId: string;
  recommendedCoins: number;
}) {
  const router = useRouter();
  const [coinPrice, setCoinPrice] = useState(recommendedCoins);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function send(path: "approve" | "reject") {
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/items/${itemId}/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coinPrice }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not update this listing.");
        return;
      }
      router.refresh();
    } catch {
      setError("Could not update this listing. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm">
        Final Loop Coin price
        <input
          type="number"
          min={1}
          value={coinPrice}
          onChange={(event) => setCoinPrice(Number(event.target.value))}
          className="mt-1 w-full rounded-xl border border-line px-3 py-2"
        />
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => send("approve")}
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          Approve
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => send("reject")}
          className="rounded-full border border-line px-4 py-2 text-sm disabled:opacity-60"
        >
          Reject
        </button>
      </div>
    </div>
  );
}
