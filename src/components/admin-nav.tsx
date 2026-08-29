import Link from "next/link";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/transactions", label: "Transactions" },
  { href: "/admin/cashouts", label: "Cash-outs" },
];

export function AdminNav() {
  return (
    <nav className="mb-8 flex flex-wrap gap-2">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="rounded-full border border-line bg-card px-3 py-1.5 text-sm transition hover:border-accent hover:text-accent"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
