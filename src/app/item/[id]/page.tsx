import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyButton } from "@/components/buy-button";
import { ProductImage } from "@/components/product-image";
import { ValuationCard } from "@/components/valuation-card";
import { getSessionUser } from "@/lib/auth";
import { getCoinRate, getItem, getSeller } from "@/lib/catalog";
import { getPurchaseByItem, incrementViews } from "@/lib/store";
import { CoinAmount } from "@/components/coin-amount";
import { formatMMK } from "@/lib/utils";

export default async function ItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await getItem(id);
  if (!item) notFound();

  const [seller, user, purchase, rate] = await Promise.all([
    getSeller(item.sellerId),
    getSessionUser(),
    getPurchaseByItem(item.id),
    getCoinRate(),
  ]);

  const canView =
    item.status === "AVAILABLE" ||
    user?.id === item.sellerId ||
    user?.id === purchase?.buyerId ||
    user?.role === "ADMIN";
  if (!canView) notFound();
  await incrementViews(id);

  const sold = item.status === "SOLD";
  const pending = item.status !== "AVAILABLE" && item.status !== "SOLD";
  const missingCoins = user ? Math.max(item.coinPrice - user.coinBalance, 0) : null;

  const purchaseBlock = pending ? (
    <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent">
      This listing is {item.status.replaceAll("_", " ").toLowerCase()} and
      is not in the marketplace yet.
    </p>
  ) : sold ? (
    <div className="space-y-3 rounded-2xl bg-line px-4 py-3 text-sm">
      <p>This product has already been sold.</p>
      {purchase && (user?.id === purchase.buyerId || user?.role === "ADMIN") ? (
        <p>
          Purchase successful. Contact the seller to arrange pickup or
          delivery: {seller?.name} ({seller?.email}).
        </p>
      ) : null}
    </div>
  ) : user?.id === item.sellerId ? (
    <p className="text-sm text-muted">This is your listing.</p>
  ) : !user ? (
    <Link
      href={`/login?next=/item/${item.id}`}
      className="inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white"
    >
      Log in to buy with Loop Coins
    </Link>
  ) : missingCoins && missingCoins > 0 ? (
    <div className="space-y-3">
      <p className="text-sm">
        You need <CoinAmount value={missingCoins} size="sm" /> more. You
        don&apos;t have enough Loop Coins.
      </p>
      <Link
        href="/buy-coins"
        className="inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white"
      >
        Buy More Coins
      </Link>
    </div>
  ) : (
    <BuyButton itemId={item.id} title={item.title} coinPrice={item.coinPrice} />
  );

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:py-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8">
      <div className="space-y-5">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-accent-soft">
          <ProductImage
            src={item.images[0] ?? ""}
            alt={item.title}
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
          />
        </div>
        <div className="hidden lg:block">
          <ValuationCard item={item} />
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <p className="text-sm font-medium text-accent">{item.category}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            {item.title}
          </h1>
          <p className="mt-2 text-muted">
            {item.condition} · {item.location}
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-card p-5">
          <CoinAmount value={item.coinPrice} size="lg" />
          <p className="mt-1 text-muted">
            ≈ {formatMMK(item.coinPrice * rate)}
          </p>
          <p className="mt-3 text-sm text-accent">
            Trust/Fairness score {item.trustScore}/100
          </p>
          <ul className="mt-3 space-y-1 text-sm text-muted">
            {item.trustReasons.map((reason) => (
              <li key={reason}>✓ {reason}</li>
            ))}
          </ul>
        </div>

        {purchaseBlock}

        <div className="rounded-2xl border border-line bg-card p-5 text-sm">
          <p className="font-medium">{seller?.name ?? "Seller"}</p>
          <p className="mt-1 text-muted">
            ★ {seller?.rating.toFixed(1)} · {seller?.completedSales} completed
            transactions
          </p>
        </div>

        <p className="leading-7 text-muted">{item.description}</p>
        <div className="lg:hidden">
          <ValuationCard item={item} />
        </div>
      </div>
    </div>
  );
}
