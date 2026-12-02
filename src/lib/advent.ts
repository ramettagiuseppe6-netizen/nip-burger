import { getRomeNow } from './store-schedules';

export type AdventDiscountType = 'percent' | 'fixed' | 'free_delivery';

export interface AdventOffer {
  day: number;
  badge: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  promoCode: string;
  discountType: AdventDiscountType;
  discountValue: number;
  minOrder: number;
  highlight?: boolean;
}

export interface AdventCalendarConfig {
  enabled: boolean;
  eyebrow: string;
  title: string;
  subtitle: string;
  offers: AdventOffer[];
}

export const DEFAULT_ADVENT_OFFERS: AdventOffer[] = [
  {
    day: 1,
    badge: 'DAY 01',
    title: '-10% Primo Giorno',
    titleEn: '-10% Day One',
    description: 'Inaugura dicembre con il 10% di sconto su tutto il menù.',
    descriptionEn: 'Kick off December with 10% off the entire menu.',
    promoCode: 'AVVENTO01',
    discountType: 'percent',
    discountValue: 10,
    minOrder: 0,
  },
  {
    day: 2,
    badge: 'OGGI • SPECIAL',
    title: '-15% su Tutto il Menù',
    titleEn: '-15% Storewide',
    description: 'Solo oggi: 15% di sconto immediato su burger, combo e sfizi, senza minimo d’ordine.',
    descriptionEn: 'Today only: instant 15% off burgers, combos and sides with no minimum spend.',
    promoCode: 'AVVENTO02',
    discountType: 'percent',
    discountValue: 15,
    minOrder: 0,
    highlight: true,
  },
  {
    day: 3,
    badge: 'DAY 03',
    title: '-2,00€ sul tuo Smash',
    titleEn: '€2.00 Off Your Smash',
    description: 'Risparmia 2€ su qualsiasi ordine a partire da 14€.',
    descriptionEn: 'Save €2 on any order starting from €14.',
    promoCode: 'AVVENTO03',
    discountType: 'fixed',
    discountValue: 2,
    minOrder: 14,
  },
  {
    day: 4,
    badge: 'DAY 04',
    title: 'Rider Delivery Gratis',
    titleEn: 'Free Rider Delivery',
    description: 'Consegna a domicilio gratuita oggi su tutte le botteghe attive.',
    descriptionEn: 'Free home delivery today across all open stores.',
    promoCode: 'AVVENTO04',
    discountType: 'free_delivery',
    discountValue: 0,
    minOrder: 0,
  },
  {
    day: 5,
    badge: 'DAY 05',
    title: '-15% Ordine Serale',
    titleEn: '-15% Dinner Treat',
    description: '15% di sconto valido su ordini da almeno 15€.',
    descriptionEn: '15% off valid on orders of €15 or more.',
    promoCode: 'AVVENTO05',
    discountType: 'percent',
    discountValue: 15,
    minOrder: 15,
  },
  {
    day: 6,
    badge: 'WEEKEND DROP',
    title: '-3,00€ Festa Smash',
    titleEn: '€3.00 Smash Feast',
    description: '3€ di sconto immediato su ordini a partire da 18€.',
    descriptionEn: 'Instant €3 off on orders from €18.',
    promoCode: 'AVVENTO06',
    discountType: 'fixed',
    discountValue: 3,
    minOrder: 18,
    highlight: true,
  },
  {
    day: 7,
    badge: 'DAY 07',
    title: 'Consegna Zero Spese',
    titleEn: 'Zero Delivery Fee',
    description: 'Ordina a domicilio senza costi di spedizione.',
    descriptionEn: 'Order delivery with zero shipping fees.',
    promoCode: 'AVVENTO07',
    discountType: 'free_delivery',
    discountValue: 0,
    minOrder: 0,
  },
  {
    day: 8,
    badge: 'IMMACOLATA',
    title: '-20% Festa dell’8',
    titleEn: '-20% Holiday Special',
    description: 'Speciale 8 Dicembre: 20% di sconto da almeno 16€.',
    descriptionEn: 'Dec 8 Special: 20% off orders from €16.',
    promoCode: 'AVVENTO08',
    discountType: 'percent',
    discountValue: 20,
    minOrder: 16,
    highlight: true,
  },
  {
    day: 9,
    badge: 'DAY 09',
    title: '-1,50€ Pausa Smash',
    titleEn: '€1.50 Off Break',
    description: '1,50€ di sconto immediato su qualunque ordine.',
    descriptionEn: 'Instant €1.50 off any order.',
    promoCode: 'AVVENTO09',
    discountType: 'fixed',
    discountValue: 1.5,
    minOrder: 10,
  },
  {
    day: 10,
    badge: 'DAY 10',
    title: '-12% Meta Mese',
    titleEn: '-12% Mid-Month',
    description: '12% di sconto valido per tutta la giornata senza minimo.',
    descriptionEn: '12% off all day with no minimum spend.',
    promoCode: 'AVVENTO10',
    discountType: 'percent',
    discountValue: 12,
    minOrder: 0,
  },
  {
    day: 11,
    badge: 'DAY 11',
    title: 'Rider Gratis Oggi',
    titleEn: 'Free Delivery Today',
    description: 'Spedizione con rider gratuita su qualsiasi ordine a domicilio.',
    descriptionEn: 'Complimentary rider delivery on any home order.',
    promoCode: 'AVVENTO11',
    discountType: 'free_delivery',
    discountValue: 0,
    minOrder: 0,
  },
  {
    day: 12,
    badge: 'DAY 12',
    title: '-2,50€ Combo Box',
    titleEn: '€2.50 Off Combos',
    description: '2,50€ di sconto su ordini a partire da 15€.',
    descriptionEn: '€2.50 off orders starting at €15.',
    promoCode: 'AVVENTO12',
    discountType: 'fixed',
    discountValue: 2.5,
    minOrder: 15,
  },
  {
    day: 13,
    badge: 'SANTA LUCIA',
    title: '-18% Santa Lucia',
    titleEn: '-18% St. Lucia Day',
    description: 'Festeggia Santa Lucia con il 18% di sconto sul tuo carrello.',
    descriptionEn: 'Celebrate St. Lucia with 18% off your cart.',
    promoCode: 'AVVENTO13',
    discountType: 'percent',
    discountValue: 18,
    minOrder: 12,
    highlight: true,
  },
  {
    day: 14,
    badge: 'DAY 14',
    title: '-2,00€ Smash Night',
    titleEn: '€2.00 Smash Night',
    description: '2€ di sconto valido tutto il giorno da 12€ in su.',
    descriptionEn: '€2 off all day from €12 up.',
    promoCode: 'AVVENTO14',
    discountType: 'fixed',
    discountValue: 2,
    minOrder: 12,
  },
  {
    day: 15,
    badge: 'DAY 15',
    title: '-15% di Metà Avvento',
    titleEn: '-15% Halfway Gift',
    description: '15% di sconto sul menù completo, senza minimo.',
    descriptionEn: '15% off the full menu, no minimum.',
    promoCode: 'AVVENTO15',
    discountType: 'percent',
    discountValue: 15,
    minOrder: 0,
  },
  {
    day: 16,
    badge: 'DAY 16',
    title: 'Rider Senza Costi',
    titleEn: 'No Rider Fee',
    description: 'Oggi la consegna a domicilio te la offriamo noi.',
    descriptionEn: 'Today home delivery is on us.',
    promoCode: 'AVVENTO16',
    discountType: 'free_delivery',
    discountValue: 0,
    minOrder: 0,
  },
  {
    day: 17,
    badge: 'DAY 17',
    title: '-3,00€ Ordine Coppia',
    titleEn: '€3.00 Duo Deal',
    description: '3€ di sconto immediato su ordini a partire da 20€.',
    descriptionEn: '€3 instant discount on orders from €20.',
    promoCode: 'AVVENTO17',
    discountType: 'fixed',
    discountValue: 3,
    minOrder: 20,
  },
  {
    day: 18,
    badge: 'DAY 18',
    title: '-15% Friday Smash',
    titleEn: '-15% Friday Smash',
    description: 'Inizia il weekend con il 15% di sconto da 14€.',
    descriptionEn: 'Start the weekend with 15% off from €14.',
    promoCode: 'AVVENTO18',
    discountType: 'percent',
    discountValue: 15,
    minOrder: 14,
  },
  {
    day: 19,
    badge: 'DAY 19',
    title: '-4,00€ Crew Box',
    titleEn: '€4.00 Crew Box',
    description: '4€ di sconto su ordini di gruppo da almeno 25€.',
    descriptionEn: '€4 off group orders of €25 or more.',
    promoCode: 'AVVENTO19',
    discountType: 'fixed',
    discountValue: 4,
    minOrder: 25,
  },
  {
    day: 20,
    badge: 'COUNTDOWN -4',
    title: '-20% Domenica Gold',
    titleEn: '-20% Golden Sunday',
    description: '20% di sconto speciale della domenica su ordini da 15€.',
    descriptionEn: 'Special Sunday 20% off on orders from €15.',
    promoCode: 'AVVENTO20',
    discountType: 'percent',
    discountValue: 20,
    minOrder: 15,
    highlight: true,
  },
  {
    day: 21,
    badge: 'DAY 21',
    title: 'Delivery Gratis',
    titleEn: 'Free Delivery',
    description: 'Consegna a domicilio gratuita tutto il giorno.',
    descriptionEn: 'Free home delivery all day long.',
    promoCode: 'AVVENTO21',
    discountType: 'free_delivery',
    discountValue: 0,
    minOrder: 0,
  },
  {
    day: 22,
    badge: 'DAY 22',
    title: '-3,50€ Sprint Natalizio',
    titleEn: '€3.50 Holiday Sprint',
    description: '3,50€ di sconto su ordini a partire da 18€.',
    descriptionEn: '€3.50 off orders starting from €18.',
    promoCode: 'AVVENTO22',
    discountType: 'fixed',
    discountValue: 3.5,
    minOrder: 18,
  },
  {
    day: 23,
    badge: 'ANTIVIGILIA',
    title: '-20% Antivigilia',
    titleEn: '-20% Eve-Eve',
    description: 'Ultimo giorno prima della Vigilia con 20% di sconto su tutto.',
    descriptionEn: 'Last stop before Christmas Eve: 20% off everything.',
    promoCode: 'AVVENTO23',
    discountType: 'percent',
    discountValue: 20,
    minOrder: 12,
    highlight: true,
  },
  {
    day: 24,
    badge: 'VIGILIA • FINALE',
    title: '-25% Gran Finale Natale',
    titleEn: '-25% Christmas Finale',
    description: 'Il regalo più grande di NIP: 25% di sconto su tutto per celebrare la Vigilia.',
    descriptionEn: 'NIP’s biggest gift: 25% off storewide for Christmas Eve.',
    promoCode: 'AVVENTO24',
    discountType: 'percent',
    discountValue: 25,
    minOrder: 0,
    highlight: true,
  },
];

