import { AuthPrompt } from "@/components/auth-prompt";
import { CashoutForm } from "@/components/cashout-form";
import { CoinAmount } from "@/components/coin-amount";
import { getSessionUser } from "@/lib/auth";
import { getCoinRate } from "@/lib/catalog";
import { formatMMK } from "@/lib/utils";

export default async function CashoutPage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <AuthPrompt
        title="Cash out"
        body="Log in to convert Loop Coins to MMK. This only creates a request."
        next="/wallet/cashout"
      />
    );
  }

  const rate = await getCoinRate();

  return (
    <div>
      <section className="hero-surface">
        <div className="mx-auto max-w-xl px-4 py-10 sm:py-14">
          <p className="text-sm font-semibold text-accent">Wallet</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Cash out</h1>
          <p className="mt-2 text-muted">
            Convert Loop Coins to MMK. An admin reviews the request — no real transfer.
          </p>
          <p className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <CoinAmount value={user.coinBalance} size="sm" />
            <span className="text-muted">≈ {formatMMK(user.coinBalance * rate)}</span>
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-xl px-4 py-8 pb-16">
        <CashoutForm balance={user.coinBalance} />
      </div>
    </div>
  );
}
