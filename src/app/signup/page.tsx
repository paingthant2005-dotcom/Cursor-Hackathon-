import Link from "next/link";
import { SignupForm } from "@/components/signup-form";
import { safeNextPath, withNext } from "@/lib/utils";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next: rawNext } = await searchParams;
  const next = safeNextPath(rawNext);

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Create an account</h1>
      <p className="mt-2 text-muted">
        Sign up to buy, sell, and hold Loop Coins. New wallets start at 0 coins.
      </p>
      <div className="mt-8 rounded-3xl border border-line bg-card p-5 sm:p-6">
        <SignupForm next={next} />
      </div>
      <p className="mt-6 text-sm text-muted">
        Already have an account?{" "}
        <Link href={withNext("/login", next)} className="font-medium text-accent">
          Log in
        </Link>
      </p>
    </div>
  );
}
