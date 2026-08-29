import { CoinAmount } from "@/components/coin-amount";
import type { WalletTransaction } from "@/lib/types";

export function WalletHistory({
  transactions,
}: {
  transactions: WalletTransaction[];
}) {
  if (transactions.length === 0) {
    return (
      <p className="surface-card p-6 text-sm text-muted">No wallet activity yet.</p>
    );
  }

  return (
    <ul className="surface-card divide-y divide-line">
      {transactions.map((row) => {
        const incoming = row.amount > 0;
        return (
          <li key={row.id} className="flex items-start justify-between gap-4 px-5 py-4">
            <div className="flex min-w-0 items-start gap-3">
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                  incoming ? "bg-accent-soft text-accent" : "bg-[#fff8e8] text-[#7a5a18]"
                }`}
              >
                {incoming ? "+" : "−"}
              </span>
              <div className="min-w-0">
                <CoinAmount value={row.amount} size="sm" signed />
                <p className="mt-1 text-sm text-muted">{row.description}</p>
              </div>
            </div>
            <p className="shrink-0 text-xs text-muted">
              {new Date(row.createdAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
