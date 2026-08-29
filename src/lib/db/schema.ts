import {
  bigint,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  real,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["USER", "ADMIN"]);
export const itemCategory = pgEnum("item_category", [
  "Smartphones",
  "Laptops",
  "Gaming Devices",
  "Electronics",
  "Furniture",
]);
export const itemStatus = pgEnum("item_status", [
  "DRAFT",
  "AI_EVALUATED",
  "PENDING_APPROVAL",
  "REJECTED",
  "AVAILABLE",
  "SOLD",
]);
export const walletTransactionType = pgEnum("wallet_transaction_type", [
  "PURCHASE_COINS",
  "SALE",
  "ITEM_PURCHASE",
  "CASHOUT",
  "CASHOUT_REFUND",
  "ADMIN_ADJUSTMENT",
]);
export const cashoutStatus = pgEnum("cashout_status", [
  "PENDING",
  "APPROVED",
  "COMPLETED",
  "REJECTED",
]);
export const paymentMethod = pgEnum("payment_method", [
  "KPAY",
  "WAVE_PAY",
  "BANK_TRANSFER",
]);
export const transactionStatus = pgEnum("transaction_status", ["COMPLETED"]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name").notNull(),
  email: varchar("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: userRole("role").notNull().default("USER"),
  coinBalance: bigint("coin_balance", { mode: "number" }).notNull().default(0),
  location: varchar("location").notNull().default("Yangon"),
  avatarUrl: text("avatar_url"),
  rating: real("rating").notNull().default(0),
  completedSales: integer("completed_sales").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const items = pgTable("items", {
  id: uuid("id").defaultRandom().primaryKey(),
  sellerId: uuid("seller_id")
    .notNull()
    .references(() => users.id),
  title: varchar("title").notNull(),
  description: text("description").notNull().default(""),
  category: itemCategory("category").notNull(),
  brand: varchar("brand").notNull().default(""),
  model: varchar("model").notNull().default(""),
  age: integer("age").notNull().default(0),
  condition: varchar("condition").notNull().default("Good"),
  images: text("images").array().notNull().default([]),
  aiIdentification: text("ai_identification"),
  aiCondition: text("ai_condition"),
  aiEstimatedMinMmk: bigint("ai_estimated_min_mmk", { mode: "number" }),
  aiEstimatedMaxMmk: bigint("ai_estimated_max_mmk", { mode: "number" }),
  aiRecommendedMmk: bigint("ai_recommended_mmk", { mode: "number" }),
  aiConfidence: integer("ai_confidence"),
  aiCoinValue: bigint("ai_coin_value", { mode: "number" }),
  aiObservations: jsonb("ai_observations").$type<string[]>().notNull().default([]),
  aiWarnings: jsonb("ai_warnings").$type<string[]>().notNull().default([]),
  adminFinalValue: bigint("admin_final_value", { mode: "number" }),
  coinPrice: bigint("coin_price", { mode: "number" }).notNull().default(0),
  trustScore: integer("trust_score").notNull().default(0),
  trustReasons: jsonb("trust_reasons").$type<string[]>().notNull().default([]),
  location: varchar("location").notNull().default("Yangon"),
  status: itemStatus("status").notNull().default("DRAFT"),
  views: integer("views").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  itemId: uuid("item_id")
    .notNull()
    .references(() => items.id),
  buyerId: uuid("buyer_id")
    .notNull()
    .references(() => users.id),
  sellerId: uuid("seller_id")
    .notNull()
    .references(() => users.id),
  coinAmount: bigint("coin_amount", { mode: "number" }).notNull(),
  mmkValue: bigint("mmk_value", { mode: "number" }).notNull(),
  status: transactionStatus("status").notNull().default("COMPLETED"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const walletTransactions = pgTable("wallet_transactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  amount: bigint("amount", { mode: "number" }).notNull(),
  type: walletTransactionType("type").notNull(),
  description: text("description").notNull(),
  referenceId: uuid("reference_id"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const cashoutRequests = pgTable("cashout_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  sellerId: uuid("seller_id")
    .notNull()
    .references(() => users.id),
  coinAmount: bigint("coin_amount", { mode: "number" }).notNull(),
  mmkAmount: bigint("mmk_amount", { mode: "number" }).notNull(),
  paymentMethod: paymentMethod("payment_method").notNull(),
  paymentAccount: text("payment_account").notNull(),
  status: cashoutStatus("status").notNull().default("PENDING"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: uuid("id").defaultRandom().primaryKey(),
  transactionId: uuid("transaction_id")
    .notNull()
    .references(() => transactions.id),
  reviewerId: uuid("reviewer_id")
    .notNull()
    .references(() => users.id),
  reviewedUserId: uuid("reviewed_user_id")
    .notNull()
    .references(() => users.id),
  rating: integer("rating").notNull(),
  comment: text("comment").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const coinSettings = pgTable("coin_settings", {
  id: integer("id").primaryKey(),
  coinToMmkRate: bigint("coin_to_mmk_rate", { mode: "number" }).notNull().default(100),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedBy: uuid("updated_by").references(() => users.id),
});
