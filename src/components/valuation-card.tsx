import { CoinAmount } from "@/components/coin-amount";
import { conditionStars, formatMMK } from "@/lib/utils";
import type { DemoItem } from "@/lib/types";

export function ValuationCard({ item }: { item: DemoItem }) {
  const stars = conditionStars(item.aiCondition);

  return (
    <section className="rounded-[1.25rem] border border-line bg-card p-5 shadow-[0_8px_24px_rgba(18,38,28,0.05)] sm:p-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
        AI evaluation
      </p>
      <h2 className="mt-3 text-xl font-semibold tracking-tight">{item.aiIdentification}</h2>
      <p className="mt-2 text-sm text-muted">
        <span className="text-star">{"★".repeat(stars)}</span>
        <span className="text-line">{"★".repeat(5 - stars)}</span> {item.aiCondition}
      </p>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-background px-4 py-3">
          <dt className="text-[11px] uppercase tracking-wide text-muted">
            Estimated market value
          </dt>
          <dd className="mt-1 font-medium">
            {formatMMK(item.aiEstimatedMin)}–{formatMMK(item.aiEstimatedMax)}
          </dd>
        </div>
        <div className="rounded-2xl bg-background px-4 py-3">
          <dt className="text-[11px] uppercase tracking-wide text-muted">
            Recommended value
          </dt>
          <dd className="mt-1 font-medium">{formatMMK(item.aiRecommendedValue)}</dd>
        </div>
        <div className="rounded-2xl bg-accent-soft px-4 py-3">
          <dt className="text-[11px] uppercase tracking-wide text-accent">
            Recommended Loop value
          </dt>
          <dd className="mt-1">
            <CoinAmount value={item.aiCoinValue} />
          </dd>
        </div>
        <div className="rounded-2xl bg-background px-4 py-3">
          <dt className="text-[11px] uppercase tracking-wide text-muted">AI confidence</dt>
          <dd className="mt-1 font-medium">{item.aiConfidence}%</dd>
        </div>
      </dl>
      <ul className="mt-5 space-y-1.5 text-sm">
        {item.aiObservations.map((note) => (
          <li key={note}>✓ {note}</li>
        ))}
        {item.aiWarnings.map((note) => (
          <li key={note} className="text-muted">
            ⚠ {note}
          </li>
        ))}
      </ul>
    </section>
  );
}
