import Link from "next/link";
import { AuthPrompt } from "@/components/auth-prompt";
import { CoinAmount } from "@/components/coin-amount";
import { getSessionUser } from "@/lib/auth";
import { listSellerItems } from "@/lib/store";

function statusTone(status: string) {
  if (status === "AVAILABLE") return "bg-accent-soft text-accent";
  if (status === "SOLD") return "bg-line text-muted";
  if (status === "REJECTED") return "bg-[#f8e8e4] text-[#8a3b2a]";
  return "bg-[#fff8e8] text-[#7a5a18]";
}

export default async function ProfilePage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <AuthPrompt
        title="Profile"
        body="Log in to see your listings, rating, and Loop Coin balance."
        next="/profile"
      />
    );
  }

  const listings = await listSellerItems(user.id);
  const initial = user.name.trim().charAt(0).toUpperCase() || "L";

  return (
    <div>
      <section className="hero-surface">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-2xl font-semibold text-white">
              {initial}
            </span>
            <div>
              <p className="text-sm font-semibold text-accent">You</p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight">{user.name}</h1>
              <p className="mt-1 text-sm text-muted">
                {user.role === "ADMIN" ? "Admin" : "Buyer & seller"} · {user.location} ·{" "}
                <span className="text-star">★</span> {user.rating.toFixed(1)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 pb-16">
        <section className="surface-card flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
              Loop Coins
            </p>
            <CoinAmount value={user.coinBalance} size="lg" className="mt-2" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/wallet" className="btn-secondary">
              Wallet
            </Link>
            <Link href="/buy-coins" className="btn-primary">
              Buy coins
            </Link>
          </div>
        </section>

        <section className="surface-card p-5 sm:p-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                Listings
              </p>
              <h2 className="mt-2 text-xl font-semibold">Your products</h2>
            </div>
            <Link href="/sell" className="text-sm font-medium text-accent">
              Sell an item
            </Link>
          </div>
          {listings.length === 0 ? (
            <p className="mt-5 rounded-2xl bg-background px-4 py-6 text-sm text-muted">
              No listings yet. Upload a product and AI will assign a Loop Coin value.
            </p>
          ) : (
            <ul className="mt-5 divide-y divide-line">
              {listings.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="font-medium break-words">{item.title}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${statusTone(item.status)}`}
                      >
                        {item.status.replaceAll("_", " ")}
                      </span>
                      <CoinAmount value={item.coinPrice} size="sm" />
                    </p>
                  </div>
                  <Link
                    href={
                      item.status === "AVAILABLE" || item.status === "SOLD"
                        ? `/item/${item.id}`
                        : `/sell/evaluation?id=${item.id}`
                    }
                    className="shrink-0 text-sm font-medium text-accent"
                  >
                    View
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {user.role === "ADMIN" ? (
          <Link href="/admin" className="inline-flex text-sm font-medium text-accent">
            Review product submissions
          </Link>
        ) : null}

        <form action="/api/auth/logout" method="post">
          <button type="submit" className="btn-secondary">
            Log out
          </button>
        </form>
      </div>
    </div>
  );
}
