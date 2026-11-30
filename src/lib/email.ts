export interface OrderEmailItem {
  name: string;
  quantity: number;
  price: number;
  size?: string | null;
  dietOption?: string | null;
  friesOption?: string | null;
  drinkOption?: string | null;
  extras?: string[];
  removed?: string[];
  notes?: string;
}

export interface OrderEmailPayload {
  orderId: string;
  trackingToken: string;
  storeName: string;
  orderType: 'asporto' | 'domicilio';
  isScheduled: boolean;
  scheduledSlot: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string | null;
  deliveryCap: string | null;
  deliveryExtra: string | null;
  paymentMethodLabel: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  items: OrderEmailItem[];
}

function escHtml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export async function sendOrderConfirmationEmail(
  order: OrderEmailPayload,
  originBaseUrl?: string
): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, reason: 'RESEND_API_KEY non configurata' };
  }
  const toEmail = String(order.customerEmail || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(toEmail)) {
    return { sent: false, reason: 'Email cliente mancante o non valida' };
  }

  const fromEmail =
    process.env.EMAIL_FROM?.trim() || 'Nip Burger <onboarding@resend.dev>';
  const appUrl = (
    originBaseUrl ||
    process.env.APP_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    'http://localhost:3000'
  ).replace(/\/+$/, '');
  const trackingUrl = `${appUrl}/?paid_order=${encodeURIComponent(order.orderId)}&token=${encodeURIComponent(order.trackingToken)}`;

  const itemsHtml = order.items
    .map((it) => {
      const details: string[] = [];
      if (it.size) details.push(escHtml(it.size));
      if (it.dietOption && it.dietOption !== 'Classico') details.push(escHtml(it.dietOption));
      if (it.friesOption) details.push(`Patatine: ${escHtml(it.friesOption)}`);
      if (it.drinkOption) details.push(`Bibita: ${escHtml(it.drinkOption)}`);
      if (it.extras?.length) details.push(`+ ${it.extras.map(escHtml).join(', ')}`);
      if (it.removed?.length) details.push(`Senza: ${it.removed.map(escHtml).join(', ')}`);
      if (it.notes) details.push(`Note: ${escHtml(it.notes)}`);
      const lineTotal = (Number(it.price || 0) * Number(it.quantity || 1)).toFixed(2);
      return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #27272a;vertical-align:top;">
            <div style="font-weight:700;color:#ffffff;font-size:14px;">${Number(it.quantity)}x ${escHtml(it.name)}</div>
            ${details.length ? `<div style="color:#a1a1aa;font-size:12px;margin-top:3px;">${details.join(' • ')}</div>` : ''}
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #27272a;text-align:right;font-weight:700;color:#ffee00;font-size:14px;white-space:nowrap;">
            €${lineTotal}
          </td>
        </tr>`;
    })
    .join('');

  const deliveryBlock =
    order.orderType === 'domicilio'
      ? `<p style="margin:6px 0;color:#e4e4e7;font-size:13px;"><strong>Indirizzo:</strong> ${escHtml(order.address || '')}${order.deliveryCap ? ` (${escHtml(order.deliveryCap)})` : ''}${order.deliveryExtra ? ` — ${escHtml(order.deliveryExtra)}` : ''}</p>`
      : `<p style="margin:6px 0;color:#e4e4e7;font-size:13px;"><strong>Modalità:</strong> Ritiro in Sede — ${escHtml(order.storeName)}</p>`;

  const slotBlock =
    order.isScheduled && order.scheduledSlot
      ? `<p style="margin:6px 0;color:#6ee7b7;font-size:13px;"><strong>Fascia oraria prenotata oggi:</strong> ${escHtml(order.scheduledSlot)}</p>`
      : '';

  const html = `
  <div style="background:#0B0D14;padding:24px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f4f4f5;">
    <div style="max-width:560px;margin:0 auto;background:#12151E;border:1px solid #27272a;border-radius:18px;overflow:hidden;">
      <div style="background:#ffee00;color:#000000;padding:18px 24px;">
        <div style="font-size:12px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;">Nip Burger • Smash In Town</div>
        <h1 style="margin:4px 0 0;font-size:22px;font-weight:900;">Ordine Confermato! #${escHtml(order.orderId)}</h1>
      </div>
      <div style="padding:22px 24px;">
        <p style="margin:0 0 14px;font-size:15px;color:#ffffff;">Ciao <strong>${escHtml(order.customerName)}</strong>, abbiamo ricevuto il tuo ordine presso <strong>Nip Burger ${escHtml(order.storeName)}</strong>.</p>
        <div style="background:#1A1E29;border:1px solid #27272a;border-radius:12px;padding:14px 16px;margin-bottom:18px;">
          ${deliveryBlock}
          ${slotBlock}
          <p style="margin:6px 0;color:#e4e4e7;font-size:13px;"><strong>Telefono:</strong> ${escHtml(order.customerPhone)}</p>
          <p style="margin:6px 0;color:#e4e4e7;font-size:13px;"><strong>Pagamento:</strong> ${escHtml(order.paymentMethodLabel)}</p>
        </div>

        <table style="width:100%;border-collapse:collapse;margin-bottom:14px;">
          ${itemsHtml}
        </table>

        <div style="padding-top:8px;font-size:13px;color:#a1a1aa;">
          <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span>Subtotale</span><span style="float:right;color:#e4e4e7;">€${order.subtotal.toFixed(2)}</span></div>
          ${order.deliveryFee > 0 ? `<div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span>Consegna a domicilio</span><span style="float:right;color:#e4e4e7;">€${order.deliveryFee.toFixed(2)}</span></div>` : ''}
          <div style="display:flex;justify-content:space-between;margin-top:10px;padding-top:10px;border-top:1px solid #27272a;font-size:17px;font-weight:900;color:#ffffff;">
            <span>Totale</span><span style="float:right;color:#ffee00;">€${order.total.toFixed(2)}</span>
          </div>
        </div>

        <div style="margin-top:24px;text-align:center;">
          <a href="${trackingUrl}" style="display:inline-block;background:#ffee00;color:#000000;text-decoration:none;font-weight:900;font-size:14px;padding:12px 22px;border-radius:12px;">
            Segui lo stato dell'ordine →
          </a>
        </div>
        <p style="margin:16px 0 0;font-size:11px;color:#71717a;text-align:center;">
          Tieni aperta la pagina del tracking per ricevere la notifica appena il tuo ordine è pronto.
        </p>
      </div>
    </div>
  </div>`;

  const textLines = [
    `Nip Burger ${order.storeName} - Ordine Confermato #${order.orderId}`,
    `Ciao ${order.customerName}, abbiamo ricevuto il tuo ordine.`,
    order.orderType === 'domicilio'
      ? `Consegna: ${order.address || ''} (${order.deliveryCap || ''})`
      : `Ritiro in Sede: ${order.storeName}`,
    order.isScheduled && order.scheduledSlot ? `Fascia oraria: ${order.scheduledSlot}` : '',
    `Pagamento: ${order.paymentMethodLabel}`,
    '',
    ...order.items.map(
      (it) => `- ${it.quantity}x ${it.name}: €${(Number(it.price || 0) * Number(it.quantity || 1)).toFixed(2)}`
    ),
    '',
    `Totale: €${order.total.toFixed(2)}`,
    `Segui il tuo ordine: ${trackingUrl}`,
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: `Ordine Nip Burger #${order.orderId} confermato (${order.storeName})`,
        html,
        text: textLines,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      console.warn('Resend email error:', res.status, errBody);
      return { sent: false, reason: `HTTP ${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.warn('Resend email exception:', err);
    return { sent: false, reason: err instanceof Error ? err.message : 'Network error' };
  }
}
