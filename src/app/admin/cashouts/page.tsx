import Link from "next/link";
import { AdminCashoutActions } from "@/components/admin-cashout-actions";
import { AdminNav } from "@/components/admin-nav";
import { getSessionUser } from "@/lib/auth";
import { getStoreUser, listAllCashouts } from "@/lib/store";
import { CoinAmount } from "@/components/coin-amount";
import { paymentMethodLabel } from "@/lib/constants";
import { formatMMK } from "@/lib/utils";

export default async function AdminCashoutsPage() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Link href="/login?next=/admin/cashouts" className="text-sm font-medium text-accent">
          Log in as Loop Admin
        </Link>
      </div>
    );
  }

  const rows = await listAllCashouts();
  const details = await Promise.all(
    rows.map(async (row) => ({
      row,
      seller: await getStoreUser(row.sellerId),
    })),
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <AdminNav />
      <h1 className="text-3xl font-semibold tracking-tight">Cash-outs</h1>
      {details.length === 0 ? (
        <p className="mt-8 text-sm text-muted">No cash-out requests.</p>
      ) : (
        <ul className="mt-8 divide-y divide-line rounded-2xl border border-line bg-card">
          {details.map(({ row, seller }) => (
            <li key={row.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4">
              <div className="text-sm">
                <p className="font-medium">{seller?.name}</p>
                <p className="mt-1 text-muted">
                  <CoinAmount value={row.coinAmount} size="sm" /> · {formatMMK(row.mmkAmount)} ·{" "}
                  {paymentMethodLabel(row.paymentMethod)}
                </p>
                <p className="mt-1 text-muted">{row.paymentAccount}</p>
              </div>
              <AdminCashoutActions requestId={row.id} status={row.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
