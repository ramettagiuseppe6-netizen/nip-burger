import crypto from 'crypto';
import { Pool, PoolClient } from 'pg';
import {
  DEFAULT_STORES,
  INITIAL_PRODUCTS_SEED,
  INITIAL_SITE_CONFIG_SEED,
} from './default-data';

const PBKDF2_ITERATIONS = 100_000;

export function getPinPepper(): string {
  return process.env.NIP_PIN_PEPPER?.trim() || 'dev_local_nip_pepper_change_me';
}

export function secureCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function hashPinPbkdf2(pin: string, salt: string): string {
  const derived = crypto
    .pbkdf2Sync(`${pin}:${getPinPepper()}`, salt, PBKDF2_ITERATIONS, 32, 'sha256')
    .toString('hex');
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${derived}`;
}

export function verifyPinHash(pin: string, salt: string, storedHash: string): boolean {
  const stored = String(storedHash || '');
  if (stored.startsWith('pbkdf2_sha256$')) {
    const parts = stored.split('$');
    if (parts.length !== 3) return false;
    const iters = Number(parts[1]);
    if (!Number.isFinite(iters) || iters <= 0) return false;
    const derived = crypto
      .pbkdf2Sync(`${pin}:${getPinPepper()}`, salt, iters, 32, 'sha256')
      .toString('hex');
    return secureCompare(derived, parts[2]);
  }
  const legacy = crypto
    .createHash('sha256')
    .update(`${salt}:${pin}:nip_secret_2026`)
    .digest('hex');
  return secureCompare(legacy, stored);
}

export interface UserSeedDef {
  id: string;
  username: string;
  displayName: string;
  envKey: string;
  role: 'superadmin' | 'kitchen_staff';
  storeId: string | null;
}

export const USER_SEED_DEFINITIONS: UserSeedDef[] = [
  { id: 'u_superadmin', username: 'superadmin', displayName: 'Super Amministratore', envKey: 'NIP_PIN_SUPERADMIN', role: 'superadmin', storeId: null },
  { id: 'u_catania', username: 'staff_catania', displayName: 'Staff Catania', envKey: 'NIP_PIN_CATANIA', role: 'kitchen_staff', storeId: 'catania' },
  { id: 'u_santagata', username: 'staff_santagata', displayName: "Staff Sant'Agata", envKey: 'NIP_PIN_SANTAGATA', role: 'kitchen_staff', storeId: 'sant-agata' },
  { id: 'u_ortigia', username: 'staff_ortigia', displayName: 'Staff Ortigia', envKey: 'NIP_PIN_ORTIGIA', role: 'kitchen_staff', storeId: 'ortigia' },
  { id: 'u_messina', username: 'staff_messina', displayName: 'Staff Messina', envKey: 'NIP_PIN_MESSINA', role: 'kitchen_staff', storeId: 'messina' },
  { id: 'u_bologna', username: 'staff_bologna', displayName: 'Staff Bologna', envKey: 'NIP_PIN_BOLOGNA', role: 'kitchen_staff', storeId: 'bologna' },
  { id: 'u_milano', username: 'staff_milano', displayName: 'Staff Milano', envKey: 'NIP_PIN_MILANO', role: 'kitchen_staff', storeId: 'milano' },
];

export interface MemoryStoreRow {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  priceLabel: string;
  priceTier: string;
  status: string;
  rating: number;
  reviewsCount: number;
}

export interface MemoryUserRow {
  id: string;
  username: string;
  displayName: string;
  pinHash: string;
  salt: string;
  role: string;
  storeId: string | null;
}

export interface MemoryOrderRow {
  id: string;
  storeId: string;
  storeName: string;
  orderType: 'asporto' | 'domicilio';
  isScheduled: boolean;
  scheduledSlot: string | null;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string;
  confirmationEmailSent: boolean;
  address: string | null;
  deliveryCap: string | null;
  deliveryExtra: string | null;
  paymentMethod: string;
  paymentStatus: string;
  paymentMethodLabel: string;
  stripePaymentIntentId: string | null;
  refundStatus: string;
  refundAmount: number;
  refundReason: string | null;
  refundId: string | null;
  refundedAt: string | null;
  refundedBy: string | null;
  status: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  items: unknown[];
  trackingToken: string;
  createdAt: string;
  updatedAt: string;
}

export interface MemoryContactRow {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface MemoryDbState {
  stores: MemoryStoreRow[];
  products: Record<string, any>[];
  storePrices: Record<string, Record<string, number>>; // productId -> { storeId -> price }
  storeInventory: Record<string, Record<string, boolean>>; // storeId -> { productId -> isAvailable }
  users: MemoryUserRow[];
  revokedTokens: Set<string>;
  siteConfig: Record<string, any>;
  orders: MemoryOrderRow[];
  contactMessages: MemoryContactRow[];
  nextContactId: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __nipPgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __nipDbInitPromise: Promise<void> | undefined;
  // eslint-disable-next-line no-var
  var __nipMemoryState: MemoryDbState | undefined;
}

export function getConnectionString(): string | null {
  const url = (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ''
  ).trim();
  return url || null;
}

export function isPostgresConfigured(): boolean {
  return Boolean(getConnectionString());
}

export function getStorageMode(): 'postgres' | 'memory' {
  return isPostgresConfigured() ? 'postgres' : 'memory';
}

export function getPool(): Pool | null {
  const connStr = getConnectionString();
  if (!connStr) return null;

  if (!globalThis.__nipPgPool) {
    const isLocal =
      (connStr.includes('localhost') || connStr.includes('127.0.0.1')) &&
      !connStr.includes('sslmode=require');

    globalThis.__nipPgPool = new Pool({
      connectionString: connStr,
      max: Number(process.env.PG_POOL_MAX || 5),
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 8_000,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }

  return globalThis.__nipPgPool;
}

function buildInitialUsers(): MemoryUserRow[] {
  return USER_SEED_DEFINITIONS.map((u) => {
    const salt = crypto.randomBytes(16).toString('hex');
    const envPin = process.env[u.envKey]?.trim();
    const rawPin = envPin && envPin.length >= 4 ? envPin : crypto.randomInt(100_000, 999_999).toString();
    return {
      id: u.id,
      username: u.username,
      displayName: u.displayName,
      pinHash: hashPinPbkdf2(rawPin, salt),
      salt,
      role: u.role,
      storeId: u.storeId,
    };
  });
}

export function getMemoryState(): MemoryDbState {
  if (!globalThis.__nipMemoryState) {
    const stores: MemoryStoreRow[] = DEFAULT_STORES.map((s) => ({
      id: s.id,
      name: s.name,
      city: s.city,
      address: s.address,
      phone: s.phone,
      priceLabel: s.priceLabel,
      priceTier: s.priceTier,
      status: s.status,
      rating: 4.9,
      reviewsCount: 0,
    }));

    const products = INITIAL_PRODUCTS_SEED.map((p, idx) => ({
      ...JSON.parse(JSON.stringify(p)),
      sortOrder: idx,
      available: p.available !== false,
    }));

    globalThis.__nipMemoryState = {
      stores,
      products,
      storePrices: {},
      storeInventory: {},
      users: buildInitialUsers(),
      revokedTokens: new Set<string>(),
      siteConfig: JSON.parse(JSON.stringify(INITIAL_SITE_CONFIG_SEED)),
      orders: [],
      contactMessages: [],
      nextContactId: 1,
    };
  }
  return globalThis.__nipMemoryState;
}

async function seedPostgresSchemaAndData(client: PoolClient): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS stores (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      price_label TEXT NOT NULL,
      price_tier TEXT NOT NULL DEFAULT 'standard',
      status TEXT NOT NULL DEFAULT 'open',
      rating DOUBLE PRECISION NOT NULL DEFAULT 4.9,
      reviews_count INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      pin_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      role TEXT NOT NULL,
      store_id TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      expires_at TIMESTAMPTZ NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      tagline TEXT,
      category TEXT NOT NULL,
      description TEXT,
      base_price DOUBLE PRECISION NOT NULL,
      image TEXT,
      is_spicy INTEGER DEFAULT 0,
      is_popular INTEGER DEFAULT 0,
      sort_order INTEGER DEFAULT 0,
      badge TEXT DEFAULT '',
      badge_color TEXT DEFAULT '',
      calories TEXT DEFAULT '',
      available INTEGER DEFAULT 1,
      removable_ingredients_json TEXT DEFAULT '[]',
      extra_toppings_json TEXT DEFAULT '[]',
      size_options_json TEXT DEFAULT '[]',
      allergens_json TEXT,
      haccp_note TEXT DEFAULT '',
      is_gta INTEGER DEFAULT 0,
      patty_lock TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS store_product_prices (
      store_id TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      price DOUBLE PRECISION NOT NULL,
      PRIMARY KEY (store_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS store_inventory (
      store_id TEXT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      is_available INTEGER NOT NULL DEFAULT 1,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (store_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL REFERENCES stores(id),
      store_name TEXT NOT NULL,
      order_type TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT,
      customer_phone TEXT NOT NULL,
      confirmation_email_sent INTEGER NOT NULL DEFAULT 0,
      address TEXT,
      delivery_cap TEXT,
      delivery_extra TEXT,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL,
      payment_method_label TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'ricevuto',
      subtotal DOUBLE PRECISION NOT NULL,
      discount DOUBLE PRECISION NOT NULL DEFAULT 0,
      delivery_fee DOUBLE PRECISION NOT NULL DEFAULT 0,
      total DOUBLE PRECISION NOT NULL,
      items_json TEXT NOT NULL,
      tracking_token TEXT,
      is_scheduled INTEGER NOT NULL DEFAULT 0,
      scheduled_slot TEXT,
      stripe_payment_intent_id TEXT,
      refund_status TEXT NOT NULL DEFAULT 'NONE',
      refund_amount DOUBLE PRECISION NOT NULL DEFAULT 0,
      refund_reason TEXT,
      refund_id TEXT,
      refunded_at TIMESTAMPTZ,
      refunded_by TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_orders_store_created ON orders (store_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_orders_slot_lookup ON orders (store_id, is_scheduled, scheduled_slot);
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_email TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS confirmation_email_sent INTEGER NOT NULL DEFAULT 0;

    CREATE TABLE IF NOT EXISTS site_config (
      config_key TEXT PRIMARY KEY,
      config_value TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id SERIAL PRIMARY KEY,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS rate_limits (
      bucket_key TEXT PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 1,
      window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      locked_until TIMESTAMPTZ
    );
  `);

  // Seed / sync stores idempotently (keeps price_label & price_tier aligned across deploys)
  for (const s of DEFAULT_STORES) {
    await client.query(
      `INSERT INTO stores (id, name, city, address, phone, price_label, price_tier, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO UPDATE SET
         price_label = EXCLUDED.price_label,
         price_tier = EXCLUDED.price_tier`,
      [s.id, s.name, s.city, s.address, s.phone, s.priceLabel, s.priceTier, s.status]
    );
  }

  // Seed products only if products table is empty
  const prodCountRes = await client.query<{ cnt: string }>('SELECT COUNT(*)::text AS cnt FROM products');
  if (Number(prodCountRes.rows[0]?.cnt || 0) === 0) {
    for (let idx = 0; idx < INITIAL_PRODUCTS_SEED.length; idx++) {
      const p = INITIAL_PRODUCTS_SEED[idx];
      await client.query(
        `INSERT INTO products (
          id, name, tagline, category, description, base_price, image, is_spicy, is_popular, sort_order,
          badge, badge_color, calories, available, removable_ingredients_json, extra_toppings_json,
          size_options_json, allergens_json, haccp_note, is_gta, patty_lock
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15, $16,
          $17, $18, $19, $20, $21
        ) ON CONFLICT (id) DO NOTHING`,
        [
          p.id,
          String(p.name || ''),
          String(p.tagline || ''),
          String(p.category || 'burgers'),
          String(p.description || ''),
          Number(p.price ?? p.basePrice ?? 0),
          String(p.image || ''),
          p.isSpicy ? 1 : 0,
          p.isPopular ? 1 : 0,
          idx,
          String(p.badge || ''),
          String(p.badgeColor || ''),
          String(p.calories || ''),
          p.available === false ? 0 : 1,
          JSON.stringify(p.removableIngredients || []),
          JSON.stringify(p.extraToppings || []),
          JSON.stringify(p.sizeOptions || []),
          p.allergens == null ? null : JSON.stringify(p.allergens),
          String(p.haccpNote || ''),
          p.isGta ? 1 : 0,
          p.pattyLock ?? null,
        ]
      );
    }
  } else {
    const jb = INITIAL_PRODUCTS_SEED.find((p) => p.id === 'jalapeno-bites');
    if (jb) {
      await client.query(
        `INSERT INTO products (
          id, name, tagline, category, description, base_price, image, is_spicy, is_popular, sort_order,
          badge, badge_color, calories, available, removable_ingredients_json, extra_toppings_json,
          size_options_json, allergens_json, haccp_note, is_gta, patty_lock
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15, $16,
          $17, $18, $19, $20, $21
        ) ON CONFLICT (id) DO NOTHING`,
        [
          jb.id,
          String(jb.name || ''),
          String(jb.tagline || ''),
          String(jb.category || 'sides'),
          String(jb.description || ''),
          Number(jb.price ?? 4.5),
          String(jb.image || ''),
          0,
          0,
          25,
          String(jb.badge || ''),
          String(jb.badgeColor || ''),
          '',
          1,
          JSON.stringify(jb.removableIngredients || []),
          JSON.stringify(jb.extraToppings || []),
          JSON.stringify(jb.sizeOptions || []),
          JSON.stringify(jb.allergens || []),
          String(jb.haccpNote || ''),
          0,
          null,
        ]
      );
    }
  }

  // Seed site_config if missing
  const cfgRes = await client.query(
    `SELECT config_key FROM site_config WHERE config_key = 'main_config'`
  );
  if (cfgRes.rowCount === 0) {
    await client.query(
      `INSERT INTO site_config (config_key, config_value) VALUES ('main_config', $1)
       ON CONFLICT (config_key) DO NOTHING`,
      [JSON.stringify(INITIAL_SITE_CONFIG_SEED)]
    );
  }

  // Seed users if missing
  for (const u of USER_SEED_DEFINITIONS) {
    const existing = await client.query(`SELECT id FROM users WHERE id = $1`, [u.id]);
    if (existing.rowCount === 0) {
      const salt = crypto.randomBytes(16).toString('hex');
      const envPin = process.env[u.envKey]?.trim();
      const rawPin =
        envPin && envPin.length >= 4 ? envPin : crypto.randomInt(100_000, 999_999).toString();
      const pinHash = hashPinPbkdf2(rawPin, salt);
      await client.query(
        `INSERT INTO users (id, username, display_name, pin_hash, salt, role, store_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (id) DO NOTHING`,
        [u.id, u.username, u.displayName, pinHash, salt, u.role, u.storeId]
      );
    }
  }
}

export async function ensureDbReady(): Promise<'postgres' | 'memory'> {
  const pool = getPool();
  if (!pool) {
    getMemoryState();
    return 'memory';
  }

  if (!globalThis.__nipDbInitPromise) {
    globalThis.__nipDbInitPromise = (async () => {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query('SELECT pg_advisory_xact_lock(9021044)');
        await seedPostgresSchemaAndData(client);
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK').catch(() => undefined);
        globalThis.__nipDbInitPromise = undefined;
        throw err;
      } finally {
        client.release();
      }
    })();
  }

  await globalThis.__nipDbInitPromise;
  return 'postgres';
}

export async function withPgTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const pool = getPool();
  if (!pool) {
    throw new Error('PostgreSQL non configurato');
  }
  await ensureDbReady();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}
