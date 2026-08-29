import { COIN_PACKAGES, PAYMENT_METHODS } from "./constants";
import { buyCoins, requestCashout } from "./store";

export function findCoinPackage(coins: number) {
  return COIN_PACKAGES.find((pack) => pack.coins === coins);
}

export async function purchaseCoinPackage(
  userId: string,
  coins: number,
  paymentMethod?: string,
) {
  const pack = findCoinPackage(coins);
  if (!pack) {
    return { error: "Choose a valid coin package." as const };
  }
  if (paymentMethod && !PAYMENT_METHODS.some((method) => method.id === paymentMethod)) {
    return { error: "Choose KBZ Pay, Wave Pay, or UAB Pay." as const };
  }
  return buyCoins(userId, pack.coins, paymentMethod);
}

export async function submitCashout(
  userId: string,
  coinAmount: number,
  paymentMethod: string,
  paymentAccount: string,
) {
  const method = PAYMENT_METHODS.find((item) => item.id === paymentMethod);
  if (!method) {
    return { error: "Choose KBZ Pay, Wave Pay, or UAB Pay." as const };
  }
  const account = paymentAccount.trim();
  if (!account) {
    return { error: "Enter your payment account details." as const };
  }
  return requestCashout(userId, coinAmount, method.id, account);
}
