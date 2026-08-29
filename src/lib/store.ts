import { cache } from "react";
import { and, desc, eq, or, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import {
  DEFAULT_COIN_RATE,
  LOCATIONS,
  paymentMethodLabel,
  type Category,
  type Condition,
  type ItemStatus,
  type Location,
} from "./constants";
import { getDb, schema } from "./db";
import { computeTrustScore } from "./trust";
import type {
  AiEvaluation,
  CashoutRequest,
  DemoItem,
  DemoUser,
  PurchaseRecord,
  Review,
  WalletTransaction,
  WalletTxType,
} from "./types";

const {
  users,
  items,
  transactions,
  walletTransactions,
  cashoutRequests,
  reviews,
  coinSettings,
} = schema;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const LEGACY_USER_IDS: Record<string, string> = {
  "user-buyer": "11111111-1111-4111-8111-111111111111",
  "user-seller": "22222222-2222-4222-8222-222222222222",
  "user-admin": "33333333-3333-4333-8333-333333333333",
};

const LEGACY_ITEM_IDS: Record<string, string> = {
  "iphone-13": "a1111111-0000-4000-8000-000000000001",
  "galaxy-s22": "a1111111-0000-4000-8000-000000000002",
  "redmi-note-12": "a1111111-0000-4000-8000-000000000003",
  "dell-latitude-5420": "a1111111-0000-4000-8000-000000000004",
  "thinkpad-t14": "a1111111-0000-4000-8000-000000000005",
  "asus-vivobook": "a1111111-0000-4000-8000-000000000006",
  "dualsense-controller": "a1111111-0000-4000-8000-000000000007",
  "gaming-keyboard": "a1111111-0000-4000-8000-000000000008",
  "gaming-headset": "a1111111-0000-4000-8000-000000000009",
  "bluetooth-speaker": "a1111111-0000-4000-8000-000000000010",
  "monitor-24": "a1111111-0000-4000-8000-000000000011",
  "office-chair": "a1111111-0000-4000-8000-000000000012",
  "study-desk": "a1111111-0000-4000-8000-000000000013",
  bookshelf: "a1111111-0000-4000-8000-000000000014",
  "work-keyboard": "a1111111-0000-4000-8000-000000000015",
};

function resolveUuid(id: string, aliases: Record<string, string> = {}) {
  const mapped = aliases[id] ?? id;
  return UUID_RE.test(mapped) ? mapped : null;
}

function toIso(value: Date | string) {
  return value instanceof Date ? value.toISOString() : value;
}

function toUser(row: typeof users.$inferSelect): DemoUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.passwordHash,
    role: row.role === "ADMIN" ? "ADMIN" : "USER",
    coinBalance: row.coinBalance,
    location: row.location as Location,
    rating: Number(row.rating ?? 0),
    completedSales: row.completedSales,
  };
}

function ageYears(value: string) {
  const years = Number.parseInt(value, 10);
  return Number.isFinite(years) ? years : 0;
}

function ageLabel(years: number | null | undefined) {
  if (!years) return "";
  return `${years} year${years === 1 ? "" : "s"}`;
}

function toItem(row: typeof items.$inferSelect): DemoItem {
  const condition = (row.condition || "Good") as Condition;
  return {
    id: row.id,
    sellerId: row.sellerId,
    title: row.title,
    description: row.description,
    category: row.category as Category,
    brand: row.brand,
    model: row.model,
    age: ageLabel(row.age),
    condition,
    images: row.images ?? [],
    aiIdentification: row.aiIdentification ?? row.title,
    aiCondition: (row.aiCondition as Condition) ?? condition,
    aiEstimatedMin: row.aiEstimatedMinMmk ?? 0,
    aiEstimatedMax: row.aiEstimatedMaxMmk ?? 0,
    aiRecommendedValue: row.aiRecommendedMmk ?? 0,
    aiConfidence: row.aiConfidence ?? 0,
    aiCoinValue: row.aiCoinValue ?? row.coinPrice,
    aiObservations: row.aiObservations ?? [],
    aiWarnings: row.aiWarnings ?? [],
    coinPrice: row.coinPrice,
    trustScore: row.trustScore,
    trustReasons: row.trustReasons ?? [],
    location: row.location as Location,
    status: row.status as ItemStatus,
    views: row.views,
  };
}

