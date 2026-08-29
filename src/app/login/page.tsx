import Link from "next/link";
import { LoginForm } from "@/components/login-form";
import { safeNextPath, withNext } from "@/lib/utils";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next: rawNext } = await searchParams;
  const next = safeNextPath(rawNext);

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Log in</h1>
      <p className="mt-2 text-muted">
        Use your Loop account, or a demo account for the walkthrough.
      </p>
      <div className="mt-8 rounded-3xl border border-line bg-card p-5 sm:p-6">
        <LoginForm next={next} />
      </div>
      <p className="mt-6 text-sm text-muted">
        New to Loop?{" "}
        <Link href={withNext("/signup", next)} className="font-medium text-accent">
          Create an account
        </Link>
      </p>
    </div>
  );
}
