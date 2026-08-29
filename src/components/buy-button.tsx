"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CoinAmount } from "@/components/coin-amount";

export function BuyButton({
  itemId,
  title,
  coinPrice,
}: {
  itemId: string;
  title: string;
  coinPrice: number;
}) {
  const router = useRouter();
  const [step, setStep] = useState<"ready" | "confirm" | "done">("ready");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function confirm() {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
      });
      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) {
        setError(data.error ?? "Purchase could not be completed.");
        return;
      }
      setMessage(data.message ?? "Purchase successful.");
      setStep("done");
      router.refresh();
    } catch {
      setError("Purchase could not be completed. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (step === "done") {
    return (
      <div className="space-y-3">
        <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent">{message}</p>
        <Link href="/transactions" className="text-sm font-medium text-accent">
          View transaction
        </Link>
      </div>
    );
  }

  if (step === "confirm") {
    return (
      <div className="space-y-3">
        <p className="text-sm">
          Purchase {title} for <CoinAmount value={coinPrice} size="sm" />?
        </p>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={pending}
            onClick={confirm}
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
          >
            {pending ? "Buying..." : "Confirm Purchase"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => setStep("ready")}
            className="rounded-full border border-line px-5 py-2.5 text-sm"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setStep("confirm")}
      className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white"
    >
      Buy with Loop Coins
    </button>
  );
}
