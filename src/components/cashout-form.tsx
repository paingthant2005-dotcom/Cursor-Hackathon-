"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CoinAmount } from "@/components/coin-amount";
import { PaymentMethodPicker } from "@/components/payment-method-picker";
import { type PaymentMethodId } from "@/lib/constants";

export function CashoutForm({ balance }: { balance: number }) {
  const router = useRouter();
  const [coinAmount, setCoinAmount] = useState(Math.min(balance, 1000) || 0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("KPAY");
  const [paymentAccount, setPaymentAccount] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");

    try {
      const response = await fetch("/api/cashout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coinAmount, paymentMethod, paymentAccount }),
      });
      const data = (await response.json()) as { error?: string; message?: string };

      if (!response.ok) {
        setError(data.error ?? "Cash-out could not be submitted.");
        return;
      }

      setMessage(data.message ?? "Cash-out request submitted");
      router.refresh();
    } catch {
      setError("Cash-out could not be submitted. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (message) {
    return (
      <div className="surface-card p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
          Request sent
        </p>
        <p className="mt-2 text-lg font-semibold">{message}</p>
        <p className="mt-2 text-sm text-muted">
          An admin can review this later. Coins were reserved from your wallet.
        </p>
        <button type="button" onClick={() => router.push("/wallet")} className="btn-primary mt-6">
          Back to wallet
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="surface-card space-y-5 p-5 sm:p-6">
      <p className="flex items-center gap-2 text-sm text-muted">
        Available <CoinAmount value={balance} size="sm" />
      </p>
      <label className="field-label">
        Coin amount
        <input
          type="number"
          min={1}
          max={balance}
          value={coinAmount || ""}
          onChange={(event) => setCoinAmount(Number(event.target.value))}
          className="field-input"
          required
        />
      </label>
      <div>
        <p className="field-label">Payment method</p>
        <div className="mt-2">
          <PaymentMethodPicker value={paymentMethod} onChange={setPaymentMethod} />
        </div>
      </div>
      <label className="field-label">
        Account / phone / bank details
        <input
          value={paymentAccount}
          onChange={(event) => setPaymentAccount(event.target.value)}
          placeholder="09xxxxxxx or bank account"
          className="field-input"
          required
        />
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <button
        type="submit"
        disabled={pending || balance <= 0}
        className="btn-primary w-full disabled:opacity-60"
      >
        {pending ? "Submitting..." : "Submit cash-out"}
      </button>
    </form>
  );
}
