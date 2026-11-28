import { NextResponse } from 'next/server';
import { Order } from '@/lib/types';

// In-memory store disabilitato per accesso pubblico non autenticato
const storedOrders: Order[] = [];
const VALID_STATUSES = new Set(['ricevuto', 'in_preparazione', 'pronto', 'completato', 'annullato']);

function isAuthorizedStaff(req: Request): boolean {
  const adminSecret = process.env.ADMIN_API_SECRET;
  if (!adminSecret) return false;
  const auth = req.headers.get('authorization') || '';
  return auth === `Bearer ${adminSecret}`;
}

export async function GET(req: Request) {
  if (!isAuthorizedStaff(req)) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });
  }
  return NextResponse.json({ orders: storedOrders });
}

export async function POST(req: Request) {
  try {
    const orderData = await req.json();
    if (!orderData || !Array.isArray(orderData.items) || orderData.items.length === 0) {
      return NextResponse.json({ error: 'Carrello non valido' }, { status: 400 });
    }
    const scheduledSlot = typeof orderData.scheduledSlot === 'string' ? orderData.scheduledSlot.trim() : '';
    const isScheduled = Boolean(scheduledSlot);
    const pm = String(orderData.paymentMethod || 'cash');
    const ONLINE_METHODS = new Set(['card', 'apple_pay', 'paypal', 'stripe']);

const MAX_ORDERS_PER_SLOT = 8;

    if (isScheduled && !ONLINE_METHODS.has(pm)) {
      return NextResponse.json(
        { error: 'Per prenotare una fascia oraria oggi è obbligatorio pagare subito online (Carta, Apple Pay / Google Pay o PayPal). Contanti e pagamento alla consegna non sono consentiti.' },
        { status: 400 }
      );
    }

    if (isScheduled) {
      const todayIso = new Date().toISOString().slice(0, 10);
      const normSlot = scheduledSlot.replace('-', '–');
      const slotCount = storedOrders.filter(o =>
        o.storeId === orderData.storeId &&
        o.status !== 'annullato' &&
        (o as unknown as { scheduledSlot?: string }).scheduledSlot?.replace('-', '–') === normSlot &&
        String(o.createdAt || '').startsWith(todayIso)
      ).length;
      if (slotCount >= MAX_ORDERS_PER_SLOT) {
        return NextResponse.json(
          { error: `La fascia oraria ${normSlot} è al completo (massimo ${MAX_ORDERS_PER_SLOT} ordini raggiunti).` },
          { status: 400 }
        );
      }
    }

    const paymentStatus = ONLINE_METHODS.has(pm) && pm !== 'stripe' ? 'PAID' : (pm === 'stripe' ? 'PENDING_STRIPE_VERIFICATION' : 'PAY_ON_DELIVERY');
    const newOrder: Order = {
      ...orderData,
      isScheduled,
      scheduledSlot: isScheduled ? scheduledSlot : null,
      paymentStatus,
      id: `NIP-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      status: 'ricevuto',
    };

    storedOrders.unshift(newOrder);
    return NextResponse.json({ success: true, order: newOrder }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Richiesta non valida' }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  if (!isAuthorizedStaff(req)) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });
  }
  try {
    const { id, status } = await req.json();
    if (!id || !VALID_STATUSES.has(status)) {
      return NextResponse.json({ error: 'Stato o ID ordine non valido' }, { status: 400 });
    }
    const idx = storedOrders.findIndex(order => order.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Ordine non trovato' }, { status: 404 });
    }
    storedOrders[idx] = { ...storedOrders[idx], status };
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Richiesta non valida' }, { status: 400 });
  }
}
