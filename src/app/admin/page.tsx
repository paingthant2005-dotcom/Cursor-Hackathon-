import type { ReactNode } from "react";
import Link from "next/link";
import { AdminNav } from "@/components/admin-nav";
import { AdminRateForm } from "@/components/admin-rate-form";
import { CoinAmount } from "@/components/coin-amount";
import { getSessionUser } from "@/lib/auth";
import { getAdminStats } from "@/lib/store";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <h1 className="text-3xl font-semibold tracking-tight">Admin</h1>
        <Link href="/login?next=/admin" className="mt-6 inline-flex text-sm font-medium text-accent">
          Log in as Loop Admin
        </Link>
      </div>
    );
  }

  const stats = await getAdminStats();
  const cards: Array<[string, ReactNode]> = [
    ["Total users", stats.totalUsers],
    ["Total products", stats.totalProducts],
    ["Available", stats.availableProducts],
    ["Sold", stats.soldProducts],
    ["Purchases", stats.totalTransactions],
    [
      "Coins in circulation",
      <CoinAmount key="coins" value={stats.coinsInCirculation} size="sm" />,
    ],
    ["Pending approvals", stats.pendingApprovals],
    ["Pending cash-outs", stats.pendingCashouts],
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <AdminNav />
      <h1 className="text-3xl font-semibold tracking-tight">Overview</h1>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-line bg-card p-4">
            <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
            <div className="mt-2 text-lg font-semibold">{value}</div>
          </div>
        ))}
      </div>
      <section className="mt-10 rounded-3xl border border-line bg-card p-6">
        <h2 className="text-xl font-semibold">Coin settings</h2>
        <p className="mt-2 text-sm text-muted">Change the MMK value of 1 Loop Coin.</p>
        <div className="mt-4">
          <AdminRateForm rate={stats.coinToMmkRate} />
        </div>
      </section>
    </div>
  );
}
