import Link from "next/link";
import { AdminNav } from "@/components/admin-nav";
import { AdminProductActions } from "@/components/admin-product-actions";
import { ProductImage } from "@/components/product-image";
import { ValuationCard } from "@/components/valuation-card";
import { getSessionUser } from "@/lib/auth";
import { listPendingItems } from "@/lib/store";
import { CoinAmount } from "@/components/coin-amount";

export default async function AdminProductsPage() {
  const user = await getSessionUser();

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <h1 className="text-3xl font-semibold tracking-tight">Product approval</h1>
        <p className="mt-3 text-muted">Log in as Loop Admin to review listings.</p>
        <Link href="/login?next=/admin/products" className="mt-6 inline-flex text-sm font-medium text-accent">
          Go to login
        </Link>
      </div>
    );
  }

  const pending = await listPendingItems();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <AdminNav />
      <h1 className="text-3xl font-semibold tracking-tight">Product approval</h1>
      <p className="mt-2 text-muted">
        Review the AI evaluation, then approve or adjust the Loop Coin price.
      </p>

      {pending.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-line bg-card p-6 text-sm text-muted">
          No listings are waiting for review.
        </p>
      ) : (
        <div className="mt-8 space-y-8">
          {pending.map((item) => (
            <article key={item.id} className="rounded-3xl border border-line bg-card p-5">
              <div className="grid gap-5 sm:grid-cols-[160px_1fr]">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-accent-soft">
                  <ProductImage
                    src={item.images[0] ?? ""}
                    alt={item.title}
                    sizes="200px"
                  />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">{item.title}</h2>
                  <p className="mt-1 text-sm text-muted">
                    {item.category} · {item.brand} {item.model} · {item.location}
                  </p>
                  <p className="mt-2 text-sm">
                    AI value <CoinAmount value={item.aiCoinValue} size="sm" />
                  </p>
                  <p className="mt-3 text-sm leading-6 text-muted">{item.description}</p>
                </div>
              </div>
              <div className="mt-5">
                <ValuationCard item={item} />
              </div>
              <div className="mt-5">
                <AdminProductActions
                  itemId={item.id}
                  recommendedCoins={item.aiCoinValue}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