function toWallet(row: typeof walletTransactions.$inferSelect): WalletTransaction {
  return {
    id: row.id,
    userId: row.userId,
    amount: row.amount,
    type: row.type as WalletTxType,
    description: row.description,
    createdAt: toIso(row.createdAt),
  };
}

function toCashout(row: typeof cashoutRequests.$inferSelect): CashoutRequest {
  return {
    id: row.id,
    sellerId: row.sellerId,
    coinAmount: row.coinAmount,
    mmkAmount: row.mmkAmount,
    paymentMethod: row.paymentMethod as CashoutRequest["paymentMethod"],
    paymentAccount: row.paymentAccount,
    status: row.status as CashoutRequest["status"],
    createdAt: toIso(row.createdAt),
  };
}

function toPurchase(
  row: typeof transactions.$inferSelect,
  itemTitle: string,
): PurchaseRecord {
  return {
    id: row.id,
    itemId: row.itemId,
    itemTitle,
    buyerId: row.buyerId,
    sellerId: row.sellerId,
    coinAmount: row.coinAmount,
    mmkValue: row.mmkValue,
    status: "COMPLETED",
    createdAt: toIso(row.createdAt),
  };
}

function toReview(row: typeof reviews.$inferSelect): Review {
  return {
    id: row.id,
    transactionId: row.transactionId,
    reviewerId: row.reviewerId,
    reviewedUserId: row.reviewedUserId,
    rating: row.rating,
    comment: row.comment,
    createdAt: toIso(row.createdAt),
  };
}

export const getStoreUser = cache(async (id: string) => {
  const userId = resolveUuid(id, LEGACY_USER_IDS);
  if (!userId) return null;
  try {
    const [row] = await getDb().select().from(users).where(eq(users.id, userId)).limit(1);
    return row ? toUser(row) : null;
  } catch (error) {
    console.error("getStoreUser failed", error);
    return null;
  }
});

export async function getStoreUserByEmail(email: string) {
  try {
    const [row] = await getDb()
      .select()
      .from(users)
      .where(eq(users.email, email.trim().toLowerCase()))
      .limit(1);
    return row ? toUser(row) : null;
  } catch (error) {
    console.error("getStoreUserByEmail failed", error);
    return null;
  }
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
  location: string;
}) {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;
  const location = input.location as Location;

  if (name.length < 2) {
    return { error: "Enter your name." as const };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address." as const };
  }
  if (password.length < 6) {
    return { error: "Password must be at least 6 characters." as const };
  }
  if (!LOCATIONS.includes(location)) {
    return { error: "Choose Yangon, Mandalay, or Naypyidaw." as const };
  }
  if (await getStoreUserByEmail(email)) {
    return { error: "That email is already registered. Log in instead." as const };
  }

  const user: DemoUser = {
    id: crypto.randomUUID(),
    name,
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role: "USER",
    coinBalance: 0,
    location,
    rating: 0,
    completedSales: 0,
  };

  await getDb().insert(users).values({
    id: user.id,
    name: user.name,
    email: user.email,
    passwordHash: user.passwordHash,
    role: user.role,
    coinBalance: user.coinBalance,
    location: user.location,
    rating: user.rating,
    completedSales: user.completedSales,
  });

  return { user };
}

export async function listWalletTransactions(userId: string) {
  const rows = await getDb()
    .select()
    .from(walletTransactions)
    .where(eq(walletTransactions.userId, userId))
    .orderBy(desc(walletTransactions.createdAt));
  return rows.map(toWallet);
}

export async function listCashouts(userId: string) {
  const rows = await getDb()
    .select()
    .from(cashoutRequests)
    .where(eq(cashoutRequests.sellerId, userId))
    .orderBy(desc(cashoutRequests.createdAt));
  return rows.map(toCashout);
}

export const getStoredCoinRate = cache(async () => {
  try {
    const [row] = await getDb().select().from(coinSettings).limit(1);
    return row?.coinToMmkRate ?? DEFAULT_COIN_RATE;
  } catch (error) {
    console.error("getStoredCoinRate failed", error);
    return DEFAULT_COIN_RATE;
  }
});

