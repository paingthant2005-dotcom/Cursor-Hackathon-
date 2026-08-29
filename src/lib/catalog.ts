import { getStoredCoinRate, getStoreItem, getStoreUser, listItems } from "./store";

export async function getCoinRate() {
  return getStoredCoinRate();
}

export async function getSeller(sellerId: string) {
  return (await getStoreUser(sellerId)) ?? undefined;
}

export async function listAvailableItems(options?: {
  q?: string;
  category?: string;
}) {
  const query = options?.q?.trim().toLowerCase() ?? "";
  const category = options?.category?.trim();

  return (await listItems())
    .filter((item) => item.status === "AVAILABLE")
    .filter((item) => (category ? item.category === category : true))
    .filter((item) => {
      if (!query) return true;
      return [item.title, item.brand, item.model, item.category]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
}

export async function getItem(id: string) {
  return (await getStoreItem(id)) ?? undefined;
}

export async function listTrendingItems(limit = 4) {
  return (await listAvailableItems())
    .slice()
    .sort((a, b) => b.views - a.views)
    .slice(0, limit);
}

export async function listFeaturedItems(limit = 8) {
  return (await listAvailableItems()).slice(0, limit);
}
