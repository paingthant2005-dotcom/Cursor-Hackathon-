import { getSessionUser } from "@/lib/auth";
import { DesktopNav } from "./desktop-nav";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { SearchBar } from "./search-bar";

export async function Header() {
  const user = await getSessionUser();

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 md:gap-5">
        <Logo />
        <div className="hidden min-w-0 flex-1 lg:block">
          <SearchBar />
        </div>
        <DesktopNav
          userName={user?.name ?? null}
          coinBalance={user?.coinBalance ?? null}
          isAdmin={user?.role === "ADMIN"}
        />
      </div>
      <div className="px-4 pb-2 lg:hidden">
        <SearchBar compact />
      </div>
      <MobileNav userName={user?.name ?? null} isAdmin={user?.role === "ADMIN"} />
    </header>
  );
}