export async function buyCoins(userId: string, coins: number, paymentMethod?: string) {
  const user = await getStoreUser(userId);
  if (!user) {
    return { error: "User not found." as const };
  }

  const via = paymentMethod ? ` via ${paymentMethodLabel(paymentMethod)}` : "";
  const balance = user.coinBalance + coins;
  const row: WalletTransaction = {
    id: crypto.randomUUID(),
    userId,
    amount: coins,
    type: "PURCHASE_COINS",
    description: `Purchased Coins${via}`,
    createdAt: new Date().toISOString(),
  };

  const db = getDb();
  await db.update(users).set({ coinBalance: balance }).where(eq(users.id, userId));
  await db.insert(walletTransactions).values({
    id: row.id,
    userId,
    amount: coins,
    type: row.type,
    description: row.description,
    createdAt: new Date(row.createdAt),
  });

  return {
    coins,
    balance,
    mmk: coins * (await getStoredCoinRate()),
    transaction: row,
  };
}

export async function requestCashout(
  userId: string,
  coinAmount: number,
  paymentMethod: CashoutRequest["paymentMethod"],
  paymentAccount: string,
) {
  const user = await getStoreUser(userId);
  if (!user) {
    return { error: "User not found." as const };
  }
  if (!Number.isFinite(coinAmount) || coinAmount <= 0) {
    return { error: "Enter a coin amount greater than zero." as const };
  }
  if (coinAmount > user.coinBalance) {
    return { error: "You don't have enough Coins for this cash-out." as const };
  }

  const rate = await getStoredCoinRate();
  const createdAt = new Date();
  const request: CashoutRequest = {
    id: crypto.randomUUID(),
    sellerId: userId,
    coinAmount,
    mmkAmount: coinAmount * rate,
    paymentMethod,
    paymentAccount,
    status: "PENDING",
    createdAt: createdAt.toISOString(),
  };

  const methodLabel = paymentMethodLabel(paymentMethod);

  const db = getDb();
  await db
    .update(users)
    .set({ coinBalance: user.coinBalance - coinAmount })
    .where(eq(users.id, userId));
  await db.insert(cashoutRequests).values({
    id: request.id,
    sellerId: userId,
    coinAmount,
    mmkAmount: request.mmkAmount,
    paymentMethod,
    paymentAccount,
    status: "PENDING",
    createdAt,
    updatedAt: createdAt,
  });
  await db.insert(walletTransactions).values({
    id: crypto.randomUUID(),
    userId,
    amount: -coinAmount,
    type: "CASHOUT",
    description: `Cash-out via ${methodLabel}`,
    createdAt,
  });

  return { request, balance: user.coinBalance - coinAmount };
}

export const listItems = cache(async () => {
  try {
    const rows = await getDb().select().from(items).orderBy(desc(items.createdAt));
    return rows.map(toItem);
  } catch (error) {
    console.error("listItems failed", error);
    return [];
  }
});

export const getStoreItem = cache(async (id: string) => {
  const itemId = resolveUuid(id, LEGACY_ITEM_IDS);
  if (!itemId) return null;
  try {
    const [row] = await getDb().select().from(items).where(eq(items.id, itemId)).limit(1);
    return row ? toItem(row) : null;
  } catch (error) {
    console.error("getStoreItem failed", error);
    return null;
  }
});

export async function listSellerItems(sellerId: string) {
  const rows = await getDb()
    .select()
    .from(items)
    .where(eq(items.sellerId, sellerId))
    .orderBy(desc(items.createdAt));
  return rows.map(toItem);
}

export async function listPendingItems() {
  const rows = await getDb()
    .select()
    .from(items)
    .where(eq(items.status, "PENDING_APPROVAL"))
    .orderBy(desc(items.createdAt));
  return rows.map(toItem);
}

