import type { DemoItem, DemoUser } from "./types";

export function computeTrustScore(item: DemoItem, seller: DemoUser | null) {
  const reasons: string[] = ["Admin approved"];
  let score = 65;

  if (item.images.length >= 3) {
    score += 10;
    reasons.push("Multiple product photos");
  } else if (item.images.length >= 1) {
    score += 5;
    reasons.push("Product photo provided");
  }

  if (item.description.trim().length >= 40) {
    score += 8;
    reasons.push("Condition clearly described");
  }

  const sellerBrand = item.brand.trim().toLowerCase();
  const aiName = `${item.aiIdentification} ${item.brand}`.toLowerCase();
  if (sellerBrand && aiName.includes(sellerBrand)) {
    score += 10;
    reasons.push("AI and seller information consistent");
  }

  const conditionBonus: Record<string, number> = {
    Excellent: 8,
    Good: 6,
    Fair: 3,
    Poor: 0,
  };
  score += conditionBonus[item.aiCondition] ?? 3;

  if (seller) {
    score += Math.round(seller.rating);
  }

  return {
    trustScore: Math.min(100, score),
    trustReasons: reasons.slice(0, 4),
  };
}
