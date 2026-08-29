import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { CATEGORIES, CATEGORY_LABELS, TAGLINE } from "@/lib/constants";
import { listFeaturedItems, listTrendingItems } from "@/lib/catalog";

export default async function HomePage() {
  const trending = await listTrendingItems(4);
  const featured = await listFeaturedItems(8);

  return (
    <div>
      <section className="hero-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <p className="text-sm font-semibold tracking-tight text-accent">Loop</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            {TAGLINE}
          </h1>
          <p className="mt-6 max-w-xl text-xl leading-8 text-muted sm:text-2xl">
            AI evaluates.
            <br />
            Loop assigns value.
            <br />
            People keep things moving.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/marketplace" className="btn-primary">
              Explore Marketplace
            </Link>
            <Link href="/sell" className="btn-secondary">
              Sell an Item
            </Link>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-3">
            <article className="surface-card p-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-accent">
                For sellers
              </p>
              <h2 className="mt-2 text-base font-semibold">
                Turn unused products into standardized value.
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                AI helps determine a fair value and converts the product into Loop
                Coins.
              </p>
            </article>
            <article className="surface-card p-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-accent">
                For buyers
              </p>
              <h2 className="mt-2 text-base font-semibold">
                Know what you&apos;re buying and what it&apos;s worth.
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                AI analysis, product condition, seller reputation, and fairness
                information increase confidence.
              </p>
            </article>
            <article className="surface-card p-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-accent">
                For the circular economy
              </p>
              <h2 className="mt-2 text-base font-semibold">
                Keep products in circulation instead of unused waste.
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Loop makes second-hand products easier to exchange and gives them
                a reusable form of value.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-semibold tracking-tight">Categories</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((category) => (
            <Link
              key={category}
              href={`/marketplace?category=${encodeURIComponent(category)}`}
              className="rounded-[1.25rem] border border-line bg-card px-4 py-5 text-sm font-medium transition hover:border-accent hover:text-accent sm:py-6"
            >
              {CATEGORY_LABELS[category]}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">Trending</h2>
          <Link href="/marketplace" className="text-sm font-medium text-accent">
            See all
          </Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {trending.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <h2 className="text-2xl font-semibold tracking-tight">In circulation</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
