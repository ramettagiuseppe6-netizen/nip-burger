import crypto from 'crypto';
import { ensureDbReady, getMemoryState, getPool, withPgTransaction } from './db';
import { DEFAULT_INSTAGRAM_POSTS } from './default-data';
import { getStripeClient } from './stripe';
import { normalizeStoreId } from './store-schedules';
import { normalizeAdventCalendarConfig, redactAdventConfigForPublic, getServerAdventTimeSnapshot } from './advent';

function parseJsonSafe<T>(val: string | null | undefined, fallback: T): T {
  if (!val) return fallback;
  try {
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}

export function isSafeHttpOrRelativeUrl(urlStr: unknown): boolean {
  const s = String(urlStr || '').trim();
  if (!s || s.startsWith('/')) return true;
  if (s.startsWith('data:image/') || s.startsWith('data:video/')) return true;
  try {
    const parsed = new URL(s);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function redactPublicConfig(cfg: Record<string, any>): Record<string, any> {
  if (!cfg || typeof cfg !== 'object') return {};
  const rawIg = cfg.instagram && typeof cfg.instagram === 'object' ? cfg.instagram : null;
  const hasToken =
    Boolean(String(cfg.instagram_access_token || '').trim()) ||
    Boolean(String(rawIg?.accessToken || '').trim());

  const safe: Record<string, any> = {};
  const allowedTopKeys = [
    'brandName',
    'logoUrl',
    'hero',
    'heroVideoUrl',
    'heroVideoPoster',
    'smallSpacesPhoto1',
    'smallSpacesPhoto2',
    'smallSpaces',
    'blackBox',
    'contacts',
    'legal',
    'marquee',
    'storePhones',
    'adventCalendar',
  ];
  for (const k of allowedTopKeys) {
    if (cfg[k] !== undefined) {
      safe[k] = JSON.parse(JSON.stringify(cfg[k]));
    }
  }
  if (rawIg) {
    safe.instagram = {
      handle: rawIg.handle,
      link: rawIg.link,
      buttonText: rawIg.buttonText,
      buttonTextEn: rawIg.buttonTextEn,
      posts: Array.isArray(rawIg.posts) ? JSON.parse(JSON.stringify(rawIg.posts)) : [],
      lastSync: rawIg.lastSync ?? null,
      hasAccessToken: hasToken,
    };
  }
  return safe;
}

export async function getRawSiteConfig(): Promise<Record<string, any>> {
  const mode = await ensureDbReady();
  if (mode === 'postgres') {
    const res = await getPool()!.query<{ config_value: string }>(
      `SELECT config_value FROM site_config WHERE config_key = 'main_config'`
    );
    return res.rows[0] ? parseJsonSafe(res.rows[0].config_value, {}) : {};
  }
  return JSON.parse(JSON.stringify(getMemoryState().siteConfig || {}));
}

export async function getPublicSiteConfig(isAdmin = false): Promise<Record<string, any>> {
  const raw = await getRawSiteConfig();
  const safe = redactPublicConfig(raw);
  const now = new Date();
  safe.adventCalendar = redactAdventConfigForPublic(raw.adventCalendar, now, isAdmin);
  safe.adventServerTime = getServerAdventTimeSnapshot(now);
  safe.onlinePaymentsEnabled = Boolean(getStripeClient());
  return safe;
}

export async function updateSiteConfig(
  newConfig: Record<string, any>
): Promise<{ success: true; config: Record<string, any> } | { error: string }> {
  if (!newConfig || typeof newConfig !== 'object' || Array.isArray(newConfig)) {
    return { error: 'Formato configurazione non valido' };
  }

  const existing = await getRawSiteConfig();
  const merged = JSON.parse(JSON.stringify(newConfig));

  const clearTok = merged.clearInstagramToken === true;
  delete merged.clearInstagramToken;

  if (clearTok) {
    delete merged.instagram_access_token;
    if (merged.instagram && typeof merged.instagram === 'object') {
      delete merged.instagram.accessToken;
    }
  } else {
    const existingToken = String(
      existing.instagram_access_token || existing.instagram?.accessToken || ''
    ).trim();
    const incomingIg =
      merged.instagram && typeof merged.instagram === 'object' ? { ...merged.instagram } : {};
    const incomingToken = String(
      merged.instagram_access_token || incomingIg.accessToken || ''
    ).trim();
    if (!incomingToken && existingToken) {
      merged.instagram_access_token = existingToken;
      incomingIg.accessToken = existingToken;
      merged.instagram = incomingIg;
    }
  }

  if (merged.contacts && typeof merged.contacts === 'object' && merged.contacts.btn2Link) {
    if (!isSafeHttpOrRelativeUrl(merged.contacts.btn2Link)) {
      merged.contacts.btn2Link = 'https://instagram.com/nip.burger';
    }
  }

  for (const k of ['logoUrl', 'heroVideoUrl', 'heroVideoPoster', 'smallSpacesPhoto1', 'smallSpacesPhoto2']) {
    if (merged[k] && !isSafeHttpOrRelativeUrl(merged[k])) {
      merged[k] = '';
    }
  }

  if (merged.adventCalendar !== undefined) {
    merged.adventCalendar = normalizeAdventCalendarConfig(merged.adventCalendar);
  }

  const mode = await ensureDbReady();
  if (mode === 'postgres') {
    await getPool()!.query(
      `INSERT INTO site_config (config_key, config_value, updated_at)
       VALUES ('main_config', $1, NOW())
       ON CONFLICT (config_key) DO UPDATE SET config_value = EXCLUDED.config_value, updated_at = NOW()`,
      [JSON.stringify(merged)]
    );
  } else {
    getMemoryState().siteConfig = merged;
  }

  return { success: true, config: await getPublicSiteConfig(true) };
}

export async function getStores() {
  const mode = await ensureDbReady();
  if (mode === 'postgres') {
    const res = await getPool()!.query<{
      id: string;
      name: string;
      city: string;
      address: string;
      phone: string;
      price_label: string;
      price_tier: string;
      status: string;
      rating: number;
      reviews_count: number;
    }>('SELECT * FROM stores ORDER BY id ASC');
    return res.rows.map((s) => ({
      id: s.id,
      name: s.name,
      city: s.city,
      address: s.address,
      phone: s.phone,
      priceLabel: s.price_label,
      priceTier: s.price_tier,
      status: s.status,
      rating: Number(s.rating),
      reviewsCount: Number(s.reviews_count),
    }));
  }
  return [...getMemoryState().stores].sort((a, b) => a.id.localeCompare(b.id));
}

export async function updateStorePhones(
  phonesMap: Record<string, string>
): Promise<{ success: true; storePhones: Record<string, string> } | { error: string }> {
  if (!phonesMap || typeof phonesMap !== 'object' || Array.isArray(phonesMap)) {
    return { error: 'Formato non valido' };
  }

  const mode = await ensureDbReady();
  for (const [storeId, phoneVal] of Object.entries(phonesMap)) {
    const cleanId = normalizeStoreId(storeId);
    const cleanPhone = String(phoneVal || '').trim().slice(0, 40);
    if (!cleanId) continue;

    if (mode === 'postgres') {
      await getPool()!.query('UPDATE stores SET phone = $1 WHERE id = $2', [cleanPhone, cleanId]);
    } else {
      const store = getMemoryState().stores.find((s) => s.id === cleanId);
      if (store) store.phone = cleanPhone;
    }
  }

  return { success: true, storePhones: phonesMap };
}

export async function getMenu(storeId?: string | null) {
  const sid = storeId ? normalizeStoreId(storeId) : null;
  const mode = await ensureDbReady();

  if (mode === 'postgres') {
    const pool = getPool()!;
    const [prodRes, priceRes, invRes] = await Promise.all([
      pool.query<Record<string, any>>('SELECT * FROM products ORDER BY sort_order ASC, id ASC'),
      pool.query<{ store_id: string; product_id: string; price: number }>(
        'SELECT store_id, product_id, price FROM store_product_prices'
      ),
      sid
        ? pool.query<{ product_id: string; is_available: number }>(
            'SELECT product_id, is_available FROM store_inventory WHERE store_id = $1',
            [sid]
          )
        : Promise.resolve({ rows: [] as { product_id: string; is_available: number }[] }),
    ]);

    const storePricesMap: Record<string, Record<string, number>> = {};
    for (const row of priceRes.rows) {
      const val = Number(row.price);
      if (val > 0) {
        if (!storePricesMap[row.product_id]) storePricesMap[row.product_id] = {};
        storePricesMap[row.product_id][row.store_id] = val;
      }
    }

    const invMap: Record<string, boolean> = {};
    for (const row of invRes.rows) {
      invMap[row.product_id] = Number(row.is_available) === 1;
    }

    return prodRes.rows.map((p) => {
      const pid = p.id as string;
      const spMap = storePricesMap[pid] || {};
      const baseP = Number(p.base_price);
      const effectivePrice = sid && spMap[sid] ? spMap[sid] : baseP;
      const baseAvail = p.available == null ? true : Number(p.available) === 1;
      const isAvail = pid in invMap ? invMap[pid] : baseAvail;

      return {
        id: pid,
        name: p.name,
        tagline: p.tagline || '',
        category: p.category,
        description: p.description || '',
        basePrice: baseP,
        price: baseP,
        effectivePrice,
        storePrices: spMap,
        image: p.image || '',
        badge: p.badge || '',
        badgeColor: p.badge_color || '',
        calories: p.calories || '',
        available: baseAvail,
        isSpicy: Number(p.is_spicy) === 1,
        isPopular: Number(p.is_popular) === 1,
        isGta: Number(p.is_gta) === 1,
        pattyLock: p.patty_lock ?? null,
        isAvailable: isAvail,
        removableIngredients: parseJsonSafe(p.removable_ingredients_json, []),
        extraToppings: parseJsonSafe(p.extra_toppings_json, []),
        sizeOptions: parseJsonSafe(p.size_options_json, []),
        allergens: parseJsonSafe(p.allergens_json, null),
        haccpNote: p.haccp_note || '',
      };
    });
  }

  const mem = getMemoryState();
  const invMap = sid ? mem.storeInventory[sid] || {} : {};
  return mem.products.map((p) => {
    const pid = String(p.id);
    const spMap = mem.storePrices[pid] || {};
    const baseP = Number(p.price ?? p.basePrice ?? 0);
    const effectivePrice = sid && spMap[sid] ? spMap[sid] : baseP;
    const baseAvail = p.available !== false;
    const isAvail = pid in invMap ? invMap[pid] : baseAvail;
    return {
      ...p,
      basePrice: baseP,
      price: baseP,
      effectivePrice,
      storePrices: spMap,
      isAvailable: isAvail,
    };
  });
}

export async function setStoreAvailability(
  storeId: string,
  productId: string,
  isAvailable: boolean
) {
  const sid = normalizeStoreId(storeId);
  const pid = String(productId || '').trim();
  const val = Boolean(isAvailable);
  const mode = await ensureDbReady();

  if (mode === 'postgres') {
    await getPool()!.query(
      `INSERT INTO store_inventory (store_id, product_id, is_available, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (store_id, product_id)
       DO UPDATE SET is_available = EXCLUDED.is_available, updated_at = NOW()`,
      [sid, pid, val ? 1 : 0]
    );
  } else {
    const mem = getMemoryState();
    if (!mem.storeInventory[sid]) mem.storeInventory[sid] = {};
    mem.storeInventory[sid][pid] = val;
  }

  return { success: true, storeId: sid, productId: pid, isAvailable: val };
}

export async function saveProduct(
  productData: Record<string, any>,
  storePrices?: Record<string, unknown>
) {
  const pid = String(productData?.id || '').trim() || `nip-custom-${crypto.randomBytes(4).toString('hex')}`;
  const name = String(productData?.name || '').trim();
  const tagline = String(productData?.tagline || '').trim();
  const category = String(productData?.category || 'burgers').trim();
  const description = String(productData?.description || '').trim();
  const basePrice = Number(productData?.price ?? productData?.basePrice ?? 0);
  const image = String(productData?.image || '').trim();
  const isSpicy = productData?.isSpicy ? 1 : 0;
  const isPopular = productData?.isPopular ? 1 : 0;
  const badge = String(productData?.badge || '').trim();
  const badgeColor = String(productData?.badgeColor || '').trim();
  const calories = String(productData?.calories || '').trim();
  const available = 'available' in (productData || {}) ? (productData.available ? 1 : 0) : 1;
  const remJson = JSON.stringify(productData?.removableIngredients || []);
  const extJson = JSON.stringify(productData?.extraToppings || []);
  const sizJson = JSON.stringify(productData?.sizeOptions || []);
  const algJson = productData?.allergens == null ? null : JSON.stringify(productData.allergens);
  const haccpNote = String(productData?.haccpNote || '').trim();
  const isGta = productData?.isGta ? 1 : 0;
  const pattyLock = productData?.pattyLock ?? null;

  const effectivePrices: Record<string, unknown> =
    storePrices && typeof storePrices === 'object' && Object.keys(storePrices).length > 0
      ? storePrices
      : (productData?.storePrices as Record<string, unknown>) || {};

  const mode = await ensureDbReady();
  if (mode === 'postgres') {
    await withPgTransaction(async (client) => {
      const existing = await client.query<{ sort_order: number }>(
        'SELECT sort_order FROM products WHERE id = $1',
        [pid]
      );
      const sortOrder =
        productData?.sortOrder != null
          ? Number(productData.sortOrder)
          : existing.rows[0]?.sort_order ?? 0;

      await client.query(
        `INSERT INTO products (
          id, name, tagline, category, description, base_price, image, is_spicy, is_popular, sort_order,
          badge, badge_color, calories, available, removable_ingredients_json, extra_toppings_json,
          size_options_json, allergens_json, haccp_note, is_gta, patty_lock
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15, $16,
          $17, $18, $19, $20, $21
        )
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          tagline = EXCLUDED.tagline,
          category = EXCLUDED.category,
          description = EXCLUDED.description,
          base_price = EXCLUDED.base_price,
          image = EXCLUDED.image,
          is_spicy = EXCLUDED.is_spicy,
          is_popular = EXCLUDED.is_popular,
          sort_order = EXCLUDED.sort_order,
          badge = EXCLUDED.badge,
          badge_color = EXCLUDED.badge_color,
          calories = EXCLUDED.calories,
          available = EXCLUDED.available,
          removable_ingredients_json = EXCLUDED.removable_ingredients_json,
          extra_toppings_json = EXCLUDED.extra_toppings_json,
          size_options_json = EXCLUDED.size_options_json,
          allergens_json = EXCLUDED.allergens_json,
          haccp_note = EXCLUDED.haccp_note,
          is_gta = EXCLUDED.is_gta,
          patty_lock = EXCLUDED.patty_lock`,
        [
          pid, name, tagline, category, description, basePrice, image, isSpicy, isPopular, sortOrder,
          badge, badgeColor, calories, available, remJson, extJson, sizJson, algJson, haccpNote, isGta, pattyLock,
        ]
      );

      for (const [rawSid, pVal] of Object.entries(effectivePrices)) {
        const sid = normalizeStoreId(rawSid);
        const num = Number(pVal);
        if (pVal == null || String(pVal).trim() === '' || !Number.isFinite(num) || num <= 0) {
          await client.query(
            'DELETE FROM store_product_prices WHERE store_id = $1 AND product_id = $2',
            [sid, pid]
          );
        } else {
          await client.query(
            `INSERT INTO store_product_prices (store_id, product_id, price)
             VALUES ($1, $2, $3)
             ON CONFLICT (store_id, product_id) DO UPDATE SET price = EXCLUDED.price`,
            [sid, pid, num]
          );
        }
      }
    });
  } else {
    const mem = getMemoryState();
    const idx = mem.products.findIndex((p) => p.id === pid);
    const updatedObj = {
      ...productData,
      id: pid,
      name,
      tagline,
      category,
      description,
      price: basePrice,
      basePrice,
      image,
      available: available === 1,
      isSpicy: isSpicy === 1,
      isPopular: isPopular === 1,
      isGta: isGta === 1,
      badge,
      badgeColor,
      calories,
      haccpNote,
      pattyLock,
    };
    if (idx >= 0) mem.products[idx] = updatedObj;
    else mem.products.push(updatedObj);

    if (!mem.storePrices[pid]) mem.storePrices[pid] = {};
    for (const [rawSid, pVal] of Object.entries(effectivePrices)) {
      const sid = normalizeStoreId(rawSid);
      const num = Number(pVal);
      if (pVal == null || String(pVal).trim() === '' || !Number.isFinite(num) || num <= 0) {
        delete mem.storePrices[pid][sid];
      } else {
        mem.storePrices[pid][sid] = num;
      }
    }
  }

  return { success: true, productId: pid };
}

export async function deleteProduct(productId: string) {
  const pid = String(productId || '').trim();
  const mode = await ensureDbReady();
  if (mode === 'postgres') {
    await getPool()!.query('DELETE FROM products WHERE id = $1', [pid]);
  } else {
    const mem = getMemoryState();
    mem.products = mem.products.filter((p) => p.id !== pid);
  }
  return { success: true, productId: pid };
}

export async function resetMenu(productsList: Record<string, any>[]) {
  if (!Array.isArray(productsList) || productsList.length === 0) {
    return { error: 'Lista prodotti non valida' };
  }

  const mode = await ensureDbReady();
  if (mode === 'postgres') {
    await withPgTransaction(async (client) => {
      await client.query('DELETE FROM store_product_prices');
      await client.query('DELETE FROM store_inventory');
      await client.query('DELETE FROM products');
      for (let idx = 0; idx < productsList.length; idx++) {
        const p = productsList[idx];
        await client.query(
          `INSERT INTO products (
            id, name, tagline, category, description, base_price, image, is_spicy, is_popular, sort_order,
            badge, badge_color, calories, available, removable_ingredients_json, extra_toppings_json,
            size_options_json, allergens_json, haccp_note, is_gta, patty_lock
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
            $11, $12, $13, $14, $15, $16,
            $17, $18, $19, $20, $21
          )`,
          [
            p.id,
            String(p.name || ''),
            String(p.tagline || ''),
            String(p.category || ''),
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
    });
  } else {
    const mem = getMemoryState();
    mem.storePrices = {};
    mem.storeInventory = {};
    mem.products = productsList.map((p, idx) => ({ ...p, sortOrder: idx }));
  }

  return { success: true, count: productsList.length };
}

async function fetchInstagramGraphApi(token: string): Promise<
  | { success: true; posts: any[] }
  | { error: string }
> {
  const cleanToken = String(token || '').trim();
  if (!cleanToken) return { error: 'Token API Instagram mancante o vuoto' };

  try {
    const url = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,permalink,thumbnail_url,timestamp&limit=12&access_token=${encodeURIComponent(cleanToken)}`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'NipBurgerApp/2.0' },
      signal: AbortSignal.timeout(6000),
    });
    const parsed = (await res.json().catch(() => ({}))) as Record<string, any>;
    if (!res.ok) {
      return { error: `Errore Instagram Graph API: ${parsed?.error?.message || `HTTP ${res.status}`}` };
    }
    const items = Array.isArray(parsed.data) ? parsed.data : [];
    const posts = items.map((item: any) => ({
      id: item.id,
      image: item.media_type === 'VIDEO' ? item.thumbnail_url || item.media_url : item.media_url,
      caption: item.caption || 'Nip Burger - Smash in Town',
      permalink: item.permalink || 'https://www.instagram.com/nip.burger/',
      media_type: item.media_type,
      timestamp: item.timestamp,
    }));
    return { success: true, posts };
  } catch (err) {
    return {
      error: `Impossibile contattare i server Instagram: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

export async function getInstagramFeed(forceRefresh = false) {
  const config = await getRawSiteConfig();
  const igConf = config.instagram && typeof config.instagram === 'object' ? { ...config.instagram } : {};
  const token = String(igConf.accessToken || config.instagram_access_token || '').trim();
  const cachedPosts = Array.isArray(igConf.posts) ? igConf.posts : [];
  const lastSync = igConf.lastSync || null;

  if (token) {
    if (forceRefresh || cachedPosts.length === 0) {
      const apiRes = await fetchInstagramGraphApi(token);
      if ('success' in apiRes && apiRes.posts.length > 0) {
        const newPosts = apiRes.posts.slice(0, 6);
        igConf.posts = newPosts;
        igConf.lastSync = new Date().toISOString();
        config.instagram = igConf;
        await updateSiteConfig(config);
        return { success: true, live: true, refreshed: true, posts: newPosts, lastSync: igConf.lastSync };
      }
      const fallback = cachedPosts.length > 0 ? cachedPosts : DEFAULT_INSTAGRAM_POSTS;
      return {
        success: true,
        live: false,
        warning: 'error' in apiRes ? apiRes.error : undefined,
        posts: fallback,
        lastSync,
      };
    }
    return { success: true, live: true, refreshed: false, posts: cachedPosts.slice(0, 6), lastSync };
  }

  const posts = cachedPosts.length > 0 ? cachedPosts.slice(0, 6) : DEFAULT_INSTAGRAM_POSTS;
  return { success: true, live: false, message: 'Nessun token Graph API configurato', posts, lastSync };
}

export async function syncInstagramFeed(token?: string | null) {
  const config = await getRawSiteConfig();
  const igConf = config.instagram && typeof config.instagram === 'object' ? { ...config.instagram } : {};
  const targetToken = String(token || '').trim() || String(igConf.accessToken || config.instagram_access_token || '').trim();
  if (!targetToken) {
    return { error: 'Inserisci un Access Token valido di Instagram Graph API prima di sincronizzare' };
  }

  const apiRes = await fetchInstagramGraphApi(targetToken);
  if ('success' in apiRes && apiRes.posts.length > 0) {
    const newPosts = apiRes.posts.slice(0, 6);
    igConf.accessToken = targetToken;
    igConf.posts = newPosts;
    igConf.lastSync = new Date().toISOString();
    config.instagram = igConf;
    config.instagram_access_token = targetToken;
    await updateSiteConfig(config);
    return { success: true, live: true, count: newPosts.length, posts: newPosts, lastSync: igConf.lastSync };
  }
  return { error: ('error' in apiRes ? apiRes.error : null) || 'Nessun post trovato su questo account Instagram' };
}

export async function resolveInstagramPostUrl(postUrl: string) {
  const raw = String(postUrl || '').trim();
  const match = raw.match(
    /^https?:\/\/(?:www\.|m\.)?instagram\.com\/(?:[A-Za-z0-9_.-]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i
  );
  if (!match) {
    return {
      error:
        'Inserisci un link valido di un post o reel Instagram (es. https://www.instagram.com/p/... o /reel/...)',
    };
  }

  const kind = match[1].toLowerCase() === 'p' ? 'p' : 'reel';
  const shortcode = match[2];
  const canonicalPermalink = `https://www.instagram.com/${kind}/${shortcode}/`;

  const config = await getRawSiteConfig();
  const token = String(config.instagram?.accessToken || config.instagram_access_token || '').trim();
  if (token) {
    const graphRes = await fetchInstagramGraphApi(token);
    if ('success' in graphRes) {
      const matched = graphRes.posts.find((p) => String(p.permalink || '').includes(shortcode));
      if (matched?.image) {
        return {
          success: true,
          permalink: matched.permalink || canonicalPermalink,
          image: matched.image,
          media_type: matched.media_type || 'IMAGE',
          caption: matched.caption || '',
        };
      }
    }
  }

  return {
    error:
      "Instagram non espone più foto/video sui link pubblici senza accesso API Meta: configura l'Access Token Instagram in alto oppure carica foto/video e didascalia manualmente.",
  };
}

export async function createContactMessage(params: Record<string, any>) {
  const firstName = String(params?.firstName || '').trim();
  const lastName = String(params?.lastName || '').trim();
  const email = String(params?.email || '').trim();
  const message = String(params?.message || '').trim();

  if (!firstName) return { error: 'Inserisci il tuo nome' };
  if (!lastName) return { error: 'Inserisci il tuo cognome' };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: 'Inserisci un indirizzo email valido' };
  if (!message) return { error: 'Scrivi cosa vuoi chiedere' };

  const mode = await ensureDbReady();
  if (mode === 'postgres') {
    const res = await getPool()!.query<{
      id: number;
      first_name: string;
      last_name: string;
      email: string;
      message: string;
      status: string;
      created_at: Date;
    }>(
      `INSERT INTO contact_messages (first_name, last_name, email, message)
       VALUES ($1, $2, $3, $4)
       RETURNING id, first_name, last_name, email, message, status, created_at`,
      [firstName.slice(0, 100), lastName.slice(0, 100), email.slice(0, 150), message.slice(0, 2000)]
    );
    const row = res.rows[0];
    return {
      success: true,
      contact: {
        id: row.id,
        firstName: row.first_name,
        lastName: row.last_name,
        email: row.email,
        message: row.message,
        status: row.status,
        createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
      },
    };
  }

  const mem = getMemoryState();
  const contact = {
    id: mem.nextContactId++,
    firstName: firstName.slice(0, 100),
    lastName: lastName.slice(0, 100),
    email: email.slice(0, 150),
    message: message.slice(0, 2000),
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  mem.contactMessages.unshift(contact);
  return { success: true, contact };
}

export async function getContactMessages(limit = 50) {
  const cleanLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);
  const mode = await ensureDbReady();
  if (mode === 'postgres') {
    const res = await getPool()!.query<{
      id: number;
      first_name: string;
      last_name: string;
      email: string;
      message: string;
      status: string;
      created_at: Date;
    }>('SELECT * FROM contact_messages ORDER BY id DESC LIMIT $1', [cleanLimit]);
    return res.rows.map((r) => ({
      id: r.id,
      firstName: r.first_name,
      lastName: r.last_name,
      email: r.email,
      message: r.message,
      status: r.status,
      createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    }));
  }

  return getMemoryState().contactMessages.slice(0, cleanLimit);
}
