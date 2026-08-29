import Link from "next/link";
import { withNext } from "@/lib/utils";

export function AuthPrompt({
  title,
  body,
  next = "/",
}: {
  title: string;
  body: string;
  next?: string;
}) {
  return (
    <div className="hero-surface">
      <div className="mx-auto max-w-xl px-4 py-14 sm:py-16">
        <p className="text-sm font-semibold text-accent">Loop</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-3 text-muted">{body}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={withNext("/login", next)} className="btn-primary">
            Log in
          </Link>
          <Link href={withNext("/signup", next)} className="btn-secondary">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
