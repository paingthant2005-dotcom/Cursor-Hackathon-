export const APP_NAME = "Loop";
export const TAGLINE = "Turn unused things into reusable value.";

export const DEMO_PASSWORD = "loop123";

export const CATEGORIES = [
  "Smartphones",
  "Laptops",
  "Gaming Devices",
  "Electronics",
  "Furniture",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  Smartphones: "Smartphones",
  Laptops: "Laptops",
  "Gaming Devices": "Gaming",
  Electronics: "Electronics",
  Furniture: "Furniture",
};

export const CONDITIONS = ["Excellent", "Good", "Fair", "Poor"] as const;
export type Condition = (typeof CONDITIONS)[number];

export const LOCATIONS = ["Yangon", "Mandalay", "Naypyidaw"] as const;
export type Location = (typeof LOCATIONS)[number];

export const ITEM_STATUSES = [
  "DRAFT",
  "AI_EVALUATED",
  "PENDING_APPROVAL",
  "REJECTED",
  "AVAILABLE",
  "SOLD",
] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const COIN_PACKAGES = [
  { coins: 1000, label: "1,000 Coins" },
  { coins: 3000, label: "3,000 Coins" },
  { coins: 5000, label: "5,000 Coins" },
  { coins: 10000, label: "10,000 Coins" },
] as const;

export const PAYMENT_METHODS = [
  { id: "KPAY", label: "KBZ Pay" },
  { id: "WAVE_PAY", label: "Wave Pay" },
  { id: "BANK_TRANSFER", label: "UAB Pay" },
] as const;

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]["id"];

export function paymentMethodLabel(id: string) {
  return PAYMENT_METHODS.find((method) => method.id === id)?.label ?? id.replaceAll("_", " ");
}

export const DEFAULT_COIN_RATE = 100;
export const SESSION_COOKIE = "loop_session";