export const DEFAULT_ADVENT_CALENDAR_CONFIG: AdventCalendarConfig = {
  enabled: true,
  eyebrow: 'SPECIALE DICEMBRE • 1 – 24 DICEMBRE',
  title: "Calendario dell'Avvento",
  subtitle: 'Ogni giorno fino a Natale una sorpresa esclusiva sulle nostre smash. Apri la casella di oggi e applica il codice in cassa.',
  offers: DEFAULT_ADVENT_OFFERS,
};

export function normalizeAdventCalendarConfig(raw: unknown): AdventCalendarConfig {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, any>) : {};
  const rawOffers = Array.isArray(src.offers) ? src.offers : [];

  const offers: AdventOffer[] = DEFAULT_ADVENT_OFFERS.map((def) => {
    const found = rawOffers.find((o: any) => Number(o?.day) === def.day);
    if (!found || typeof found !== 'object') {
      return { ...def };
    }
    const rawType = String(found.discountType || def.discountType);
    const discountType: AdventDiscountType =
      rawType === 'percent' || rawType === 'fixed' || rawType === 'free_delivery'
        ? rawType
        : def.discountType;

    let discountValue = Number(found.discountValue ?? def.discountValue);
    if (!Number.isFinite(discountValue) || discountValue < 0) discountValue = def.discountValue;
    if (discountType === 'percent') discountValue = Math.min(60, Math.round(discountValue));
    if (discountType === 'fixed') discountValue = Math.min(50, Math.round(discountValue * 100) / 100);
    if (discountType === 'free_delivery') discountValue = 0;

    let minOrder = Number(found.minOrder ?? def.minOrder);
    if (!Number.isFinite(minOrder) || minOrder < 0) minOrder = 0;
    minOrder = Math.min(200, Math.round(minOrder * 100) / 100);

    const promoRaw = String(found.promoCode || def.promoCode)
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 24);

    return {
      day: def.day,
      badge: String(found.badge || def.badge).replace(/[<>]/g, '').slice(0, 32),
      title: String(found.title || def.title).replace(/[<>]/g, '').slice(0, 80),
      titleEn: String(found.titleEn || def.titleEn).replace(/[<>]/g, '').slice(0, 80),
      description: String(found.description || def.description).replace(/[<>]/g, '').slice(0, 240),
      descriptionEn: String(found.descriptionEn || def.descriptionEn).replace(/[<>]/g, '').slice(0, 240),
      promoCode: promoRaw || def.promoCode,
      discountType,
      discountValue,
      minOrder,
      highlight: Boolean(found.highlight ?? def.highlight),
    };
  });

  return {
    enabled: src.enabled !== false,
    eyebrow: String(src.eyebrow || DEFAULT_ADVENT_CALENDAR_CONFIG.eyebrow).replace(/[<>]/g, '').slice(0, 80),
    title: String(src.title || DEFAULT_ADVENT_CALENDAR_CONFIG.title).replace(/[<>]/g, '').slice(0, 80),
    subtitle: String(src.subtitle || DEFAULT_ADVENT_CALENDAR_CONFIG.subtitle).replace(/[<>]/g, '').slice(0, 240),
    offers,
  };
}

