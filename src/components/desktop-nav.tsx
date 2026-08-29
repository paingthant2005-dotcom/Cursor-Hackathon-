"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CoinAmount } from "./coin-amount";

const links = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/sell", label: "Sell" },
  { href: "/wallet", label: "Wallet" },
];

export function DesktopNav({
  userName,
  coinBalance,
  isAdmin,
}: {
  userName: string | null;
  coinBalance: number | null;
  isAdmin: boolean;
}) {
  const pathname = usePathname();

  function active(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <nav className="hidden items-center gap-1 text-sm font-medium md:flex lg:gap-2">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={`rounded-full px-2.5 py-1.5 transition lg:px-3 ${
            active(link.href)
              ? "bg-accent-soft text-accent"
              : "text-foreground/75 hover:bg-card hover:text-accent"
          }`}
        >
          {link.label}
        </Link>
      ))}
      {isAdmin ? (
        <Link
          href="/admin"
          className={`rounded-full px-2.5 py-1.5 transition lg:px-3 ${
            active("/admin")
              ? "bg-accent-soft text-accent"
              : "text-foreground/75 hover:bg-card hover:text-accent"
          }`}
        >
          Admin
        </Link>
      ) : null}
      {userName && coinBalance !== null ? (
        <>
          <Link
            href="/wallet"
            className="ml-1 inline-flex max-w-[9.5rem] items-center truncate rounded-full border border-[#e8d7a3] bg-[#fff8e8] px-2 py-1 lg:max-w-none lg:px-2.5"
          >
            <CoinAmount value={coinBalance} size="sm" />
          </Link>
          <Link
            href="/profile"
            className={`btn-primary max-w-[7.5rem] truncate px-3 py-1.5 lg:max-w-none lg:px-4 ${
              active("/profile") ? "bg-accent-hover" : ""
            }`}
          >
            {userName}
          </Link>
        </>
      ) : (
        <>
          <Link
            href="/signup"
            className="rounded-full px-2.5 py-1.5 text-foreground/75 transition hover:text-accent lg:px-3"
          >
            Sign up
          </Link>
          <Link href="/login" className="btn-primary px-3 py-1.5 lg:px-4">
            Log in
          </Link>
        </>
      )}
    </nav>
  );
}
