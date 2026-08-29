import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local" });

async function push() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local.");
  }

  const sql = neon(url);

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id text PRIMARY KEY,
      name text NOT NULL,
      email text NOT NULL UNIQUE,
      password_hash text NOT NULL,
      role text NOT NULL DEFAULT 'USER',
      coin_balance integer NOT NULL DEFAULT 0,
      location text NOT NULL DEFAULT 'Yangon',
      avatar_url text,
      rating real NOT NULL DEFAULT 0,
      completed_sales integer NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS items (
      id text PRIMARY KEY,
      seller_id text NOT NULL REFERENCES users(id),
      title text NOT NULL,
      description text NOT NULL DEFAULT '',
      category text NOT NULL,
      brand text NOT NULL DEFAULT '',
      model text NOT NULL DEFAULT '',
      age text NOT NULL DEFAULT '',
      condition text NOT NULL DEFAULT 'Good',
      images jsonb NOT NULL DEFAULT '[]'::jsonb,
      ai_identification text,
      ai_condition text,
      ai_estimated_min integer,
      ai_estimated_max integer,
      ai_recommended_value integer,
      ai_confidence integer,
      ai_coin_value integer,
      ai_observations jsonb NOT NULL DEFAULT '[]'::jsonb,
      ai_warnings jsonb NOT NULL DEFAULT '[]'::jsonb,
      admin_final_value integer,
      coin_price integer NOT NULL DEFAULT 0,
      trust_score integer NOT NULL DEFAULT 0,
      trust_reasons jsonb NOT NULL DEFAULT '[]'::jsonb,
      location text NOT NULL DEFAULT 'Yangon',
      status text NOT NULL DEFAULT 'DRAFT',
      views integer NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS transactions (
      id text PRIMARY KEY,
      item_id text NOT NULL REFERENCES items(id),
      buyer_id text NOT NULL REFERENCES users(id),
      seller_id text NOT NULL REFERENCES users(id),
      coin_amount integer NOT NULL,
      mmk_value integer NOT NULL,
      status text NOT NULL DEFAULT 'COMPLETED',
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS wallet_transactions (
      id text PRIMARY KEY,
      user_id text NOT NULL REFERENCES users(id),
      amount integer NOT NULL,
      type text NOT NULL,
      description text NOT NULL,
      reference_id text,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS cashout_requests (
      id text PRIMARY KEY,
      seller_id text NOT NULL REFERENCES users(id),
      coin_amount integer NOT NULL,
      mmk_amount integer NOT NULL,
      payment_method text NOT NULL,
      payment_account text NOT NULL,
      status text NOT NULL DEFAULT 'PENDING',
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS reviews (
      id text PRIMARY KEY,
      transaction_id text NOT NULL REFERENCES transactions(id),
      reviewer_id text NOT NULL REFERENCES users(id),
      reviewed_user_id text NOT NULL REFERENCES users(id),
      rating integer NOT NULL,
      comment text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS coin_settings (
      id text PRIMARY KEY,
      coin_to_mmk_rate integer NOT NULL DEFAULT 100,
      updated_at timestamptz NOT NULL DEFAULT now(),
      updated_by text REFERENCES users(id)
    )
  `;

  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS rating real NOT NULL DEFAULT 0`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS completed_sales integer NOT NULL DEFAULT 0`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url text`;

  console.log("Neon tables are ready.");
}

push().catch((error) => {
  console.error(error);
  process.exit(1);
});