export function resolveActiveAdventOffer(
  rawConfig: unknown,
  rawPromoCode: unknown,
  subtotal: number,
  orderType: 'asporto' | 'domicilio',
  now: Date = new Date()
):
  | {
      applied: true;
      offer: AdventOffer;
      discount: number;
      freeDelivery: boolean;
    }
  | {
      applied: false;
      error: string;
    } {
  const code = String(rawPromoCode || '').trim().toUpperCase();
  if (!code) {
    return { applied: false, error: '' };
  }

  const cfg = normalizeAdventCalendarConfig(rawConfig);
  if (!cfg.enabled) {
    return { applied: false, error: 'Calendario dell’Avvento attualmente non attivo.' };
  }

  const rome = getRomeNow(now);
  const [yrStr, moStr, daStr] = rome.dateStr.split('-');
  const month = Number(moStr);
  const day = Number(daStr);

  if (month !== 12 || day < 1 || day > 24 || !yrStr) {
    return { applied: false, error: 'I codici Avvento sono validi solo dall’1 al 24 Dicembre.' };
  }

  const todayOffer = cfg.offers.find((o) => o.day === day);
  if (!todayOffer) {
    return { applied: false, error: 'Nessuna offerta Avvento disponibile oggi.' };
  }

  if (code !== todayOffer.promoCode) {
    const matchedOther = cfg.offers.find((o) => o.promoCode === code);
    if (matchedOther && matchedOther.day > day) {
      return {
        applied: false,
        error: `Il codice ${code} appartiene alla casella del ${matchedOther.day} Dicembre e non è ancora sbloccato.`,
      };
    }
    if (matchedOther && matchedOther.day < day) {
      return {
        applied: false,
        error: `L'offerta ${code} (${matchedOther.day} Dicembre) è scaduta. Usa la sorpresa di oggi (${todayOffer.promoCode}).`,
      };
    }
    return { applied: false, error: `Codice promozionale "${code}" non valido per oggi.` };
  }

  if (todayOffer.minOrder > 0 && subtotal < todayOffer.minOrder) {
    return {
      applied: false,
      error: `Il codice ${code} richiede un subtotale minimo di €${todayOffer.minOrder.toFixed(2)}.`,
    };
  }

  if (todayOffer.discountType === 'free_delivery' && orderType !== 'domicilio') {
    return {
      applied: false,
      error: `Il codice ${code} azzera il costo Rider: seleziona "Consegna a Domicilio" per applicarlo.`,
    };
  }

  let discount = 0;
  let freeDelivery = false;
  if (todayOffer.discountType === 'percent') {
    discount = Math.round(subtotal * (todayOffer.discountValue / 100) * 100) / 100;
  } else if (todayOffer.discountType === 'fixed') {
    discount = Math.min(subtotal, Math.round(todayOffer.discountValue * 100) / 100);
  } else if (todayOffer.discountType === 'free_delivery') {
    freeDelivery = true;
  }

  return {
    applied: true,
    offer: todayOffer,
    discount,
    freeDelivery,
  };
}
