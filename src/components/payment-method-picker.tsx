"use client";

import { PAYMENT_METHODS, type PaymentMethodId } from "@/lib/constants";

export function PaymentMethodPicker({
  value,
  onChange,
}: {
  value: PaymentMethodId;
  onChange: (id: PaymentMethodId) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {PAYMENT_METHODS.map((method) => (
        <button
          key={method.id}
          type="button"
          onClick={() => onChange(method.id)}
          className={`rounded-[1.25rem] border px-4 py-3 text-left transition ${
            value === method.id
              ? "border-accent bg-accent-soft text-accent"
              : "border-line bg-card hover:border-accent"
          }`}
        >
          <span className="block text-sm font-semibold">{method.label}</span>
          <span className="mt-1 block text-xs text-muted">Simulated MMK payment</span>
        </button>
      ))}
    </div>
  );
}
