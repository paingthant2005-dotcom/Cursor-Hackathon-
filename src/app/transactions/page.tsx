import Link from "next/link";
import { AuthPrompt } from "@/components/auth-prompt";
import { BuyCoinsForm } from "@/components/buy-coins-form";
import { CoinAmount } from "@/components/coin-amount";
import { ReviewForm } from "@/components/review-form";
import { WalletHistory } from "@/components/wallet-history";
import { getSessionUser } from "@/lib/auth";
import { getCoinRate } from "@/lib/catalog";
import {
  getReviewForTransaction,
  getStoreUser,
  listUserPurchases,
  listWalletTransactions,
} from "@/lib/store";

export default async function TransactionsPage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <AuthPrompt
        title="Transactions"
        body="Log in to see purchases, sales, and Loop Coin wallet changes."
        next="/transactions"
      />
    );
  }

  const [purchases, wallet, rate] = await Promise.all([
    listUserPurchases(user.id),
    listWalletTransactions(user.id),
    getCoinRate(),
  ]);
  const details = await Promise.all(
    purchases.map(async (row) => {
      const otherId = row.buyerId === user.id ? row.sellerId : row.buyerId;
      const [other, reviewed] = await Promise.all([
        getStoreUser(otherId),
        getReviewForTransaction(row.id, user.id),
      ]);
      return { row, other, reviewed };
    }),
  );

  return (
    <div>
      <section className="hero-surface">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
          <p className="text-sm font-semibold text-accent">Transactions</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Coin movement</h1>
          <p className="mt-2 max-w-xl text-muted">
            Purchases, sales, and wallet changes stay in one place.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-10 px-4 py-8 pb-16">
        <section>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
            Add coins
          </p>
          <h2 className="mt-2 text-xl font-semibold">Pay with KBZ Pay, Wave Pay, or UAB Pay</h2>
          <p className="mt-2 text-sm text-muted">
            Choose a coin package and a payment method. Payment is simulated for this MVP.
          </p>
          <div className="mt-5">
            <BuyCoinsForm rate={rate} />
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Purchases and sales</h2>
          {details.length === 0 ? (
            <p className="surface-card mt-4 p-6 text-sm text-muted">
              No item purchases yet.{" "}
              <Link href="/marketplace" className="font-medium text-accent">
                Explore the marketplace
              </Link>
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {details.map(({ row, other, reviewed }) => {
                const bought = row.buyerId === user.id;
                return (
                  <li key={row.id} className="surface-card p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p
                          className={`w-fit rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            bought
                              ? "bg-[#fff8e8] text-[#7a5a18]"
                              : "bg-accent-soft text-accent"
                          }`}
                        >
                          {bought ? "Bought" : "Sold"}
                        </p>
                        <p className="mt-2 font-medium">{row.itemTitle}</p>
                        <p className="mt-1 text-sm text-muted">
                          {bought ? "From" : "To"} {other?.name}
                        </p>
                        <div className="mt-2">
                          <CoinAmount value={row.coinAmount} size="sm" />
                        </div>
                      </div>
                      <Link
                        href={`/item/${row.itemId}`}
                        className="shrink-0 text-sm font-medium text-accent"
                      >
                        View
                      </Link>
                    </div>
                    {bought ? (
                      reviewed ? (
                        <p className="mt-3 text-sm text-muted">
                          You rated this seller <span className="text-star">★</span>{" "}
                          {reviewed.rating}
                        </p>
                      ) : (
                        <ReviewForm transactionId={row.id} />
                      )
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section>
          <h2 className="text-xl font-semibold">Wallet history</h2>
          <div className="mt-4">
            <WalletHistory transactions={wallet} />
          </div>
        </section>
      </div>
    </div>
  );
}
