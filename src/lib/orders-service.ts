import crypto from 'crypto';
import { PoolClient } from 'pg';
import { AuthUser } from './auth';
import { ensureDbReady, getMemoryState, getPool, MemoryOrderRow, secureCompare, withPgTransaction } from './db';
import { sendOrderConfirmationEmail } from './email';
import { getRawSiteConfig } from './catalog';
import { AdventEvaluatedCartItem, resolveActiveAdventOffer } from './advent';
import { getStripeClient } from './stripe';
import {
  applyStoreMultiplier,
  BURGER_DIET_OPTIONS,
  BURGER_EXTRAS,
  DELIVERY_ZONES,
  getRomeNow,
  getStoreOpenStatus,
  MAX_ORDERS_PER_SLOT,
  MENU_DRINK_OPTIONS,
  MENU_FRIES_OPTIONS,
  normalizeSlotLabel,
  normalizeStoreId,
  STORE_MULTIPLIERS,
  validTodaySlot,
  validateEmailAddress,
  validatePhoneNumber,
} from './store-schedules';

function parseJsonSafe<T>(val: string | null | undefined, fallback: T): T {
  if (!val) return fallback;
  try {
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}

function maskCustomerName(name: string): string {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Cliente';
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1][0]}.`;
}

function formatPgOrderRow(r: Record<string, any>) {
  return {
    id: r.id,
    storeId: r.store_id,
    storeName: r.store_name,
    orderType: r.order_type,
    isScheduled: Number(r.is_scheduled) === 1,
    scheduledSlot: r.scheduled_slot ?? null,
    customerName: r.customer_name,
    customerEmail: r.customer_email ?? null,
    customerPhone: r.customer_phone,
    address: r.address ?? null,
    deliveryCap: r.delivery_cap ?? null,
    deliveryExtra: r.delivery_extra ?? null,
    paymentMethod: r.payment_method,
    paymentStatus: r.payment_status,
    paymentMethodLabel: r.payment_method_label,
    refundStatus: r.refund_status || 'NONE',
    refundAmount: Number(r.refund_amount || 0),
    refundReason: r.refund_reason ?? null,
    refundId: r.refund_id ?? null,
    refundedAt: r.refunded_at instanceof Date ? r.refunded_at.toISOString() : r.refunded_at ?? null,
    refundedBy: r.refunded_by ?? null,
    status: r.status,
    subtotal: Number(r.subtotal || 0),
    discount: Number(r.discount || 0),
    deliveryFee: Number(r.delivery_fee || 0),
    total: Number(r.total || 0),
    items: parseJsonSafe(r.items_json, []),
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
  };
}

async function querySlotBookingCountsPg(
  client: PoolClient,
  storeId: string,
  todayRomeDate: string
): Promise<Record<string, number>> {
  const res = await client.query<{ scheduled_slot: string; cnt: string }>(
    `SELECT scheduled_slot, COUNT(*)::text AS cnt
     FROM orders
     WHERE store_id = $1
       AND is_scheduled = 1
       AND COALESCE(status, '') != 'annullato'
       AND scheduled_slot IS NOT NULL
       AND TO_CHAR(created_at AT TIME ZONE 'Europe/Rome', 'YYYY-MM-DD') = $2
     GROUP BY scheduled_slot`,
    [storeId, todayRomeDate]
  );

  const counts: Record<string, number> = {};
  for (const row of res.rows) {
    const key = normalizeSlotLabel(row.scheduled_slot);
    if (key) {
      counts[key] = (counts[key] || 0) + Number(row.cnt || 0);
    }
  }
  return counts;
}

function querySlotBookingCountsMemory(storeId: string, todayRomeDate: string): Record<string, number> {
  const mem = getMemoryState();
  const counts: Record<string, number> = {};
  for (const o of mem.orders) {
    if (o.storeId !== storeId || !o.isScheduled || o.status === 'annullato' || !o.scheduledSlot) {
      continue;
    }
    const orderDate = getRomeNow(new Date(o.createdAt)).dateStr;
    if (orderDate !== todayRomeDate) continue;
    const key = normalizeSlotLabel(o.scheduledSlot);
    if (key) counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

export async function getSlotAvailability(storeId: string) {
  const sid = normalizeStoreId(storeId);
  const rome = getRomeNow();
  const mode = await ensureDbReady();

  let counts: Record<string, number>;
  if (mode === 'postgres') {
    const client = await getPool()!.connect();
    try {
      counts = await querySlotBookingCountsPg(client, sid, rome.dateStr);
    } finally {
      client.release();
    }
  } else {
    counts = querySlotBookingCountsMemory(sid, rome.dateStr);
  }

  const slots: Record<string, { count: number; remaining: number; full: boolean }> = {};
  for (const [label, cnt] of Object.entries(counts)) {
    slots[label] = {
      count: cnt,
      remaining: Math.max(MAX_ORDERS_PER_SLOT - cnt, 0),
      full: cnt >= MAX_ORDERS_PER_SLOT,
    };
  }

  return {
    success: true,
    storeId: sid,
    date: rome.dateStr,
    maxPerSlot: MAX_ORDERS_PER_SLOT,
    slots,
  };
}

async function verifyAndPriceCartItems(
  sid: string,
  rawItems: any[],
  mode: 'postgres' | 'memory'
): Promise<
  | {
      error: string;
    }
  | {
      verifiedItems: any[];
      adventItems: AdventEvaluatedCartItem[];
      subtotal: number;
    }
> {
  const mult = STORE_MULTIPLIERS[sid] ?? 1.0;
  const unavail: string[] = [];
  const verifiedItems: any[] = [];
  const adventItems: AdventEvaluatedCartItem[] = [];
  let subtotal = 0;

  let productLookupById: Record<string, any> = {};
  let productLookupByName: Record<string, any> = {};
  let storePriceOverrides: Record<string, number> = {};
  let storeAvailability: Record<string, boolean> = {};

  if (mode === 'postgres') {
    const pool = getPool()!;
    const [prodRes, priceRes, invRes] = await Promise.all([
      pool.query<Record<string, any>>('SELECT * FROM products'),
      pool.query<{ product_id: string; price: number }>(
        'SELECT product_id, price FROM store_product_prices WHERE store_id = $1',
        [sid]
      ),
      pool.query<{ product_id: string; is_available: number }>(
        'SELECT product_id, is_available FROM store_inventory WHERE store_id = $1',
        [sid]
      ),
    ]);
    for (const r of prodRes.rows) {
      productLookupById[r.id] = r;
      productLookupByName[String(r.name || '')] = r;
    }
    for (const r of priceRes.rows) {
      storePriceOverrides[r.product_id] = Number(r.price);
    }
    for (const r of invRes.rows) {
      storeAvailability[r.product_id] = Number(r.is_available) === 1;
    }
  } else {
    const mem = getMemoryState();
    for (const p of mem.products) {
      productLookupById[p.id] = p;
      productLookupByName[String(p.name || '')] = p;
      const sp = mem.storePrices[p.id]?.[sid];
      if (sp) storePriceOverrides[p.id] = Number(sp);
    }
    storeAvailability = { ...(mem.storeInventory[sid] || {}) };
  }

  for (const item of rawItems) {
    const pid = String(item?.id || item?.productId || '').trim();
    const pRow = (pid ? productLookupById[pid] : null) || productLookupByName[String(item?.name || '')];
    if (!pRow) {
      return { error: `Prodotto non trovato nel catalogo: ${String(item?.name || pid).slice(0, 60)}` };
    }

    const resolvedPid = String(pRow.id);
    const pName = String(pRow.name);
    if (resolvedPid in storeAvailability && !storeAvailability[resolvedPid]) {
      unavail.push(pName);
    }

    const qty = Math.min(Math.max(Number.parseInt(String(item?.quantity || 1), 10) || 1, 1), 20);
    const extras: string[] = Array.isArray(item?.extras) ? item.extras.slice(0, 12).map(String) : [];
    const baseRawPrice = Number(pRow.base_price ?? pRow.price ?? pRow.basePrice ?? 0);
    const baseP =
      resolvedPid in storePriceOverrides
        ? storePriceOverrides[resolvedPid]
        : applyStoreMultiplier(baseRawPrice, mult);

    const category = String(pRow.category || '');
    const isCombo = category === 'combo';
    const hasBurgerOpts = isCombo || category === 'burgers';

    const friesLabel = isCombo ? String(item?.friesOption || '') : '';
    const friesP =
      isCombo && friesLabel && friesLabel in MENU_FRIES_OPTIONS
        ? applyStoreMultiplier(MENU_FRIES_OPTIONS[friesLabel], mult)
        : 0;

    const drinkLabel = isCombo ? String(item?.drinkOption || '') : '';
    const drinkP =
      isCombo && drinkLabel && drinkLabel in MENU_DRINK_OPTIONS
        ? applyStoreMultiplier(MENU_DRINK_OPTIONS[drinkLabel], mult)
        : 0;

    const sizeOpts: Array<{ label: string; priceDelta?: number }> = Array.isArray(pRow.sizeOptions)
      ? pRow.sizeOptions
      : parseJsonSafe(pRow.size_options_json, []);
    const matchedSize = sizeOpts.find((s) => s.label === item?.size);
    const sizeP = matchedSize ? applyStoreMultiplier(Number(matchedSize.priceDelta || 0), mult) : 0;

    const dietLabel = hasBurgerOpts ? String(item?.dietOption || '') : '';
    const dietP =
      hasBurgerOpts && dietLabel && dietLabel in BURGER_DIET_OPTIONS
        ? applyStoreMultiplier(BURGER_DIET_OPTIONS[dietLabel], mult)
        : 0;

    const dbExtras: Array<{ name: string; price?: number }> = Array.isArray(pRow.extraToppings)
      ? pRow.extraToppings
      : parseJsonSafe(pRow.extra_toppings_json, []);

    let extrasCost = 0;
    for (const extraName of extras) {
      const found = dbExtras.find((ex) => ex.name === extraName);
      if (found) {
        extrasCost += applyStoreMultiplier(Number(found.price || 0), mult);
      } else if (hasBurgerOpts && extraName in BURGER_EXTRAS) {
        extrasCost += applyStoreMultiplier(BURGER_EXTRAS[extraName], mult);
      }
    }

    const unitPrice = Math.round((baseP + friesP + drinkP + sizeP + dietP + extrasCost) * 100) / 100;
    const lineTotal = Math.round(unitPrice * qty * 100) / 100;
    subtotal = Math.round((subtotal + lineTotal) * 100) / 100;

    verifiedItems.push({
      id: resolvedPid,
      name: pName,
      price: unitPrice,
      quantity: qty,
      friesOption: isCombo ? item?.friesOption || 'Classiche' : null,
      drinkOption: isCombo
        ? item?.drinkOption && String(item.drinkOption) in MENU_DRINK_OPTIONS
          ? item.drinkOption
          : 'Coca Cola'
        : null,
      size: item?.size ?? null,
      dietOption: hasBurgerOpts ? item?.dietOption || 'Classico' : null,
      extras,
      removed: Array.isArray(item?.removed) ? item.removed.slice(0, 10).map(String) : [],
      notes: String(item?.notes || '').slice(0, 150),
    });

    adventItems.push({
      id: resolvedPid,
      name: pName,
      category,
      basePrice: baseP,
      unitPrice,
      quantity: qty,
    });
  }

  if (unavail.length > 0) {
    return { error: `I seguenti prodotti sono esauriti presso questa sede: ${unavail.join(', ')}` };
  }

  return { verifiedItems, adventItems, subtotal };
}

export async function validateAdventPromoServer(params: Record<string, any>) {
  const sid = normalizeStoreId(params?.storeId) || 'catania';
  const orderType: 'asporto' | 'domicilio' = params?.orderType === 'domicilio' ? 'domicilio' : 'asporto';
  const scheduledSlot = params?.scheduledSlot ? String(params.scheduledSlot).trim() : null;
  const promoCode = String(params?.promoCode || '').trim().toUpperCase();
  const rawItems = Array.isArray(params?.items) ? params.items : [];

  const mode = await ensureDbReady();
  let subtotal = 0;
  let adventItems: AdventEvaluatedCartItem[] = [];
  if (rawItems.length > 0) {
    const priced = await verifyAndPriceCartItems(sid, rawItems, mode);
    if ('error' in priced) {
      return { valid: false, error: priced.error, subtotal: 0, discount: 0, freeDelivery: false, deliveryFee: 0, total: 0 };
    }
    subtotal = priced.subtotal;
    adventItems = priced.adventItems;
  }

  const now = new Date();
  const rawCfg = await getRawSiteConfig();
  const promoRes = resolveActiveAdventOffer(
    rawCfg.adventCalendar,
    promoCode,
    adventItems,
    subtotal,
    orderType,
    scheduledSlot,
    now
  );

  const deliveryFee =
    promoRes.applied && promoRes.freeDelivery
      ? 0.0
      : orderType === 'domicilio'
        ? subtotal >= 25.0
          ? 0.0
          : 2.5
        : 0.0;

  if (!promoRes.applied) {
    return {
      valid: false,
      error: promoRes.error,
      subtotal,
      discount: 0,
      freeDelivery: false,
      deliveryFee,
      total: Math.max(0, Math.round((subtotal + deliveryFee) * 100) / 100),
    };
  }

  const total = Math.max(0, Math.round((subtotal - promoRes.discount + deliveryFee) * 100) / 100);
  return {
    valid: true,
    offer: promoRes.offer,
    subtotal,
    discount: promoRes.discount,
    freeDelivery: promoRes.freeDelivery,
    deliveryFee,
    total,
  };
}

export async function createOrder(params: Record<string, any>, originBaseUrl?: string) {
  const sid = normalizeStoreId(params?.storeId);
  if (!sid) return { error: 'Sede non valida' };

  const mode = await ensureDbReady();
  let storeName = '';

  if (mode === 'postgres') {
    const res = await getPool()!.query<{ id: string; name: string }>(
      'SELECT id, name FROM stores WHERE id = $1',
      [sid]
    );
    if (!res.rows[0]) return { error: 'Sede non valida' };
    storeName = res.rows[0].name;
  } else {
    const st = getMemoryState().stores.find((s) => s.id === sid);
    if (!st) return { error: 'Sede non valida' };
    storeName = st.name;
  }

  const orderType: 'asporto' | 'domicilio' = params.orderType === 'domicilio' ? 'domicilio' : 'asporto';
  const requestedSlot = String(params.scheduledSlot || '').trim().replace(/–/g, '-');
  const isScheduled = requestedSlot.length > 0;
  const now = new Date();

  const openCheck = getStoreOpenStatus(sid, orderType, now);
  if (isScheduled) {
    if (openCheck.isWip) return { error: openCheck.errorMessage };
    if (!validTodaySlot(sid, orderType, String(params.scheduledSlot), now)) {
      return { error: 'Fascia oraria non valida, già passata o non disponibile per oggi.' };
    }
  } else if (!openCheck.isOpen) {
    return { error: openCheck.errorMessage || 'Sede attualmente chiusa.' };
  }

  const custName = String(params.customerName || '').replace(/[<>]/g, '').trim().slice(0, 80);
  const emailCheck = await validateEmailAddress(params.customerEmail);
  const phoneCheck = validatePhoneNumber(params.customerPhone);
  if (!custName) return { error: 'Nome cliente obbligatorio' };
  if (!emailCheck.valid) return { error: emailCheck.error };
  const custEmail = emailCheck.normalized;
  if (!phoneCheck.valid) return { error: phoneCheck.error };
  const custPhone = phoneCheck.normalized;

  const address = orderType === 'domicilio' ? String(params.address || '').replace(/[<>]/g, '').trim().slice(0, 180) : null;
  const cap = orderType === 'domicilio' ? String(params.deliveryCap || '').replace(/[^\d]/g, '').trim().slice(0, 5) : null;
  const extra = orderType === 'domicilio' ? String(params.deliveryExtra || '').replace(/[<>]/g, '').trim().slice(0, 80) : null;

  if (orderType === 'domicilio') {
    if (!address) return { error: 'Indirizzo di consegna obbligatorio' };
    if (!cap) return { error: 'CAP di consegna obbligatorio a 5 cifre' };
    const zone = DELIVERY_ZONES[sid];
    if (zone && !zone.validCaps.includes(cap)) {
      return {
        error: `L'indirizzo indicato (CAP ${cap}) è fuori dal raggio di consegna di ${zone.maxKm} km per la sede di ${storeName}. Scegli 'Ritiro in Sede' o verifica l'indirizzo.`,
      };
    }
  }

  const stripe = getStripeClient();
  const allowedMethods = ['cash', 'pos_delivery', 'card', 'apple_pay', 'paypal', 'stripe'];
  let paymentMethod = String(params.paymentMethod || '').trim();
  if (!allowedMethods.includes(paymentMethod)) paymentMethod = 'cash';
  if (paymentMethod === 'stripe' && !stripe) {
    return { error: 'Gateway Stripe non attivo. Seleziona Carta di Credito, Apple Pay / Google Pay o PayPal.' };
  }
  if (orderType === 'asporto' && paymentMethod === 'pos_delivery') {
    paymentMethod = 'cash';
  }

  const onlineMethods = ['card', 'apple_pay', 'paypal', 'stripe'];
  if (isScheduled && !onlineMethods.includes(paymentMethod)) {
    return {
      error:
        'Per prenotare una fascia oraria oggi è obbligatorio pagare subito online (Carta, Apple Pay / Google Pay o PayPal). Contanti e pagamento alla consegna non sono consentiti per evitare overbooking.',
    };
  }

  const useStripeCheckout = Boolean(stripe) && onlineMethods.includes(paymentMethod);

  const paymentStatusMap: Record<string, string> = {
    cash: orderType === 'asporto' ? 'ALLA_CASSA' : 'CONTANTI_ALLA_CONSEGNA',
    pos_delivery: 'POS_ALLA_CONSEGNA',
    card: 'PAID',
    apple_pay: 'PAID',
    paypal: 'PAID',
    stripe: 'PENDING_STRIPE_VERIFICATION',
  };
  const paymentLabelMap: Record<string, string> = {
    cash: orderType === 'asporto' ? 'Alla Cassa (al Ritiro)' : 'Contanti alla Consegna',
    pos_delivery: 'POS Portatile al Rider',
    card: 'Carta Online (Pagata ✓)',
    apple_pay: 'Apple Pay / Google Pay (Pagato ✓)',
    paypal: 'PayPal (Pagato ✓)',
    stripe: 'Pagamento Online (Stripe • In attesa verifica)',
  };

  const paymentStatus = useStripeCheckout
    ? 'PENDING_STRIPE_VERIFICATION'
    : paymentStatusMap[paymentMethod] || 'PENDING';
  const paymentLabel = useStripeCheckout
    ? 'Pagamento Online (Stripe • In attesa verifica)'
    : paymentLabelMap[paymentMethod] || 'Da definire';

  const rawItems = Array.isArray(params.items) ? params.items : [];
  if (rawItems.length === 0) return { error: 'Carrello vuoto' };

  const pricedCart = await verifyAndPriceCartItems(sid, rawItems, mode);
  if ('error' in pricedCart) {
    return { error: pricedCart.error };
  }
  const { verifiedItems, adventItems, subtotal } = pricedCart;

  const normalizedSlot = isScheduled ? normalizeSlotLabel(params.scheduledSlot) : null;
  const promoCode = String(params.promoCode || '').trim().toUpperCase();
  let discount = 0;
  let freeDeliveryFromPromo = false;
  if (promoCode) {
    const rawCfg = await getRawSiteConfig();
    const promoRes = resolveActiveAdventOffer(
      rawCfg.adventCalendar,
      promoCode,
      adventItems,
      subtotal,
      orderType,
      normalizedSlot,
      now
    );
    if (!promoRes.applied) {
      return { error: promoRes.error };
    }
    discount = promoRes.discount;
    freeDeliveryFromPromo = promoRes.freeDelivery;
  }

  const deliveryFee = freeDeliveryFromPromo
    ? 0.0
    : orderType === 'domicilio'
      ? (subtotal >= 25.0 ? 0.0 : 2.5)
      : 0.0;
  const total = Math.max(0, Math.round((subtotal - discount + deliveryFee) * 100) / 100);
  const orderId = `NIP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const trackingToken = crypto.randomBytes(16).toString('hex');
  const romeToday = getRomeNow(now).dateStr;
  const createdAtIso = now.toISOString();

  if (mode === 'postgres') {
    const slotError = await withPgTransaction(async (client) => {
      if (isScheduled && normalizedSlot) {
        await client.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [`slot:${sid}:${romeToday}`]);
        const counts = await querySlotBookingCountsPg(client, sid, romeToday);
        if ((counts[normalizedSlot] || 0) >= MAX_ORDERS_PER_SLOT) {
          return `La fascia oraria ${normalizedSlot} è al completo (massimo ${MAX_ORDERS_PER_SLOT} ordini raggiunti per oggi). Scegli un altro orario.`;
        }
      }

      await client.query(
        `INSERT INTO orders (
          id, store_id, store_name, order_type, customer_name, customer_email, customer_phone,
          address, delivery_cap, delivery_extra, payment_method, payment_status,
          payment_method_label, status, subtotal, discount, delivery_fee, total,
          items_json, tracking_token, is_scheduled, scheduled_slot, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10, $11, $12,
          $13, $14, $15, $16, $17, $18,
          $19, $20, $21, $22, $23, $23
        )`,
        [
          orderId,
          sid,
          storeName,
          orderType,
          custName,
          custEmail,
          custPhone,
          address,
          cap,
          extra,
          paymentMethod,
          paymentStatus,
          paymentLabel,
          'ricevuto',
          subtotal,
          discount,
          deliveryFee,
          total,
          JSON.stringify(verifiedItems),
          trackingToken,
          isScheduled ? 1 : 0,
          normalizedSlot,
          createdAtIso,
        ]
      );
      return null;
    });

    if (slotError) {
      return { error: slotError };
    }
  } else {
    if (isScheduled && normalizedSlot) {
      const counts = querySlotBookingCountsMemory(sid, romeToday);
      if ((counts[normalizedSlot] || 0) >= MAX_ORDERS_PER_SLOT) {
        return {
          error: `La fascia oraria ${normalizedSlot} è al completo (massimo ${MAX_ORDERS_PER_SLOT} ordini raggiunti per oggi). Scegli un altro orario.`,
        };
      }
    }

    const memRow: MemoryOrderRow = {
      id: orderId,
      storeId: sid,
      storeName,
      orderType,
      isScheduled,
      scheduledSlot: normalizedSlot,
      customerName: custName,
      customerEmail: custEmail,
      customerPhone: custPhone,
      confirmationEmailSent: false,
      address,
      deliveryCap: cap,
      deliveryExtra: extra,
      paymentMethod,
      paymentStatus,
      paymentMethodLabel: paymentLabel,
      stripePaymentIntentId: null,
      refundStatus: 'NONE',
      refundAmount: 0,
      refundReason: null,
      refundId: null,
      refundedAt: null,
      refundedBy: null,
      status: 'ricevuto',
      subtotal,
      discount,
      deliveryFee,
      total,
      items: verifiedItems,
      trackingToken,
      createdAt: createdAtIso,
      updatedAt: createdAtIso,
    };
    getMemoryState().orders.unshift(memRow);
  }

  let checkoutUrl: string | undefined;
  if (useStripeCheckout && stripe) {
    try {
      const appUrl = (
        originBaseUrl ||
        process.env.APP_URL ||
        process.env.NEXT_PUBLIC_APP_URL ||
        'http://localhost:3000'
      ).replace(/\/+$/, '');
      const amountCents = Math.round(total * 100);
      if (amountCents < 50) throw new Error('Importo non valido per Stripe');

      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        customer_email: custEmail,
        client_reference_id: orderId,
        metadata: { order_id: orderId },
        line_items: [
          {
            price_data: {
              currency: 'eur',
              product_data: {
                name: `Ordine Nip Burger ${orderId} (${storeName})`,
              },
              unit_amount: amountCents,
            },
            quantity: 1,
          },
        ],
        success_url: `${appUrl}/?paid_order=${encodeURIComponent(orderId)}&token=${encodeURIComponent(trackingToken)}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appUrl}/?canceled_order=${encodeURIComponent(orderId)}&token=${encodeURIComponent(trackingToken)}`,
      });
      if (!session.url) throw new Error('URL sessione Stripe mancante');
      checkoutUrl = session.url;
    } catch (err) {
      if (mode === 'postgres') {
        await getPool()!.query('DELETE FROM orders WHERE id = $1', [orderId]);
      } else {
        const mem = getMemoryState();
        mem.orders = mem.orders.filter((o) => o.id !== orderId);
      }
      return {
        error: `Errore avvio pagamento Stripe: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  const createdOrder = {
    id: orderId,
    trackingToken,
    storeId: sid,
    storeName,
    orderType,
    isScheduled,
    scheduledSlot: normalizedSlot,
    customerName: custName,
    customerEmail: custEmail,
    customerPhone: custPhone,
    address,
    deliveryCap: cap,
    deliveryExtra: extra,
    paymentMethod,
    paymentStatus,
    paymentMethodLabel: paymentLabel,
    status: 'ricevuto',
    subtotal,
    discount,
    deliveryFee,
    total,
    items: verifiedItems,
    createdAt: createdAtIso,
  };

  if (!useStripeCheckout) {
    await dispatchOrderEmailOnce(orderId, mode, originBaseUrl);
  }

  return {
    success: true,
    order: createdOrder,
    ...(checkoutUrl ? { checkoutUrl } : {}),
  };
}

async function dispatchOrderEmailOnce(
  orderId: string,
  mode: 'postgres' | 'memory',
  originBaseUrl?: string
): Promise<void> {
  if (mode === 'postgres') {
    const pool = getPool()!;
    const claimed = await pool.query<Record<string, any>>(
      `UPDATE orders
       SET confirmation_email_sent = 1
       WHERE id = $1 AND COALESCE(confirmation_email_sent, 0) = 0
       RETURNING *`,
      [orderId]
    );
    const r = claimed.rows[0];
    if (!r || !r.customer_email) return;

    await sendOrderConfirmationEmail(
      {
        orderId: r.id,
        trackingToken: String(r.tracking_token || ''),
        storeName: r.store_name,
        orderType: r.order_type === 'domicilio' ? 'domicilio' : 'asporto',
        isScheduled: Number(r.is_scheduled) === 1,
        scheduledSlot: r.scheduled_slot ?? null,
        customerName: r.customer_name,
        customerEmail: r.customer_email,
        customerPhone: r.customer_phone,
        address: r.address ?? null,
        deliveryCap: r.delivery_cap ?? null,
        deliveryExtra: r.delivery_extra ?? null,
        paymentMethodLabel: r.payment_method_label,
        subtotal: Number(r.subtotal || 0),
        deliveryFee: Number(r.delivery_fee || 0),
        total: Number(r.total || 0),
        items: parseJsonSafe(r.items_json, []),
      },
      originBaseUrl
    );
    return;
  }

  const o = getMemoryState().orders.find((x) => x.id === orderId);
  if (!o || o.confirmationEmailSent || !o.customerEmail) return;
  o.confirmationEmailSent = true;
  await sendOrderConfirmationEmail(
    {
      orderId: o.id,
      trackingToken: o.trackingToken,
      storeName: o.storeName,
      orderType: o.orderType,
      isScheduled: o.isScheduled,
      scheduledSlot: o.scheduledSlot,
      customerName: o.customerName,
      customerEmail: o.customerEmail,
      customerPhone: o.customerPhone,
      address: o.address,
      deliveryCap: o.deliveryCap,
      deliveryExtra: o.deliveryExtra,
      paymentMethodLabel: o.paymentMethodLabel,
      subtotal: o.subtotal,
      deliveryFee: o.deliveryFee,
      total: o.total,
      items: o.items as any[],
    },
    originBaseUrl
  );
}

async function markStripeOrderPaid(
  orderId: string,
  expectedAmountTotal: number,
  paymentIntentId: string | null,
  mode: 'postgres' | 'memory'
): Promise<boolean> {
  if (mode === 'postgres') {
    const res = await getPool()!.query<{ id: string; total: number }>(
      'SELECT id, total FROM orders WHERE id = $1',
      [orderId]
    );
    const row = res.rows[0];
    if (row && Math.round(Number(row.total) * 100) === expectedAmountTotal) {
      await getPool()!.query(
        `UPDATE orders
         SET payment_status = 'PAID',
             payment_method_label = 'Pagamento Online (Stripe • Verificato ✓)',
             stripe_payment_intent_id = COALESCE($1, stripe_payment_intent_id),
             updated_at = NOW()
         WHERE id = $2`,
        [paymentIntentId, orderId]
      );
      await dispatchOrderEmailOnce(orderId, 'postgres');
      return true;
    }
    return false;
  }

  const o = getMemoryState().orders.find((x) => x.id === orderId);
  if (o && Math.round(o.total * 100) === expectedAmountTotal) {
    o.paymentStatus = 'PAID';
    o.paymentMethodLabel = 'Pagamento Online (Stripe • Verificato ✓)';
    if (paymentIntentId) o.stripePaymentIntentId = paymentIntentId;
    o.updatedAt = new Date().toISOString();
    await dispatchOrderEmailOnce(orderId, 'memory');
    return true;
  }
  return false;
}

export async function getOrders(
  storeId?: string | null,
  limit = 50,
  callerUser?: AuthUser | null
) {
  let effectiveStore = storeId ? normalizeStoreId(storeId) : null;
  if (callerUser && callerUser.role !== 'superadmin' && callerUser.storeId) {
    effectiveStore = normalizeStoreId(callerUser.storeId);
  }
  const cleanLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);
  const mode = await ensureDbReady();

  if (mode === 'postgres') {
    const pool = getPool()!;
    if (effectiveStore && effectiveStore !== 'all') {
      const res = await pool.query(
        `SELECT * FROM orders
         WHERE store_id = $1 AND payment_status != 'PENDING_STRIPE_VERIFICATION'
         ORDER BY created_at DESC LIMIT $2`,
        [effectiveStore, cleanLimit]
      );
      return res.rows.map(formatPgOrderRow);
    }
    const res = await pool.query(
      `SELECT * FROM orders
       WHERE payment_status != 'PENDING_STRIPE_VERIFICATION'
       ORDER BY created_at DESC LIMIT $1`,
      [cleanLimit]
    );
    return res.rows.map(formatPgOrderRow);
  }

  let list = getMemoryState().orders.filter(
    (o) => o.paymentStatus !== 'PENDING_STRIPE_VERIFICATION'
  );
  if (effectiveStore && effectiveStore !== 'all') {
    list = list.filter((o) => o.storeId === effectiveStore);
  }
  return list.slice(0, cleanLimit).map((o) => ({
    ...o,
    trackingToken: undefined,
  }));
}

export async function getOrderById(
  orderId: string,
  callerUser?: AuthUser | null,
  trackingToken?: string | null,
  stripeSessionId?: string | null
) {
  const cleanId = String(orderId || '').trim();
  const mode = await ensureDbReady();

  let row: Record<string, any> | null = null;
  if (mode === 'postgres') {
    const res = await getPool()!.query('SELECT * FROM orders WHERE id = $1', [cleanId]);
    row = res.rows[0] || null;
  } else {
    row = getMemoryState().orders.find((o) => o.id === cleanId) || null;
  }

  if (!row) return { notFound: true as const };
  let activeRow: Record<string, any> = row;

  const storedTrackingToken = String(
    mode === 'postgres' ? activeRow.tracking_token || '' : activeRow.trackingToken || ''
  );

  // Tracking token check takes precedence (public customer receipt polling)
  if (trackingToken && secureCompare(String(trackingToken), storedTrackingToken)) {
    const currentPaymentStatus = mode === 'postgres' ? activeRow.payment_status : activeRow.paymentStatus;
    const cleanSessionId = String(stripeSessionId || '').trim();
    if (cleanSessionId && currentPaymentStatus === 'PENDING_STRIPE_VERIFICATION') {
      const stripe = getStripeClient();
      if (stripe) {
        try {
          const sess = await stripe.checkout.sessions.retrieve(cleanSessionId);
          const sessOrderId = String(sess.metadata?.order_id || sess.client_reference_id || '').trim();
          if (sess.payment_status === 'paid' && sessOrderId === cleanId) {
            const piId =
              typeof sess.payment_intent === 'string'
                ? sess.payment_intent
                : sess.payment_intent?.id ?? null;
            const updated = await markStripeOrderPaid(cleanId, Number(sess.amount_total || 0), piId, mode);
            if (updated) {
              if (mode === 'postgres') {
                const refreshed = await getPool()!.query('SELECT * FROM orders WHERE id = $1', [cleanId]);
                if (refreshed.rows[0]) activeRow = refreshed.rows[0];
              } else {
                const refreshedMem = getMemoryState().orders.find((o) => o.id === cleanId);
                if (refreshedMem) activeRow = refreshedMem;
              }
            }
          }
        } catch {
          // Ignore invalid/transient session retrieval error and wait for webhook
        }
      }
    }

    const formatted = mode === 'postgres' ? formatPgOrderRow(activeRow) : activeRow;
    return {
      success: true as const,
      order: {
        id: formatted.id,
        storeId: formatted.storeId,
        storeName: formatted.storeName,
        orderType: formatted.orderType,
        isScheduled: formatted.isScheduled,
        scheduledSlot: formatted.scheduledSlot,
        customerName: maskCustomerName(formatted.customerName),
        paymentMethod: formatted.paymentMethod,
        paymentStatus: formatted.paymentStatus,
        paymentMethodLabel: formatted.paymentMethodLabel,
        refundStatus: formatted.refundStatus || 'NONE',
        refundAmount: Number(formatted.refundAmount || 0),
        refundReason: formatted.refundReason ?? null,
        refundId: formatted.refundId ?? null,
        refundedAt: formatted.refundedAt ?? null,
        refundedBy: formatted.refundedBy ?? null,
        status: formatted.status,
        subtotal: formatted.subtotal,
        discount: formatted.discount,
        deliveryFee: formatted.deliveryFee,
        total: formatted.total,
        items: formatted.items,
        createdAt: formatted.createdAt,
      },
    };
  }

  if (callerUser) {
    const rowStore = mode === 'postgres' ? row.store_id : row.storeId;
    const userStore = normalizeStoreId(callerUser.storeId);
    if (callerUser.role !== 'superadmin' && userStore && rowStore !== userStore) {
      return { forbidden: true as const, error: 'Accesso negato per questa sede' };
    }
    const formatted = mode === 'postgres' ? formatPgOrderRow(row) : { ...row, trackingToken: undefined };
    return { success: true as const, order: formatted };
  }

  return { unauthorized: true as const, error: 'Token di tracciamento o autorizzazione richiesta' };
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: string,
  callerUser?: AuthUser | null
) {
  const cleanId = String(orderId || '').trim();
  const statusClean = String(newStatus || '').trim().toLowerCase().replace(/[-\s]/g, '_');
  const validStatuses = ['ricevuto', 'in_preparazione', 'pronto', 'completato', 'annullato'];
  if (!validStatuses.includes(statusClean)) {
    return { error: `Stato non valido: ${newStatus}` };
  }

  const mode = await ensureDbReady();
  let storeId = '';
  let payStatus = '';
  let refStatus = '';

  if (mode === 'postgres') {
    const res = await getPool()!.query<{
      store_id: string;
      payment_status: string;
      refund_status: string;
    }>('SELECT store_id, payment_status, refund_status FROM orders WHERE id = $1', [cleanId]);
    const row = res.rows[0];
    if (!row) return { notFound: true as const, error: `Ordine non trovato: ${cleanId}` };
    storeId = row.store_id;
    payStatus = row.payment_status;
    refStatus = row.refund_status;
  } else {
    const o = getMemoryState().orders.find((x) => x.id === cleanId);
    if (!o) return { notFound: true as const, error: `Ordine non trovato: ${cleanId}` };
    storeId = o.storeId;
    payStatus = o.paymentStatus;
    refStatus = o.refundStatus;
  }

  if (callerUser) {
    const userStore = normalizeStoreId(callerUser.storeId);
    if (callerUser.role !== 'superadmin' && userStore && storeId !== userStore) {
      return { forbidden: true as const, error: 'Non autorizzato per questa sede' };
    }
  }

  if (statusClean === 'annullato' && payStatus === 'PAID' && refStatus !== 'REFUNDED') {
    return refundOrder(cleanId, null, 'Ordine annullato', callerUser, null);
  }

  if (mode === 'postgres') {
    await getPool()!.query('UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2', [
      statusClean,
      cleanId,
    ]);
  } else {
    const o = getMemoryState().orders.find((x) => x.id === cleanId);
    if (o) {
      o.status = statusClean;
      o.updatedAt = new Date().toISOString();
    }
  }

  return { success: true as const, orderId: cleanId, storeId, status: statusClean };
}

export async function refundOrder(
  orderId: string,
  amountEur?: number | string | null,
  reason?: string | null,
  callerUser?: AuthUser | null,
  trackingToken?: string | null
) {
  const cleanId = String(orderId || '').trim();
  const mode = await ensureDbReady();

  let orderData: {
    id: string;
    storeId: string;
    status: string;
    total: number;
    refundAmount: number;
    refundStatus: string;
    paymentStatus: string;
    trackingToken: string;
    stripePaymentIntentId: string | null;
  } | null = null;

  if (mode === 'postgres') {
    const res = await getPool()!.query('SELECT * FROM orders WHERE id = $1', [cleanId]);
    const r = res.rows[0];
    if (r) {
      orderData = {
        id: r.id,
        storeId: r.store_id,
        status: r.status,
        total: Number(r.total || 0),
        refundAmount: Number(r.refund_amount || 0),
        refundStatus: r.refund_status || 'NONE',
        paymentStatus: r.payment_status,
        trackingToken: String(r.tracking_token || ''),
        stripePaymentIntentId: r.stripe_payment_intent_id ?? null,
      };
    }
  } else {
    const o = getMemoryState().orders.find((x) => x.id === cleanId);
    if (o) {
      orderData = {
        id: o.id,
        storeId: o.storeId,
        status: o.status,
        total: o.total,
        refundAmount: o.refundAmount,
        refundStatus: o.refundStatus,
        paymentStatus: o.paymentStatus,
        trackingToken: o.trackingToken,
        stripePaymentIntentId: o.stripePaymentIntentId,
      };
    }
  }

  if (!orderData) {
    return { notFound: true as const, error: `Ordine non trovato: ${cleanId}` };
  }

  let actor = '';
  if (trackingToken && secureCompare(String(trackingToken), orderData.trackingToken)) {
    if (orderData.status !== 'ricevuto') {
      return {
        error:
          'Ordine già in preparazione o completato: non è più possibile annullarlo online. Chiama la sede.',
      };
    }
    actor = 'cliente';
  } else if (callerUser) {
    const userStore = normalizeStoreId(callerUser.storeId);
    if (callerUser.role !== 'superadmin' && userStore && orderData.storeId !== userStore) {
      return { forbidden: true as const, error: 'Non autorizzato per questa sede' };
    }
    if (callerUser.role !== 'superadmin' && orderData.status !== 'ricevuto') {
      return {
        forbidden: true as const,
        error:
          'Il cassiere può annullare/rimborsare solo ordini nuovi non ancora in preparazione. Contatta il Superadmin.',
      };
    }
    if (
      callerUser.role !== 'superadmin' &&
      amountEur != null &&
      String(amountEur).trim() !== '' &&
      Number(amountEur) < orderData.total - 0.01
    ) {
      return { forbidden: true as const, error: 'Solo il Superadmin può emettere rimborsi parziali.' };
    }
    actor = callerUser.username || callerUser.displayName || 'staff';
  } else {
    return { unauthorized: true as const, error: 'Autorizzazione o token di tracciamento richiesto' };
  }

  if (orderData.refundStatus === 'REFUNDED') {
    return { error: 'Ordine già rimborsato integralmente.' };
  }

  const rawReason = String(reason || '').replace(/[<>]/g, '').trim().slice(0, 200);
  const cleanReason =
    rawReason ||
    (actor === 'cliente'
      ? 'Annullato dal cliente prima della preparazione'
      : 'Rimborso emesso da gestionale');

  const orderTotal = Math.round(orderData.total * 100) / 100;
  const alreadyRefunded = Math.round(orderData.refundAmount * 100) / 100;
  const maxRefundable = Math.round((orderTotal - alreadyRefunded) * 100) / 100;
  const isPaidOnline = ['PAID', 'PARTIAL_REFUNDED'].includes(orderData.paymentStatus);

  if (isPaidOnline) {
    let reqAmt =
      amountEur == null || String(amountEur).trim() === ''
        ? maxRefundable
        : Math.round(Number(amountEur) * 100) / 100;

    if (!Number.isFinite(reqAmt) || reqAmt <= 0 || reqAmt > maxRefundable + 0.01) {
      return {
        error: `Importo rimborso non valido (massimo rimborsabile: €${maxRefundable.toFixed(2)}).`,
      };
    }
    if (reqAmt > maxRefundable) reqAmt = maxRefundable;

    let refundId = `RE-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const stripe = getStripeClient();
    if (stripe && orderData.stripePaymentIntentId) {
      try {
        const stripeRef = await stripe.refunds.create({
          payment_intent: orderData.stripePaymentIntentId,
          amount: Math.round(reqAmt * 100),
        });
        refundId = stripeRef.id;
      } catch (err) {
        return {
          error: `Errore rimborso Stripe: ${err instanceof Error ? err.message : String(err)}`,
        };
      }
    }

    const newTotalRefunded = Math.round((alreadyRefunded + reqAmt) * 100) / 100;
    const isFullRefund = newTotalRefunded >= orderTotal - 0.01;
    const newRefundStatus = isFullRefund ? 'REFUNDED' : 'PARTIAL_REFUNDED';
    const newPaymentStatus = isFullRefund ? 'REFUNDED' : 'PARTIAL_REFUNDED';
    const newStatus =
      isFullRefund && orderData.status !== 'completato' ? 'annullato' : orderData.status;
    const refundedAt = new Date().toISOString();

    if (mode === 'postgres') {
      await getPool()!.query(
        `UPDATE orders
         SET status = $1, payment_status = $2, refund_status = $3, refund_amount = $4,
             refund_reason = $5, refund_id = $6, refunded_at = $7, refunded_by = $8, updated_at = NOW()
         WHERE id = $9`,
        [
          newStatus,
          newPaymentStatus,
          newRefundStatus,
          newTotalRefunded,
          cleanReason,
          refundId,
          refundedAt,
          actor,
          cleanId,
        ]
      );
    } else {
      const o = getMemoryState().orders.find((x) => x.id === cleanId);
      if (o) {
        o.status = newStatus;
        o.paymentStatus = newPaymentStatus;
        o.refundStatus = newRefundStatus;
        o.refundAmount = newTotalRefunded;
        o.refundReason = cleanReason;
        o.refundId = refundId;
        o.refundedAt = refundedAt;
        o.refundedBy = actor;
        o.updatedAt = refundedAt;
      }
    }

    return {
      success: true as const,
      orderId: cleanId,
      storeId: orderData.storeId,
      status: newStatus,
      paymentStatus: newPaymentStatus,
      refundStatus: newRefundStatus,
      refundAmount: newTotalRefunded,
      refundReason: cleanReason,
      refundId,
      refundedAt,
      refundedBy: actor,
    };
  }

  // Unpaid/cash/POS cancellation
  const refundedAt = new Date().toISOString();
  if (mode === 'postgres') {
    await getPool()!.query(
      `UPDATE orders
       SET status = 'annullato', refund_status = 'NONE', refund_reason = $1,
           refunded_at = $2, refunded_by = $3, updated_at = NOW()
       WHERE id = $4`,
      [cleanReason, refundedAt, actor, cleanId]
    );
  } else {
    const o = getMemoryState().orders.find((x) => x.id === cleanId);
    if (o) {
      o.status = 'annullato';
      o.refundStatus = 'NONE';
      o.refundReason = cleanReason;
      o.refundedAt = refundedAt;
      o.refundedBy = actor;
      o.updatedAt = refundedAt;
    }
  }

  return {
    success: true as const,
    orderId: cleanId,
    storeId: orderData.storeId,
    status: 'annullato',
    paymentStatus: orderData.paymentStatus,
    refundStatus: 'NONE',
    refundAmount: 0,
    refundReason: cleanReason,
    refundedAt,
    refundedBy: actor,
  };
}

export async function handleStripeWebhook(rawBody: string, sigHeader: string | null) {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() || '';
  if (!stripe || !webhookSecret) {
    return { error: 'STRIPE_WEBHOOK_SECRET non configurato' };
  }
  if (!sigHeader) {
    return { error: 'Firma Stripe mancante' };
  }

  let event: any;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sigHeader, webhookSecret);
  } catch (err) {
    return {
      error: `Firma webhook non valida: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  const eventType = String(event.type || '');
  const obj = event.data?.object || {};

  if (
    ['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(eventType) &&
    obj.payment_status === 'paid'
  ) {
    const orderId = String(obj.metadata?.order_id || obj.client_reference_id || '').trim();
    const amountTotal = Number(obj.amount_total || 0);
    if (orderId) {
      const mode = await ensureDbReady();
      const piId = obj.payment_intent ? String(obj.payment_intent) : null;
      await markStripeOrderPaid(orderId, amountTotal, piId, mode);
    }
  }

  return { received: true };
}
