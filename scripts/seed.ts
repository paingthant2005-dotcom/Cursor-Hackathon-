import { config } from "dotenv";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { DEFAULT_COIN_RATE, DEMO_PASSWORD } from "../src/lib/constants";
import { DEMO_ITEMS, DEMO_USERS } from "../src/lib/demo-data";
import * as schema from "../src/lib/db/schema";

config({ path: ".env.local" });

function ageYears(value: string) {
  const years = Number.parseInt(value, 10);
  return Number.isFinite(years) ? years : 0;
}

async function seed() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local.");
  }

  const db = drizzle(neon(url), { schema });
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  for (const user of DEMO_USERS) {
    await db
      .insert(schema.users)
      .values({
        id: user.id,
        name: user.name,
        email: user.email,
        passwordHash,
        role: user.role,
        coinBalance: user.coinBalance,
        location: user.location,
        rating: user.rating,
        completedSales: user.completedSales,
      })
      .onConflictDoUpdate({
        target: schema.users.id,
        set: {
          name: user.name,
          email: user.email,
          passwordHash,
          role: user.role,
          coinBalance: user.coinBalance,
          location: user.location,
          rating: user.rating,
          completedSales: user.completedSales,
        },
      });
  }

  for (const item of DEMO_ITEMS) {
    const values = {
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
      adminFinalValue: item.coinPrice,
      coinPrice: item.coinPrice,
      trustScore: item.trustScore,
      trustReasons: item.trustReasons,
      location: item.location,
      status: item.status,
      views: item.views,
    } as const;

    await db
      .insert(schema.items)
      .values(values)
      .onConflictDoUpdate({
        target: schema.items.id,
        set: {
          title: values.title,
          description: values.description,
          category: values.category,
          brand: values.brand,
          model: values.model,
          age: values.age,
          condition: values.condition,
          images: values.images,
          aiIdentification: values.aiIdentification,
          aiCondition: values.aiCondition,
          aiEstimatedMinMmk: values.aiEstimatedMinMmk,
          aiEstimatedMaxMmk: values.aiEstimatedMaxMmk,
          aiRecommendedMmk: values.aiRecommendedMmk,
          aiConfidence: values.aiConfidence,
          aiCoinValue: values.aiCoinValue,
          aiObservations: values.aiObservations,
          aiWarnings: values.aiWarnings,
          adminFinalValue: values.adminFinalValue,
          coinPrice: values.coinPrice,
          trustScore: values.trustScore,
          trustReasons: values.trustReasons,
          location: values.location,
          status: values.status,
          views: values.views,
          updatedAt: new Date(),
        },
      });
  }

  const walletSeed = [
    {
      id: "b1111111-0000-4000-8000-000000000001",
      userId: "11111111-1111-4111-8111-111111111111",
      amount: 10000,
      type: "PURCHASE_COINS" as const,
      description: "Purchased Coins",
      createdAt: new Date("2026-08-20T09:00:00.000Z"),
    },
    {
      id: "b1111111-0000-4000-8000-000000000002",
      userId: "22222222-2222-4222-8222-222222222222",
      amount: 2500,
      type: "SALE" as const,
      description: "Sold Bluetooth speaker",
      createdAt: new Date("2026-08-22T11:30:00.000Z"),
    },
  ];

  for (const row of walletSeed) {
    await db
      .insert(schema.walletTransactions)
      .values(row)
      .onConflictDoUpdate({
        target: schema.walletTransactions.id,
        set: {
          amount: row.amount,
          type: row.type,
          description: row.description,
        },
      });
  }

  const [settings] = await db.select().from(schema.coinSettings).limit(1);
  if (settings) {
    await db
      .update(schema.coinSettings)
      .set({ coinToMmkRate: DEFAULT_COIN_RATE, updatedAt: new Date() })
      .where(eq(schema.coinSettings.id, settings.id));
  } else {
    await db.insert(schema.coinSettings).values({
      id: 1,
      coinToMmkRate: DEFAULT_COIN_RATE,
    });
  }

  console.log(`Seeded ${DEMO_USERS.length} users and ${DEMO_ITEMS.length} listings.`);
}

seed().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
