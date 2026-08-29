export function SearchBar({ compact = false }: { compact?: boolean }) {
  return (
    <form action="/marketplace" className="w-full">
      <label className="sr-only" htmlFor="q">
        Search products
      </label>
      <div className="relative">
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
          fill="none"
          aria-hidden
        >
          <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="m16 16 3.5 3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        <input
          id="q"
          name="q"
          type="search"
          placeholder="Search iPhone, Samsung, laptop..."
          className={`field-input mt-0 w-full rounded-full pr-4 pl-10 shadow-none ${
            compact ? "py-2" : "py-2.5"
          }`}
        />
      </div>
    </form>
  );
}
