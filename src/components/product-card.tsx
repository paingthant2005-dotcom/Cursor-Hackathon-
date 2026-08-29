import Link from "next/link";
import { getCoinRate, getSeller } from "@/lib/catalog";
import type { DemoItem } from "@/lib/types";
import { formatMMK } from "@/lib/utils";
import { CoinAmount } from "./coin-amount";
import { ProductImage } from "./product-image";

export async function ProductCard({ item }: { item: DemoItem }) {
  const seller = await getSeller(item.sellerId);
  const rate = await getCoinRate();

  return (
    <Link
      href={`/item/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-[1.25rem] border border-line bg-card transition duration-200 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(18,38,28,0.08)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-accent-soft">
        <div className="absolute inset-0 transition duration-300 group-hover:scale-[1.03]">
          <ProductImage
            src={item.images[0]}
            alt={item.title}
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
              {item.category}
            </p>
            <h3 className="mt-1 text-base font-semibold leading-snug">{item.title}</h3>
          </div>
          <span className="shrink-0 rounded-full bg-accent-soft px-2 py-1 text-[11px] font-medium text-accent">
            Fair
          </span>
        </div>
        <p className="text-sm text-muted">{item.condition} condition</p>
        <div className="mt-auto">
          <CoinAmount value={item.coinPrice} />
          <p className="text-sm text-muted">
            ≈ {formatMMK(item.coinPrice * rate)}
          </p>
        </div>
        <p className="text-sm text-muted">
          <span className="text-star">★</span> {seller?.rating.toFixed(1) ?? "—"} ·{" "}
          {seller?.name ?? "Seller"}
        </p>
      </div>
    </Link>
  );
}
