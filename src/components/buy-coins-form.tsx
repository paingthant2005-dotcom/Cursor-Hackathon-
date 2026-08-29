"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CoinAmount } from "@/components/coin-amount";
import { PaymentMethodPicker } from "@/components/payment-method-picker";
import { COIN_PACKAGES, paymentMethodLabel, type PaymentMethodId } from "@/lib/constants";
import { formatCoins, formatMMK } from "@/lib/utils";

export function BuyCoinsForm({ rate }: { rate: number }) {
  const router = useRouter();
  const [coins, setCoins] = useState<(typeof COIN_PACKAGES)[number]["coins"]>(
    COIN_PACKAGES[0].coins,
  );
  const [step, setStep] = useState<"select" | "confirm" | "done">("select");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("KPAY");

  const selected = COIN_PACKAGES.find((pack) => pack.coins === coins)!;
  const price = selected.coins * rate;

  async function confirmPurchase() {
    setPending(true);
    setError("");

    try {
      const response = await fetch("/api/coins/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coins: selected.coins, paymentMethod }),
      });
      const data = (await response.json()) as { error?: string; message?: string };

      if (!response.ok) {
        setError(data.error ?? "Payment could not be completed.");
        return;
      }

      setMessage(data.message ?? `Payment successful — ${formatCoins(selected.coins)} added.`);
      setStep("done");
      router.refresh();
    } catch {
      setError("Payment could not be completed. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (step === "done") {
    return (
      <div className="surface-card p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
          Payment successful
        </p>
        <p className="mt-2 text-lg font-semibold">{message}</p>
        <button type="button" onClick={() => router.push("/wallet")} className="btn-primary mt-6">
          View wallet
        </button>
      </div>
    );
  }

  if (step === "confirm") {
    return (
      <div className="surface-card p-6">
        <p className="text-sm text-muted">Simulated {paymentMethodLabel(paymentMethod)}</p>
        <h2 className="mt-2 text-xl font-semibold">
          Pay {formatMMK(price)} for <CoinAmount value={selected.coins} size="sm" />?
        </h2>
        <p className="mt-2 text-sm text-muted">
          No real payment is charged. Coins are added immediately after confirm.
        </p>
        {error ? <p className="mt-4 text-sm text-red-700">{error}</p> : null}
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={pending}
            onClick={confirmPurchase}
            className="btn-primary disabled:opacity-60"
          >
            {pending ? "Processing..." : "Confirm payment"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => setStep("select")}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {COIN_PACKAGES.map((pack) => (
        <label
          key={pack.coins}
          className={`flex cursor-pointer items-center justify-between gap-4 rounded-[1.25rem] border px-5 py-4 transition ${
            coins === pack.coins
              ? "border-accent bg-accent-soft"
              : "border-line bg-card hover:border-accent"
          }`}
        >
          <span>
            <CoinAmount value={pack.coins} />
            <span className="mt-1 block text-sm text-muted">{formatMMK(pack.coins * rate)}</span>
          </span>
          <input
            type="radio"
            name="package"
            checked={coins === pack.coins}
            onChange={() => setCoins(pack.coins)}
            className="accent-[var(--accent)]"
          />
        </label>
      ))}
      <div className="pt-2">
        <p className="mb-2 text-sm font-medium">Pay with</p>
        <PaymentMethodPicker value={paymentMethod} onChange={setPaymentMethod} />
      </div>
      <button type="button" onClick={() => setStep("confirm")} className="btn-primary mt-2 w-full">
        Buy with {paymentMethodLabel(paymentMethod)}
      </button>
    </div>
  );
}