export async function createEvaluatedItem(input: {
  sellerId: string;
  description: string;
  category: DemoItem["category"];
  brand: string;
  model: string;
  age: string;
  images: string[];
  location: DemoItem["location"];
  evaluation: AiEvaluation;
  recommendedCoins: number;
}) {
  const now = new Date();
  const item: DemoItem = {
    id: crypto.randomUUID(),
    sellerId: input.sellerId,
    title: input.evaluation.productName,
    description: input.description,
    category: input.evaluation.category,
    brand: input.brand,
    model: input.model,
    age: input.age,
    condition: input.evaluation.condition,
    images: input.images,
    aiIdentification: input.evaluation.productName,
    aiCondition: input.evaluation.condition,
    aiEstimatedMin: input.evaluation.estimatedMinMMK,
    aiEstimatedMax: input.evaluation.estimatedMaxMMK,
    aiRecommendedValue: input.evaluation.recommendedMMK,
    aiConfidence: input.evaluation.confidence,
    aiCoinValue: input.recommendedCoins,
    aiObservations: input.evaluation.observations,
    aiWarnings: input.evaluation.warnings,
    coinPrice: input.recommendedCoins,
    trustScore: 0,
    trustReasons: [],
    location: input.location,
    status: "AI_EVALUATED",
    views: 0,
  };

  await getDb().insert(items).values({
    id: item.id,
    sellerId: item.sellerId,
    title: item.title,
    description: item.description,
    category: item.category,
    brand: item.brand,
    model: item.model,
    age: ageYears(item.age),
    condition: item.condition,
    images: item.images,
    aiIdentification: item.aiIdentification,
    aiCondition: item.aiCondition,
    aiEstimatedMinMmk: item.aiEstimatedMin,
    aiEstimatedMaxMmk: item.aiEstimatedMax,
    aiRecommendedMmk: item.aiRecommendedValue,
    aiConfidence: item.aiConfidence,
    aiCoinValue: item.aiCoinValue,
    aiObservations: item.aiObservations,
    aiWarnings: item.aiWarnings,
    coinPrice: item.coinPrice,
    trustScore: item.trustScore,
    trustReasons: item.trustReasons,
    location: item.location,
    status: item.status,
    views: 0,
    createdAt: now,
    updatedAt: now,
  });

  return item;
}

export async function submitItemForApproval(itemId: string, sellerId: string) {
  const item = await getStoreItem(itemId);
  if (!item) {
    return { error: "Product not found." as const };
  }
  if (item.sellerId !== sellerId) {
    return { error: "You can only submit your own listing." as const };
  }
  if (item.status !== "AI_EVALUATED" && item.status !== "REJECTED") {
    return { error: "This listing is already submitted." as const };
  }

  await getDb()
    .update(items)
    .set({ status: "PENDING_APPROVAL", updatedAt: new Date() })
    .where(eq(items.id, itemId));
  return { item: { ...item, status: "PENDING_APPROVAL" as const } };
}

export async function approveItem(itemId: string, coinPrice?: number) {
  const item = await getStoreItem(itemId);
  if (!item) {
    return { error: "Product not found." as const };
  }
  const price = coinPrice ?? item.aiCoinValue;
  if (!Number.isFinite(price) || price <= 0) {
    return { error: "Enter a valid Loop Coin price." as const };
  }
  const seller = await getStoreUser(item.sellerId);
  const trust = computeTrustScore({ ...item, coinPrice: price }, seller);
  const next = {
    ...item,
    coinPrice: price,
    condition: item.aiCondition,
    ...trust,
    status: "AVAILABLE" as const,
  };

  await getDb()
    .update(items)
    .set({
      coinPrice: price,
      adminFinalValue: price,
      condition: item.aiCondition,
      trustScore: trust.trustScore,
      trustReasons: trust.trustReasons,
      status: "AVAILABLE",
      updatedAt: new Date(),
    })
    .where(eq(items.id, itemId));

  return { item: next };
}

export async function rejectItem(itemId: string) {
  const item = await getStoreItem(itemId);
  if (!item) {
    return { error: "Product not found." as const };
  }
  await getDb()
    .update(items)
    .set({ status: "REJECTED", updatedAt: new Date() })
    .where(eq(items.id, itemId));
  return { item: { ...item, status: "REJECTED" as const } };
}

export async function setCoinRate(rate: number, adminId: string) {
  if (!Number.isFinite(rate) || rate <= 0) {
    return { error: "Enter a valid MMK rate per coin." as const };
  }
  const next = Math.round(rate);
  const db = getDb();
  const [existing] = await db.select().from(coinSettings).limit(1);
  if (existing) {
    await db
      .update(coinSettings)
      .set({ coinToMmkRate: next, updatedAt: new Date(), updatedBy: adminId })
      .where(eq(coinSettings.id, existing.id));
  } else {
    await db.insert(coinSettings).values({
      id: 1,
      coinToMmkRate: next,
      updatedBy: adminId,
    });
  }
  return { rate: next };
}

export async function incrementViews(itemId: string) {
  const id = resolveUuid(itemId, LEGACY_ITEM_IDS);
  if (!id) return;
  try {
    await getDb()
      .update(items)
      .set({ views: sql`${items.views} + 1` })
      .where(eq(items.id, id));
  } catch (error) {
    console.error("incrementViews failed", error);
  }
}

