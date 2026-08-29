import type { Category, Condition, ItemStatus, Location } from "./constants";

export type AiEvaluation = {
  productName: string;
  category: Category;
  brand: string;
  model: string;
  condition: Condition;
  observations: string[];
  warnings: string[];
  estimatedMinMMK: number;
  estimatedMaxMMK: number;
  recommendedMMK: number;
  confidence: number;
};

export type DemoUser = {
  id: string;
  name: string;
  email: string;
  passwordHash?: string;
  role: "USER" | "ADMIN";
  coinBalance: number;
  location: Location;
  rating: number;
  completedSales: number;
};

export type WalletTxType =
  | "PURCHASE_COINS"
  | "SALE"
  | "ITEM_PURCHASE"
  | "CASHOUT"
  | "CASHOUT_REFUND";

export type WalletTransaction = {
  id: string;
  userId: string;
  amount: number;
  type: WalletTxType;
  description: string;
  createdAt: string;
};

export type CashoutStatus = "PENDING" | "APPROVED" | "COMPLETED" | "REJECTED";

export type CashoutRequest = {
  id: string;
  sellerId: string;
  coinAmount: number;
  mmkAmount: number;
  paymentMethod: "KPAY" | "WAVE_PAY" | "BANK_TRANSFER";
  paymentAccount: string;
  status: CashoutStatus;
  createdAt: string;
};

export type PurchaseRecord = {
  id: string;
  itemId: string;
  itemTitle: string;
  buyerId: string;
  sellerId: string;
  coinAmount: number;
  mmkValue: number;
  status: "COMPLETED";
  createdAt: string;
};

export type Review = {
  id: string;
  transactionId: string;
  reviewerId: string;
  reviewedUserId: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type DemoItem = {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  category: Category;
  brand: string;
  model: string;
  age: string;
  condition: Condition;
  images: string[];
  aiIdentification: string;
  aiCondition: Condition;
  aiEstimatedMin: number;
  aiEstimatedMax: number;
  aiRecommendedValue: number;
  aiConfidence: number;
  aiCoinValue: number;
  aiObservations: string[];
  aiWarnings: string[];
  coinPrice: number;
  trustScore: number;
  trustReasons: string[];
  location: Location;
  status: ItemStatus;
  views: number;
};
