import Link from "next/link";
import { AdminNav } from "@/components/admin-nav";
import { getSessionUser } from "@/lib/auth";
import { getStoreUser, listPurchases } from "@/lib/store";
import { CoinAmount } from "@/components/coin-amount";
import { formatMMK } from "@/lib/utils";

export default async function AdminTransactionsPage() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Link href="/login?next=/admin/transactions" className="text-sm font-medium text-accent">
          Log in as Loop Admin
        </Link>
      </div>
    );
  }

  const rows = await listPurchases();
  const details = await Promise.all(
    rows.map(async (row) => ({
      row,
      buyer: await getStoreUser(row.buyerId),
      seller: await getStoreUser(row.sellerId),
    })),
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <AdminNav />
      <h1 className="text-3xl font-semibold tracking-tight">Transactions</h1>
      {details.length === 0 ? (
        <p className="mt-8 text-sm text-muted">No purchases yet.</p>
      ) : (
        <ul className="mt-8 divide-y divide-line rounded-2xl border border-line bg-card">
          {details.map(({ row, buyer, seller }) => (
            <li key={row.id} className="grid gap-2 px-5 py-4 text-sm sm:grid-cols-4">
              <div>
                <p className="font-medium">{row.itemTitle}</p>
                <p className="text-muted">{row.status}</p>
              </div>
              <p>{buyer?.name}</p>
              <p>{seller?.name}</p>
              <p>
                <CoinAmount value={row.coinAmount} size="sm" />
                <span className="block text-muted">{formatMMK(row.mmkValue)}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
