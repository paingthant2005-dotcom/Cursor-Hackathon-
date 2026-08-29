import { AuthPrompt } from "@/components/auth-prompt";
import { BuyCoinsForm } from "@/components/buy-coins-form";
import { CoinAmount } from "@/components/coin-amount";
import { getSessionUser } from "@/lib/auth";
import { getCoinRate } from "@/lib/catalog";

export default async function BuyCoinsPage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <AuthPrompt
        title="Buy Loop Coins"
        body="Log in to buy a simulated coin package. No real payment is charged."
        next="/buy-coins"
      />
    );
  }

  const rate = await getCoinRate();

  return (
    <div>
      <section className="hero-surface">
        <div className="mx-auto max-w-xl px-4 py-10 sm:py-14">
          <p className="text-sm font-semibold text-accent">Wallet</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Buy Loop Coins</h1>
          <p className="mt-2 text-muted">
            1 Coin = {rate} MMK. Payment is simulated for this MVP.
          </p>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted">
            Current balance <CoinAmount value={user.coinBalance} size="sm" />
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-xl px-4 py-8 pb-16">
        <BuyCoinsForm rate={rate} />
      </div>
    </div>
  );
}
