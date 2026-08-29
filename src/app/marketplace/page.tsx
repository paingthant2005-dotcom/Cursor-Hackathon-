import { ProductCard } from "@/components/product-card";
import { CATEGORIES, CATEGORY_LABELS } from "@/lib/constants";
import { listAvailableItems } from "@/lib/catalog";
import { classNames } from "@/lib/utils";
import Link from "next/link";

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;
  const items = await listAvailableItems({ q, category });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Marketplace</h1>
      <p className="mt-2 text-muted">
        Browse admin-approved listings with Loop Coin prices.
      </p>

      <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        <Link
          href={q ? `/marketplace?q=${encodeURIComponent(q)}` : "/marketplace"}
          className={classNames(
            "shrink-0 rounded-full border px-3 py-1.5 text-sm",
            !category
              ? "border-accent bg-accent-soft text-accent"
              : "border-line bg-card",
          )}
        >
          All
        </Link>
        {CATEGORIES.map((name) => {
          const params = new URLSearchParams();
          if (q) params.set("q", q);
          params.set("category", name);
          return (
            <Link
              key={name}
              href={`/marketplace?${params.toString()}`}
              className={classNames(
                "shrink-0 rounded-full border px-3 py-1.5 text-sm",
                category === name
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-line bg-card",
              )}
            >
              {CATEGORY_LABELS[name]}
            </Link>
          );
        })}
      </div>

      {q ? (
        <p className="mt-5 text-sm text-muted">
          Results for “{q}”{category ? ` in ${category}` : ""}
        </p>
      ) : null}

      {items.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-line bg-card p-8 text-muted">
          No products match that search. Try another brand, model, or category.
        </p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
