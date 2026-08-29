export function formatCoins(value: number) {
  return `${value.toLocaleString("en-US")} Coins`;
}

export function formatMMK(value: number) {
  return `${value.toLocaleString("en-US")} MMK`;
}

export function coinsToMMK(coins: number, rate: number) {
  return coins * rate;
}

export function mmkToCoins(mmk: number, rate: number) {
  return Math.round(mmk / rate);
}

export function classNames(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function conditionStars(condition: string) {
  const map: Record<string, number> = {
    Excellent: 5,
    Good: 4,
    Fair: 3,
    Poor: 2,
  };
  return map[condition] ?? 3;
}

export function safeNextPath(value?: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/";
  }
  return value;
}

export function withNext(href: string, next?: string | null) {
  const path = safeNextPath(next);
  if (path === "/") return href;
  return `${href}?next=${encodeURIComponent(path)}`;
}
