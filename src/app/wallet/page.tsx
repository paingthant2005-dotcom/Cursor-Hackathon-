import Link from "next/link";
import { AuthPrompt } from "@/components/auth-prompt";
import { CoinAmount } from "@/components/coin-amount";
import { CoinLogo } from "@/components/coin-logo";
import { WalletHistory } from "@/components/wallet-history";
import { getSessionUser } from "@/lib/auth";
import { getCoinRate } from "@/lib/catalog";
import { listCashouts, listWalletTransactions } from "@/lib/store";
import { paymentMethodLabel } from "@/lib/constants";
import { formatMMK } from "@/lib/utils";

function cashoutTone(status: string) {
  if (status === "COMPLETED" || status === "APPROVED") return "bg-accent-soft text-accent";
  if (status === "REJECTED") return "bg-[#f8e8e4] text-[#8a3b2a]";
  return "bg-[#fff8e8] text-[#7a5a18]";
}

export default async function WalletPage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <AuthPrompt
        title="Wallet"
        body="Log in to see your Loop Coins, buy packages, or request a cash-out."
        next="/wallet"
      />
    );
  }

  const history = await listWalletTransactions(user.id);
  const cashouts = await listCashouts(user.id);
  const rate = await getCoinRate();

  return (
    <div>
      <section className="hero-surface">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
          <p className="text-sm font-semibold text-accent">Wallet</p>
          <div className="mt-5 flex flex-wrap items-center gap-5">
            <CoinLogo size="xl" />
            <div>
              <p className="text-sm text-muted">Current balance</p>
              <CoinAmount value={user.coinBalance} size="lg" className="mt-1" />
              <p className="mt-1 text-sm text-muted">
                ≈ {formatMMK(user.coinBalance * rate)} · 1 Coin = {rate} MMK
              </p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/buy-coins" className="btn-primary">
              Buy coins
            </Link>
            <Link href="/wallet/cashout" className="btn-secondary">
              Cash out
            </Link>
            <Link href="/transactions" className="btn-secondary">
              All activity
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 pb-16">
        <section>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                Activity
              </p>
              <h2 className="mt-2 text-xl font-semibold">Recent coin movement</h2>
            </div>
            <Link href="/transactions" className="text-sm font-medium text-accent">
              View all
            </Link>
          </div>
          <div className="mt-4">
            <WalletHistory transactions={history.slice(0, 8)} />
          </div>
        </section>

        {cashouts.length > 0 ? (
          <section>
            <h2 className="text-xl font-semibold">Cash-out requests</h2>
            <ul className="surface-card mt-4 divide-y divide-line">
              {cashouts.map((row) => (
                <li key={row.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4 text-sm">
                  <div>
                    <CoinAmount value={row.coinAmount} size="sm" />
                    <p className="mt-1 text-muted">
                      {formatMMK(row.mmkAmount)} · {paymentMethodLabel(row.paymentMethod)}
                    </p>
                  </div>
                  <p
                    className={`h-fit rounded-full px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide ${cashoutTone(row.status)}`}
                  >
                    {row.status}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
