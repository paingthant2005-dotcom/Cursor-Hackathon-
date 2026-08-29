"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  {
    href: "/marketplace",
    label: "Market",
    icon: (
      <path
        d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    ),
  },
  {
    href: "/sell",
    label: "Sell",
    icon: (
      <>
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.7" />
        <path d="M12 8v8M8 12h8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </>
    ),
  },
  {
    href: "/wallet",
    label: "Wallet",
    icon: (
      <path
        d="M4 8.5A1.5 1.5 0 0 1 5.5 7H19a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5.5A1.5 1.5 0 0 1 4 17.5zM4 8.5V7.2A1.2 1.2 0 0 1 5.2 6H16M16.5 13.5h2.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
];

export function MobileNav({
  userName,
  isAdmin = false,
}: {
  userName: string | null;
  isAdmin?: boolean;
}) {
  const pathname = usePathname();

  function active(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const profileHref = userName ? "/profile" : "/login";

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 px-2 py-2 backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-lg items-end justify-around gap-1">
        {tabs.map((tab) => {
          const isActive = active(tab.href);
          const sell = tab.href === "/sell";
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex min-w-[3.5rem] flex-col items-center gap-1 rounded-2xl px-3 py-1.5 text-[11px] font-medium ${
                sell
                  ? isActive
                    ? "bg-accent text-white"
                    : "bg-accent-soft text-accent"
                  : isActive
                    ? "text-accent"
                    : "text-muted"
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
                {tab.icon}
              </svg>
              {tab.label}
            </Link>
          );
        })}
        {isAdmin ? (
          <Link
            href="/admin"
            className={`flex min-w-[3.5rem] flex-col items-center gap-1 rounded-2xl px-3 py-1.5 text-[11px] font-medium ${
              active("/admin") ? "text-accent" : "text-muted"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
              <path
                d="M12 3 4.5 7v5.5c0 4.2 3.1 7.9 7.5 8.5 4.4-.6 7.5-4.3 7.5-8.5V7z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </svg>
            Admin
          </Link>
        ) : null}
        <Link
          href={profileHref}
          className={`flex min-w-[3.5rem] flex-col items-center gap-1 rounded-2xl px-3 py-1.5 text-[11px] font-medium ${
            active(profileHref) ? "text-accent" : "text-muted"
          }`}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
            <circle cx="12" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.7" />
            <path
              d="M5.5 19.2c.8-3 3.3-4.7 6.5-4.7s5.7 1.7 6.5 4.7"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
          {userName ? "You" : "Log in"}
        </Link>
      </div>
    </nav>
  );
}
