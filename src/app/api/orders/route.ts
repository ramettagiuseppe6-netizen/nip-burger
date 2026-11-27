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
    const newOrder: Order = {
      ...orderData,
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
