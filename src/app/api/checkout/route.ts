import { NextResponse } from 'next/server';
import { getStripeClient } from '@/lib/stripe';
import { CartItem } from '@/lib/types';

export async function POST(req: Request) {
  try {
    const stripe = getStripeClient();
    if (!stripe) {
      return NextResponse.json({ error: 'Stripe non configurato sul server' }, { status: 503 });
    }
    const { items, orderType, customerName, tableNumber, deliveryAddress } = await req.json();

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Il carrello è vuoto' }, { status: 400 });
    }

    // Validazione base quantità e formato: non fidarsi mai dei prezzi inviati dal client in produzione
    const line_items = items.map((item: CartItem) => {
      const qty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
      const unitCents = Math.max(50, Math.round(Number(item.unitPrice) * 100));
      let description = item.size ? `Formato: ${String(item.size).slice(0, 30)}` : '';
      if (item.extras?.length) description += ` | Extra: ${item.extras.slice(0, 10).join(', ')}`;
      if (item.removed?.length) description += ` | Senza: ${item.removed.slice(0, 10).join(', ')}`;

      return {
        price_data: {
          currency: 'eur',
          product_data: {
            name: `${String(item.name || 'Prodotto').slice(0, 80)} (x${qty})`,
            description: description.slice(0, 100),
          },
          unit_amount: unitCents,
        },
        quantity: qty,
      };
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      metadata: {
        customerName: String(customerName || 'Cliente').slice(0, 60),
        orderType: orderType === 'domicilio' ? 'domicilio' : 'asporto',
        tableNumber: String(tableNumber || '').slice(0, 20),
        deliveryAddress: String(deliveryAddress || '').slice(0, 120),
      },
      success_url: `${appUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/?canceled=true`,
    });

    return NextResponse.json({ sessionId: session.id, url: session.url });
  } catch (error) {
    console.error('Stripe Checkout Error:', error);
    return NextResponse.json({ error: 'Errore durante la creazione del checkout' }, { status: 500 });
  }
}