export async function listPurchases() {
  const rows = await getDb()
    .select({ purchase: transactions, title: items.title })
    .from(transactions)
    .innerJoin(items, eq(transactions.itemId, items.id))
    .orderBy(desc(transactions.createdAt));
  return rows.map((row) => toPurchase(row.purchase, row.title));
}

export async function listUserPurchases(userId: string) {
  const rows = await getDb()
    .select({ purchase: transactions, title: items.title })
    .from(transactions)
    .innerJoin(items, eq(transactions.itemId, items.id))
    .where(or(eq(transactions.buyerId, userId), eq(transactions.sellerId, userId)))
    .orderBy(desc(transactions.createdAt));
  return rows.map((row) => toPurchase(row.purchase, row.title));
}

export async function getPurchaseByItem(itemId: string) {
  const [row] = await getDb()
    .select({ purchase: transactions, title: items.title })
    .from(transactions)
    .innerJoin(items, eq(transactions.itemId, items.id))
    .where(eq(transactions.itemId, itemId))
    .limit(1);
  return row ? toPurchase(row.purchase, row.title) : null;
}

export async function listAllCashouts() {
  const rows = await getDb()
    .select()
    .from(cashoutRequests)
    .orderBy(desc(cashoutRequests.createdAt));
  return rows.map(toCashout);
}

export async function listReviews() {
  const rows = await getDb().select().from(reviews);
  return rows.map(toReview);
}

export async function getReviewForTransaction(transactionId: string, reviewerId: string) {
  const [row] = await getDb()
    .select()
    .from(reviews)
    .where(and(eq(reviews.transactionId, transactionId), eq(reviews.reviewerId, reviewerId)))
    .limit(1);
  return row ? toReview(row) : null;
}

async function refreshSellerRating(userId: string) {
  const rows = await getDb()
    .select({ rating: reviews.rating })
    .from(reviews)
    .where(eq(reviews.reviewedUserId, userId));
  if (rows.length === 0) return;
  const rating = Number(
    (rows.reduce((sum, row) => sum + row.rating, 0) / rows.length).toFixed(1),
  );
  await getDb().update(users).set({ rating }).where(eq(users.id, userId));
}

export async function purchaseItem(buyerId: string, itemId: string) {
  const buyer = await getStoreUser(buyerId);
  const item = await getStoreItem(itemId);
  if (!buyer || !item) {
    return { error: "Product not found." as const };
  }
  if (item.sellerId === buyerId) {
    return { error: "You cannot buy your own listing." as const };
  }
  if (item.status === "SOLD") {
    return { error: "This product has already been sold." as const };
  }
  if (item.status !== "AVAILABLE") {
    return { error: "This product is not available." as const };
  }
  if (buyer.coinBalance < item.coinPrice) {
    return { error: "You don't have enough Loop Coins." as const };
  }

  const seller = await getStoreUser(item.sellerId);
  if (!seller) {
    return { error: "Seller not found." as const };
  }

  const coins = item.coinPrice;
  const mmkValue = coins * (await getStoredCoinRate());
  const createdAt = new Date();
  const purchase: PurchaseRecord = {
    id: crypto.randomUUID(),
    itemId: item.id,
    itemTitle: item.title,
    buyerId: buyer.id,
    sellerId: seller.id,
    coinAmount: coins,
    mmkValue,
    status: "COMPLETED",
    createdAt: createdAt.toISOString(),
  };

  const db = getDb();
  await db
    .update(users)
    .set({ coinBalance: buyer.coinBalance - coins })
    .where(eq(users.id, buyer.id));
  await db
    .update(users)
    .set({
      coinBalance: seller.coinBalance + coins,
      completedSales: seller.completedSales + 1,
    })
    .where(eq(users.id, seller.id));
  await db
    .update(items)
    .set({ status: "SOLD", updatedAt: createdAt })
    .where(eq(items.id, item.id));
  await db.insert(transactions).values({
    id: purchase.id,
    itemId: item.id,
    buyerId: buyer.id,
    sellerId: seller.id,
    coinAmount: coins,
    mmkValue,
    status: "COMPLETED",
    createdAt,
  });
  await db.insert(walletTransactions).values([
    {
      id: crypto.randomUUID(),
      userId: buyer.id,
      amount: -coins,
      type: "ITEM_PURCHASE",
      description: `Purchased ${item.title}`,
      createdAt,
    },
    {
      id: crypto.randomUUID(),
      userId: seller.id,
      amount: coins,
      type: "SALE",
      description: `Sold ${item.title}`,
      createdAt,
    },
  ]);

  return {
    purchase,
    item: { ...item, status: "SOLD" as const },
    buyerBalance: buyer.coinBalance - coins,
  };
}

