import Link from "next/link";
import { notFound } from "next/navigation";
import { SubmitEvaluation } from "@/components/submit-evaluation";
import { ValuationCard } from "@/components/valuation-card";
import { getSessionUser } from "@/lib/auth";
import { getItem } from "@/lib/catalog";

export default async function EvaluationPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const user = await getSessionUser();
  const { id } = await searchParams;
  const item = id ? await getItem(id) : undefined;

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <h1 className="text-3xl font-semibold tracking-tight">AI evaluation</h1>
        <Link href="/login?next=/sell" className="mt-6 inline-flex text-sm font-medium text-accent">
          Log in
        </Link>
      </div>
    );
  }

  if (!item || item.sellerId !== user.id) {
    notFound();
  }

  return (
    <div>
      <section className="hero-surface">
        <div className="mx-auto max-w-2xl px-4 py-10">
          <p className="text-sm font-semibold text-accent">Sell an item</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">AI evaluation</h1>
          <p className="mt-2 text-muted">
            This valuation cannot be changed by the seller. Submit it for admin review.
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-2xl px-4 py-8 pb-16">
        <ValuationCard item={item} />
        <div className="mt-6">
          {item.status === "AI_EVALUATED" || item.status === "REJECTED" ? (
            <SubmitEvaluation itemId={item.id} />
          ) : item.status === "PENDING_APPROVAL" ? (
            <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent">
              Pending admin review. Log in as Loop Admin to approve it.
            </p>
          ) : item.status === "AVAILABLE" ? (
            <Link href={`/item/${item.id}`} className="text-sm font-medium text-accent">
              Listing is live in the marketplace
            </Link>
          ) : (
            <p className="text-sm text-muted">Status: {item.status}</p>
          )}
        </div>
      </div>
    </div>
  );
}
