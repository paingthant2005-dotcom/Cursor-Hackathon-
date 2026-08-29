import Link from "next/link";
import { SellForm } from "@/components/sell-form";
import { getSessionUser } from "@/lib/auth";

export default async function SellPage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <div className="hero-surface">
        <div className="mx-auto max-w-xl px-4 py-16">
          <p className="text-sm font-semibold text-accent">Sell</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Sell an Item</h1>
          <p className="mt-3 text-muted">
            Log in to upload a product. AI evaluates it and Loop assigns a fair coin
            value.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login?next=/sell" className="btn-primary">
              Log in to sell
            </Link>
            <Link href="/signup?next=/sell" className="btn-secondary">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <section className="hero-surface">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
          <p className="text-sm font-semibold text-accent">Sell an item</p>
          <h1 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Turn unused things into reusable value.
          </h1>
          <p className="mt-3 max-w-xl text-muted">
            Add photos and details. AI evaluates the product and Loop assigns a Loop
            Coin value you cannot edit.
          </p>
          <ol className="mt-6 flex flex-wrap gap-2 text-xs font-medium">
            <li className="rounded-full bg-accent-soft px-3 py-1.5 text-accent">1. Photos</li>
            <li className="rounded-full bg-card px-3 py-1.5 text-muted">2. Details</li>
            <li className="rounded-full bg-card px-3 py-1.5 text-muted">3. AI value</li>
          </ol>
        </div>
      </section>
      <div className="mx-auto max-w-5xl px-4 py-8 pb-16">
        <SellForm />
      </div>
    </div>
  );
}
