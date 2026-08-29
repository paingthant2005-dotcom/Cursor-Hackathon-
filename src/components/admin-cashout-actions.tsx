"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CashoutStatus } from "@/lib/types";

export function AdminCashoutActions({
  requestId,
  status,
}: {
  requestId: string;
  status: CashoutStatus;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function update(next: CashoutStatus) {
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/cashouts/${requestId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not update this request.");
        return;
      }
      router.refresh();
    } catch {
      setError("Could not update this request. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (status !== "PENDING") {
    return <p className="text-xs uppercase tracking-wide text-muted">{status}</p>;
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => update("APPROVED")}
          className="rounded-full bg-accent px-3 py-1.5 text-xs font-medium text-white"
        >
          Approve
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => update("COMPLETED")}
          className="rounded-full border border-line px-3 py-1.5 text-xs"
        >
          Complete
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => update("REJECTED")}
          className="rounded-full border border-line px-3 py-1.5 text-xs"
        >
          Reject
        </button>
      </div>
      {error ? <p className="text-xs text-red-700">{error}</p> : null}
    </div>
  );
}