export async function addReview(
  reviewerId: string,
  transactionId: string,
  rating: number,
  comment: string,
) {
  const [purchase] = await getDb()
    .select()
    .from(transactions)
    .where(eq(transactions.id, transactionId))
    .limit(1);
  if (!purchase) {
    return { error: "Transaction not found." as const };
  }
  if (purchase.buyerId !== reviewerId) {
    return { error: "Only the buyer can rate the seller in this prototype." as const };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: "Choose a rating from 1 to 5 stars." as const };
  }
  if (await getReviewForTransaction(transactionId, reviewerId)) {
    return { error: "You already rated this seller." as const };
  }

  const review: Review = {
    id: crypto.randomUUID(),
    transactionId,
    reviewerId,
    reviewedUserId: purchase.sellerId,
    rating,
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
  };

  await getDb().insert(reviews).values({
    id: review.id,
    transactionId,
    reviewerId,
    reviewedUserId: purchase.sellerId,
    rating,
    comment: review.comment,
    createdAt: new Date(review.createdAt),
  });
  await refreshSellerRating(purchase.sellerId);
  return { review };
}

export async function updateCashoutStatus(
  requestId: string,
  status: CashoutRequest["status"],
) {
  const [requestRow] = await getDb()
    .select()
    .from(cashoutRequests)
    .where(eq(cashoutRequests.id, requestId))
    .limit(1);
  if (!requestRow) {
    return { error: "Cash-out request not found." as const };
  }
  const request = toCashout(requestRow);
  if (request.status !== "PENDING" && status !== request.status) {
    return { error: "This cash-out was already handled." as const };
  }

  const db = getDb();
  if (status === "REJECTED" && request.status === "PENDING") {
    const seller = await getStoreUser(request.sellerId);
    if (seller) {
      await db
        .update(users)
        .set({ coinBalance: seller.coinBalance + request.coinAmount })
        .where(eq(users.id, seller.id));
      await db.insert(walletTransactions).values({
        id: crypto.randomUUID(),
        userId: seller.id,
        amount: request.coinAmount,
        type: "CASHOUT_REFUND",
        description: "Cash-out rejected — coins returned",
      });
    }
  }

  await db
    .update(cashoutRequests)
    .set({ status, updatedAt: new Date() })
    .where(eq(cashoutRequests.id, requestId));
  return { request: { ...request, status } };
}

export async function getAdminStats() {
  const db = getDb();
  const [userCount] = await db.select({ value: sql<number>`count(*)` }).from(users);
  const [itemCount] = await db.select({ value: sql<number>`count(*)` }).from(items);
  const [availableCount] = await db
    .select({ value: sql<number>`count(*)` })
    .from(items)
    .where(eq(items.status, "AVAILABLE"));
  const [soldCount] = await db
    .select({ value: sql<number>`count(*)` })
    .from(items)
    .where(eq(items.status, "SOLD"));
  const [purchaseCount] = await db
    .select({ value: sql<number>`count(*)` })
    .from(transactions);
  const [coins] = await db
    .select({ value: sql<number>`coalesce(sum(${users.coinBalance}), 0)` })
    .from(users);
  const [pendingItems] = await db
    .select({ value: sql<number>`count(*)` })
    .from(items)
    .where(eq(items.status, "PENDING_APPROVAL"));
  const [pendingCash] = await db
    .select({ value: sql<number>`count(*)` })
    .from(cashoutRequests)
    .where(eq(cashoutRequests.status, "PENDING"));

  return {
    totalUsers: Number(userCount?.value ?? 0),
    totalProducts: Number(itemCount?.value ?? 0),
    availableProducts: Number(availableCount?.value ?? 0),
    soldProducts: Number(soldCount?.value ?? 0),
    totalTransactions: Number(purchaseCount?.value ?? 0),
    coinsInCirculation: Number(coins?.value ?? 0),
    pendingApprovals: Number(pendingItems?.value ?? 0),
    pendingCashouts: Number(pendingCash?.value ?? 0),
    coinToMmkRate: await getStoredCoinRate(),
  };
}
