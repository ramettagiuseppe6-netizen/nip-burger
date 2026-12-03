import { getRomeNow } from './store-schedules';

export type AdventDiscountType =
  | 'fixed_item_price'
  | 'free_item_with_req'
  | 'combo_all_fixed_price'
  | 'percent'
  | 'fixed'
  | 'free_delivery';

export type AdventTimeWindow = 'all' | 'lunch' | 'evening';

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
  targetProductIds?: string[];
  targetCategory?: string;
  requiredCategory?: string;
  targetPrice?: number;
  timeWindow?: AdventTimeWindow;
  highlight?: boolean;
  sealed?: boolean;
}

export interface AdventCalendarConfig {
  enabled: boolean;
  eyebrow: string;
  eyebrowEn?: string;
  title: string;
  titleEn?: string;
  subtitle: string;
  subtitleEn?: string;
  offers: AdventOffer[];
}

export interface AdventEvaluatedCartItem {
  id: string;
  name: string;
  category: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
}

export const DEFAULT_ADVENT_OFFERS: AdventOffer[] = [
  {
    day: 1,
    badge: '1 DICEMBRE',
    title: 'Classic a 5€',
    titleEn: 'Classic Burger €5',
    description: "Solo il 1° Dicembre: ordina un Nip's Classic Smash al prezzo speciale di 5€.",
    descriptionEn: "Dec 1 only: grab a Nip's Classic Smash for just €5.",
    promoCode: 'AVVENTO01',
    discountType: 'fixed_item_price',
    discountValue: 5,
    minOrder: 0,
    targetProductIds: ['nip-classic-smash'],
    targetPrice: 5,
    timeWindow: 'all',
  },
  {
    day: 2,
    badge: '2 DICEMBRE',
    title: 'Chicken a 6€',
    titleEn: 'Chicken Burger €6',
    description: "Solo oggi 2 Dicembre: Nip's Smash Chicken in promo speciale a soli 6€!",
    descriptionEn: "Today only Dec 2: Nip's Smash Chicken at the special €6 price!",
    promoCode: 'AVVENTO02',
    discountType: 'fixed_item_price',
    discountValue: 6,
    minOrder: 0,
    targetProductIds: ['nip-smash-chicken'],
    targetPrice: 6,
    timeWindow: 'all',
  },
  {
    day: 3,
    badge: '3 DICEMBRE',
    title: 'Horse a 6€',
    titleEn: 'Horse Burger €6',
    description: "Solo il 3 Dicembre: Nip's Smash Horse al prezzo esclusivo di 6€.",
    descriptionEn: "Dec 3 only: Nip's Smash Horse for an exclusive €6.",
    promoCode: 'AVVENTO03',
    discountType: 'fixed_item_price',
    discountValue: 6,
    minOrder: 0,
    targetProductIds: ['nip-smash-horse'],
    targetPrice: 6,
    timeWindow: 'all',
  },
  {
    day: 4,
    badge: '4 DICEMBRE',
    title: 'Bibita OMAGGIO',
    titleEn: 'FREE Drink',
    description: 'Se prendi un panino ricevi una bibita in lattina o acqua in OMAGGIO!',
    descriptionEn: 'Get a FREE drink with any burger in your order!',
    promoCode: 'AVVENTO04',
    discountType: 'free_item_with_req',
    discountValue: 0,
    minOrder: 0,
    targetCategory: 'drinks',
    requiredCategory: 'burgers_or_combo',
    timeWindow: 'all',
  },
  {
    day: 5,
    badge: '5 DICEMBRE',
    title: 'Corn Dog OMAGGIO',
    titleEn: 'FREE Corn Dog',
    description: 'Se prendi un panino oggi il Corn Dog Home Made è in OMAGGIO!',
    descriptionEn: 'Get a FREE Corn Dog Home Made when you order any burger!',
    promoCode: 'AVVENTO05',
    discountType: 'free_item_with_req',
    discountValue: 0,
    minOrder: 0,
    targetProductIds: ['corn-dog'],
    requiredCategory: 'burgers_or_combo',
    timeWindow: 'all',
  },
  {
    day: 6,
    badge: '6 DICEMBRE',
    title: 'Smoke a 6€',
    titleEn: 'Smoke Burger €6',
    description: "Solo il 6 Dicembre: Nip's Smash Smoke a soli 6€.",
    descriptionEn: "Dec 6 only: Nip's Smash Smoke for just €6.",
    promoCode: 'AVVENTO06',
    discountType: 'fixed_item_price',
    discountValue: 6,
    minOrder: 0,
    targetProductIds: ['nip-smash-smoke'],
    targetPrice: 6,
    timeWindow: 'all',
  },
  {
    day: 7,
    badge: '7 DICEMBRE',
    title: 'Fries OMAGGIO',
    titleEn: 'FREE Fries',
    description: 'Se prendi un panino ricevi le Classic Crispy Fries in OMAGGIO!',
    descriptionEn: 'Enjoy FREE Classic Crispy Fries with any burger!',
    promoCode: 'AVVENTO07',
    discountType: 'free_item_with_req',
    discountValue: 0,
    minOrder: 0,
    targetProductIds: ['classic-crispy-fries'],
    requiredCategory: 'burgers_or_combo',
    timeWindow: 'all',
  },
  {
    day: 8,
    badge: '8 DICEMBRE',
    title: 'Oklahoma a 6€',
    titleEn: 'Oklahoma €6',
    description: "Festa dell'Immacolata: Nip's Oklahoma in promozione a 6€!",
    descriptionEn: "Holiday Special: Nip's Oklahoma Smash for just €6!",
    promoCode: 'AVVENTO08',
    discountType: 'fixed_item_price',
    discountValue: 6,
    minOrder: 0,
    targetProductIds: ['nip-oklahoma'],
    targetPrice: 6,
    timeWindow: 'all',
    highlight: true,
  },
  {
    day: 9,
    badge: '9 DICEMBRE',
    title: 'Classic a 5€',
    titleEn: 'Classic Burger €5',
    description: "Torna l'offerta amata: Nip's Classic Smash a soli 5€.",
    descriptionEn: "Fan favorite is back: Nip's Classic Smash for €5.",
    promoCode: 'AVVENTO09',
    discountType: 'fixed_item_price',
    discountValue: 5,
    minOrder: 0,
    targetProductIds: ['nip-classic-smash'],
    targetPrice: 5,
    timeWindow: 'all',
  },
  {
    day: 10,
    badge: '10 DICEMBRE',
    title: 'Chicken a 6€',
    titleEn: 'Chicken Burger €6',
    description: "Solo il 10 Dicembre: Nip's Smash Chicken a 6€.",
    descriptionEn: "Dec 10 only: Nip's Smash Chicken for €6.",
    promoCode: 'AVVENTO10',
    discountType: 'fixed_item_price',
    discountValue: 6,
    minOrder: 0,
    targetProductIds: ['nip-smash-chicken'],
    targetPrice: 6,
    timeWindow: 'all',
  },
  {
    day: 11,
    badge: '11 DICEMBRE',
    title: 'Horse a 6€',
    titleEn: 'Horse Burger €6',
    description: "Solo l'11 Dicembre: Nip's Smash Horse a 6€.",
    descriptionEn: "Dec 11 only: Nip's Smash Horse for €6.",
    promoCode: 'AVVENTO11',
    discountType: 'fixed_item_price',
    discountValue: 6,
    minOrder: 0,
    targetProductIds: ['nip-smash-horse'],
    targetPrice: 6,
    timeWindow: 'all',
  },
  {
    day: 12,
    badge: '12 DICEMBRE',
    title: 'Bibita OMAGGIO',
    titleEn: 'FREE Drink',
    description: 'Se prendi un panino ricevi una bibita in OMAGGIO nel tuo ordine!',
    descriptionEn: 'Get a FREE drink with any burger today!',
    promoCode: 'AVVENTO12',
    discountType: 'free_item_with_req',
    discountValue: 0,
    minOrder: 0,
    targetCategory: 'drinks',
    requiredCategory: 'burgers_or_combo',
    timeWindow: 'all',
  },
  {
    day: 13,
    badge: '13 DICEMBRE',
    title: 'Pop Spicy OMAGGIO',
    titleEn: 'FREE Pop Spicy',
    description: 'Speciale Santa Lucia: se prendi un panino hai Pop Chicken Spicy 6PZ in OMAGGIO!',
    descriptionEn: 'Order any burger and get Pop Chicken Spicy 6PC FREE!',
    promoCode: 'AVVENTO13',
    discountType: 'free_item_with_req',
    discountValue: 0,
    minOrder: 0,
    targetProductIds: ['pop-chicken-spicy'],
    requiredCategory: 'burgers_or_combo',
    timeWindow: 'all',
    highlight: true,
  },
  {
    day: 14,
    badge: '14 DICEMBRE',
    title: 'Smoke a 6€',
    titleEn: 'Smoke Burger €6',
    description: "Solo il 14 Dicembre: Nip's Smash Smoke in offerta a 6€.",
    descriptionEn: "Dec 14 only: Nip's Smash Smoke on promo for €6.",
    promoCode: 'AVVENTO14',
    discountType: 'fixed_item_price',
    discountValue: 6,
    minOrder: 0,
    targetProductIds: ['nip-smash-smoke'],
    targetPrice: 6,
    timeWindow: 'all',
  },
  {
    day: 15,
    badge: '15 DICEMBRE',
    title: 'Sweet Fries OMAGGIO',
    titleEn: 'FREE Sweet Fries',
    description: 'Se prendi un panino ricevi le Sweet Potato Fries in OMAGGIO!',
    descriptionEn: 'Order any burger and get Sweet Potato Fries for FREE!',
    promoCode: 'AVVENTO15',
    discountType: 'free_item_with_req',
    discountValue: 0,
    minOrder: 0,
    targetProductIds: ['sweet-potato-fries'],
    requiredCategory: 'burgers_or_combo',
    timeWindow: 'all',
  },
  {
    day: 16,
    badge: '16 DICEMBRE',
    title: 'Truffle a 8€',
    titleEn: 'Double Truffle €8',
    description: "Solo il 16 Dicembre: Nip's Double Truffle al prezzo speciale di 8€.",
    descriptionEn: "Dec 16 only: Nip's Double Truffle for just €8.",
    promoCode: 'AVVENTO16',
    discountType: 'fixed_item_price',
    discountValue: 8,
    minOrder: 0,
    targetProductIds: ['nip-double-truffle'],
    targetPrice: 8,
    timeWindow: 'all',
  },
  {
    day: 17,
    badge: '17 DICEMBRE',
    title: 'Special a 10€',
    titleEn: 'Nip Special €10',
    description: "Solo il 17 Dicembre: Nip's Smash Special in offerta speciale a 10€.",
    descriptionEn: "Dec 17 only: Nip's Smash Special for just €10.",
    promoCode: 'AVVENTO17',
    discountType: 'fixed_item_price',
    discountValue: 10,
    minOrder: 0,
    targetProductIds: ['nip-smash-special'],
    targetPrice: 10,
    timeWindow: 'all',
  },
  {
    day: 18,
    badge: '18 DICEMBRE',
    title: 'Nuggets 6 pz a 3€',
    titleEn: 'Nuggets 6 pc €3',
    description: 'Solo il 18 Dicembre: Chicken Nuggets 6PZ croccanti a soli 3€!',
    descriptionEn: 'Dec 18 only: Crispy Chicken Nuggets 6PC for just €3!',
    promoCode: 'AVVENTO18',
    discountType: 'fixed_item_price',
    discountValue: 3,
    minOrder: 0,
    targetProductIds: ['chicken-nuggets'],
    targetPrice: 3,
    timeWindow: 'all',
  },
  {
    day: 19,
    badge: '19 DICEMBRE',
    title: 'Smashed Potatoes a 5€',
    titleEn: 'Smashed Potatoes €5',
    description: 'Solo il 19 Dicembre: Smashed Potatoes piastrate a soli 5€.',
    descriptionEn: 'Dec 19 only: Griddled Smashed Potatoes for only €5.',
    promoCode: 'AVVENTO19',
    discountType: 'fixed_item_price',
    discountValue: 5,
    minOrder: 0,
    targetProductIds: ['smashed-potatoes'],
    targetPrice: 5,
    timeWindow: 'all',
  },
  {
    day: 20,
    badge: '20 DICEMBRE',
    title: 'Jalapeno Bites a 2€',
    titleEn: 'Jalapeno Bites €2',
    description: 'Solo il 20 Dicembre: Jalapeno Bites filanti a soli 2€!',
    descriptionEn: 'Dec 20 only: Crispy Jalapeno Bites for just €2!',
    promoCode: 'AVVENTO20',
    discountType: 'fixed_item_price',
    discountValue: 2,
    minOrder: 0,
    targetProductIds: ['jalapeno-bites'],
    targetPrice: 2,
    timeWindow: 'all',
  },
  {
    day: 21,
    badge: '21 DICEMBRE',
    title: 'Nutella Bun OMAGGIO',
    titleEn: 'FREE Nutella Bun',
    description: 'Se prendi un Menù Combo ricevi il Bun Nutella in OMAGGIO!',
    descriptionEn: 'Order any Combo Meal and get a Bun Nutella for FREE!',
    promoCode: 'AVVENTO21',
    discountType: 'free_item_with_req',
    discountValue: 0,
    minOrder: 0,
    targetProductIds: ['bun-nutella'],
    requiredCategory: 'combo',
    timeWindow: 'all',
  },
  {
    day: 22,
    badge: '22 DICEMBRE',
    title: 'Classic a 5€',
    titleEn: 'Classic Burger €5',
    description: "Solo il 22 Dicembre: Nip's Classic Smash al prezzo natalizio di 5€.",
    descriptionEn: "Dec 22 only: Nip's Classic Smash for €5.",
    promoCode: 'AVVENTO22',
    discountType: 'fixed_item_price',
    discountValue: 5,
    minOrder: 0,
    targetProductIds: ['nip-classic-smash'],
    targetPrice: 5,
    timeWindow: 'all',
  },
  {
    day: 23,
    badge: '23 DICEMBRE',
    title: 'Chicken a 6€',
    titleEn: 'Chicken Burger €6',
    description: "Antivigilia da Nip: Nip's Smash Chicken in promo a 6€!",
    descriptionEn: "Pre-Eve deal: Nip's Smash Chicken for €6!",
    promoCode: 'AVVENTO23',
    discountType: 'fixed_item_price',
    discountValue: 6,
    minOrder: 0,
    targetProductIds: ['nip-smash-chicken'],
    targetPrice: 6,
    timeWindow: 'all',
  },
  {
    day: 24,
    badge: '24 DIC • A PRANZO',
    title: 'Tutti i menù a 10€',
    titleEn: 'All Combos €10 (Lunch)',
    description: 'Vigilia di Natale A PRANZO (fino alle 16:00): tutti i Menù Combo a soli 10€!',
    descriptionEn: 'Christmas Eve LUNCH (until 16:00): all Combo Meals for just €10!',
    promoCode: 'AVVENTO24',
    discountType: 'combo_all_fixed_price',
    discountValue: 10,
    minOrder: 0,
    targetCategory: 'combo',
    targetPrice: 10,
    timeWindow: 'lunch',
    highlight: true,
  },
  {
    day: 25,
    badge: '25 DIC • SERA',
    title: 'Vice City Menù a 15€',
    titleEn: 'Vice City Combo €15 (Dinner)',
    description: 'Natale SERA (dalle 18:00): il Menu GTA Nip Vice City a soli 15€ invece di 20€!',
    descriptionEn: 'Christmas NIGHT (from 18:00): GTA Nip Vice City Combo for €15 instead of €20!',
    promoCode: 'AVVENTO25',
    discountType: 'fixed_item_price',
    discountValue: 15,
    minOrder: 0,
    targetProductIds: ['menu-gta-nip'],
    targetPrice: 15,
    timeWindow: 'evening',
    highlight: true,
  },
];

export const DEFAULT_ADVENT_CALENDAR_CONFIG: AdventCalendarConfig = {
  enabled: true,
  eyebrow: 'SPECIALE DICEMBRE • 1 – 25 DICEMBRE',
  title: "Il Calendario dell'Avvento di Nip",
  subtitle: 'Ogni giorno fino a Natale una promo speciale per te! Le caselle seguono l’orario ufficiale italiano del server.',
  offers: DEFAULT_ADVENT_OFFERS,
};

export function normalizeAdventCalendarConfig(raw: unknown): AdventCalendarConfig {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, any>) : {};
  const rawOffers = Array.isArray(src.offers) ? src.offers : [];

  const allowedTypes: AdventDiscountType[] = [
    'fixed_item_price',
    'free_item_with_req',
    'combo_all_fixed_price',
    'percent',
    'fixed',
    'free_delivery',
  ];

  const offers: AdventOffer[] = DEFAULT_ADVENT_OFFERS.map((def) => {
    const found = rawOffers.find((o: any) => Number(o?.day) === def.day);
    if (
      !found ||
      typeof found !== 'object' ||
      found.sealed === true ||
      (!found.promoCode && found.title === 'Sorpresa Segreta')
    ) {
      return { ...def };
    }
    const rawType = String(found.discountType || def.discountType) as AdventDiscountType;
    const discountType: AdventDiscountType = allowedTypes.includes(rawType) ? rawType : def.discountType;

    let discountValue = Number(found.discountValue ?? def.discountValue);
    if (!Number.isFinite(discountValue) || discountValue < 0) discountValue = def.discountValue;
    if (discountType === 'percent') discountValue = Math.min(60, Math.round(discountValue));
    if (discountType === 'fixed' || discountType === 'fixed_item_price' || discountType === 'combo_all_fixed_price') {
      discountValue = Math.min(50, Math.round(discountValue * 100) / 100);
    }
    if (discountType === 'free_delivery' || discountType === 'free_item_with_req') discountValue = 0;

    let targetPrice = Number(found.targetPrice ?? def.targetPrice ?? discountValue);
    if (!Number.isFinite(targetPrice) || targetPrice < 0) targetPrice = def.targetPrice ?? 0;
    targetPrice = Math.min(50, Math.round(targetPrice * 100) / 100);

    let minOrder = Number(found.minOrder ?? def.minOrder);
    if (!Number.isFinite(minOrder) || minOrder < 0) minOrder = 0;
    minOrder = Math.min(200, Math.round(minOrder * 100) / 100);

    const promoRaw = String(found.promoCode || def.promoCode)
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 24);

    const rawWin = String(found.timeWindow || def.timeWindow || 'all');
    const timeWindow: AdventTimeWindow =
      rawWin === 'lunch' || rawWin === 'evening' ? rawWin : 'all';

    const customTitle = String(found.title || '').replace(/[<>]/g, '').slice(0, 80);
    const title = customTitle || def.title;
    const rawTitleEn = typeof found.titleEn === 'string' ? found.titleEn.replace(/[<>]/g, '').slice(0, 80) : undefined;
    const titleEn =
      title !== def.title
        ? rawTitleEn && rawTitleEn !== def.titleEn
          ? rawTitleEn
          : ''
        : rawTitleEn !== undefined
          ? rawTitleEn
          : def.titleEn;

    const customDescription = String(found.description || '').replace(/[<>]/g, '').slice(0, 240);
    const description = customDescription || def.description;
    const rawDescEn =
      typeof found.descriptionEn === 'string' ? found.descriptionEn.replace(/[<>]/g, '').slice(0, 240) : undefined;
    const descriptionEn =
      description !== def.description
        ? rawDescEn && rawDescEn !== def.descriptionEn
          ? rawDescEn
          : ''
        : rawDescEn !== undefined
          ? rawDescEn
          : def.descriptionEn;

    return {
      day: def.day,
      badge: String(found.badge || def.badge).replace(/[<>]/g, '').slice(0, 32),
      title,
      titleEn,
      description,
      descriptionEn,
      promoCode: promoRaw || def.promoCode,
      discountType,
      discountValue,
      minOrder,
      targetProductIds: Array.isArray(found.targetProductIds) ? found.targetProductIds.map(String) : def.targetProductIds,
      targetCategory: found.targetCategory ? String(found.targetCategory) : def.targetCategory,
      requiredCategory: found.requiredCategory ? String(found.requiredCategory) : def.requiredCategory,
      targetPrice,
      timeWindow,
      highlight: Boolean(found.highlight ?? def.highlight),
    };
  });

  return {
    enabled: src.enabled !== false,
    eyebrow: String(src.eyebrow || DEFAULT_ADVENT_CALENDAR_CONFIG.eyebrow).replace(/[<>]/g, '').slice(0, 80),
    eyebrowEn: typeof src.eyebrowEn === 'string' ? src.eyebrowEn.replace(/[<>]/g, '').slice(0, 80) : '',
    title: String(src.title || DEFAULT_ADVENT_CALENDAR_CONFIG.title).replace(/[<>]/g, '').slice(0, 80),
    titleEn: typeof src.titleEn === 'string' ? src.titleEn.replace(/[<>]/g, '').slice(0, 80) : '',
    subtitle: String(src.subtitle || DEFAULT_ADVENT_CALENDAR_CONFIG.subtitle).replace(/[<>]/g, '').slice(0, 240),
    subtitleEn: typeof src.subtitleEn === 'string' ? src.subtitleEn.replace(/[<>]/g, '').slice(0, 240) : '',
    offers,
  };
}

export function getServerAdventTimeSnapshot(now: Date = new Date()) {
  const rome = getRomeNow(now);
  const [yrStr, moStr, daStr] = rome.dateStr.split('-');
  return {
    serverUtcMs: now.getTime(),
    year: Number(yrStr),
    month: Number(moStr),
    day: Number(daStr),
    minutesOfDay: rome.totalMinutes,
  };
}

// Security hardening: public clients never see future offer details, and NEVER receive codes for past or future days
export function redactAdventConfigForPublic(
  rawConfig: unknown,
  now: Date = new Date(),
  includeFutureCodes = false
): AdventCalendarConfig {
  const cfg = normalizeAdventCalendarConfig(rawConfig);
  if (includeFutureCodes) return cfg;

  const snap = getServerAdventTimeSnapshot(now);
  return {
    ...cfg,
    offers: cfg.offers.map((offer) => {
      const isToday = snap.month === 12 && offer.day === snap.day;
      if (isToday) return offer;
      const isPast = snap.month === 12 && offer.day < snap.day;
      if (isPast) {
        return {
          ...offer,
          promoCode: '',
        };
      }
      return {
        day: offer.day,
        badge: `${offer.day} DICEMBRE`,
        title: 'Sorpresa Segreta',
        titleEn: 'Secret Surprise',
        description: `Questa offerta è segreta e si sbloccherà il ${offer.day} Dicembre secondo l'orario italiano del server.`,
        descriptionEn: `This offer is secret and unlocks on December ${offer.day} (Italian server time).`,
        promoCode: '',
        discountType: 'fixed',
        discountValue: 0,
        minOrder: 0,
        targetProductIds: [],
        targetCategory: undefined,
        requiredCategory: undefined,
        targetPrice: 0,
        timeWindow: 'all',
        highlight: false,
        sealed: true,
      };
    }),
  };
}

function parseSlotStartMinutes(scheduledSlot?: string | null): number | null {
  const m = String(scheduledSlot || '').trim().match(/^(\d{2}):(\d{2})/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

function itemMatchesRequirement(item: AdventEvaluatedCartItem, reqCat: string): boolean {
  if (reqCat === 'combo') return item.category === 'combo';
  if (reqCat === 'burgers') return item.category === 'burgers';
  if (reqCat === 'burgers_or_combo') return item.category === 'burgers' || item.category === 'combo';
  return true;
}

function itemMatchesTarget(item: AdventEvaluatedCartItem, offer: AdventOffer): boolean {
  if (Array.isArray(offer.targetProductIds) && offer.targetProductIds.length > 0) {
    return offer.targetProductIds.includes(item.id);
  }
  if (offer.targetCategory) {
    return item.category === offer.targetCategory;
  }
  return false;
}

export function resolveActiveAdventOffer(
  rawConfig: unknown,
  rawPromoCode: unknown,
  evaluatedItems: AdventEvaluatedCartItem[],
  subtotal: number,
  orderType: 'asporto' | 'domicilio',
  scheduledSlot?: string | null,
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
    return { applied: false, error: "Calendario dell'Avvento attualmente non attivo." };
  }

  // Always enforce authoritative server clock in Europe/Rome regardless of client clock/timezone
  const snap = getServerAdventTimeSnapshot(now);
  if (snap.month !== 12 || snap.day < 1 || snap.day > 25) {
    return { applied: false, error: 'I codici Avvento sono validi solo dal 1 al 25 Dicembre (ora italiana).' };
  }

  const todayOffer = cfg.offers.find((o) => o.day === snap.day);
  if (!todayOffer) {
    return { applied: false, error: 'Nessuna offerta Avvento disponibile oggi.' };
  }

  if (code !== todayOffer.promoCode) {
    const matchedOther = cfg.offers.find((o) => o.promoCode === code);
    if (matchedOther && matchedOther.day > snap.day) {
      return {
        applied: false,
        error: `La casella del ${matchedOther.day} Dicembre non è ancora sbloccata (controllo data server).`,
      };
    }
    if (matchedOther && matchedOther.day < snap.day) {
      return {
        applied: false,
        error: `L'offerta del ${matchedOther.day} Dicembre è scaduta e non può più essere utilizzata.`,
      };
    }
    return { applied: false, error: 'Offerta non valida per la data odierna.' };
  }

  // Enforce time window (e.g. Dec 24 lunch <= 16:00, Dec 25 dinner >= 18:00) using server time or scheduled slot
  const checkMins = parseSlotStartMinutes(scheduledSlot) ?? snap.minutesOfDay;
  if (todayOffer.timeWindow === 'lunch' && checkMins >= 16 * 60) {
    return {
      applied: false,
      error: `L'offerta del 24 Dicembre "${todayOffer.title}" è valida solo A PRANZO (fino alle 16:00).`,
    };
  }
  if (todayOffer.timeWindow === 'evening' && checkMins < 18 * 60) {
    return {
      applied: false,
      error: `L'offerta di Natale "${todayOffer.title}" è valida solo la SERA (dalle 18:00 in poi, o prenotando una fascia serale).`,
    };
  }

  if (todayOffer.minOrder > 0 && subtotal < todayOffer.minOrder) {
    return {
      applied: false,
      error: `Il codice ${code} richiede un subtotale minimo di €${todayOffer.minOrder.toFixed(2)}.`,
    };
  }

  if (todayOffer.discountType === 'free_delivery') {
    if (orderType !== 'domicilio') {
      return {
        applied: false,
        error: `Il codice ${code} azzera la consegna: seleziona "Consegna a Domicilio" per applicarlo.`,
      };
    }
    return { applied: true, offer: todayOffer, discount: 0, freeDelivery: true };
  }

  if (todayOffer.discountType === 'percent') {
    const discount = Math.round(subtotal * (todayOffer.discountValue / 100) * 100) / 100;
    return { applied: true, offer: todayOffer, discount, freeDelivery: false };
  }

  if (todayOffer.discountType === 'fixed') {
    const discount = Math.min(subtotal, Math.round(todayOffer.discountValue * 100) / 100);
    return { applied: true, offer: todayOffer, discount, freeDelivery: false };
  }

  if (todayOffer.discountType === 'fixed_item_price') {
    const targetPrice = Math.max(0, Number(todayOffer.targetPrice ?? todayOffer.discountValue ?? 0));
    const matches = evaluatedItems.filter((it) => itemMatchesTarget(it, todayOffer));
    if (matches.length === 0) {
      return {
        applied: false,
        error: `Aggiungi il prodotto dell'offerta di oggi (${todayOffer.title}) al carrello per attivare il prezzo promo!`,
      };
    }
    // Apply promo price on 1 unit (highest base price match) so extras remain priced fairly
    let bestSaving = 0;
    for (const it of matches) {
      const saving = Math.max(0, Math.round((it.basePrice - targetPrice) * 100) / 100);
      if (saving > bestSaving) bestSaving = saving;
    }
    if (bestSaving <= 0) {
      return {
        applied: false,
        error: `Il prodotto in carrello costa già pari o meno del prezzo promo (€${targetPrice.toFixed(2)}).`,
      };
    }
    return { applied: true, offer: todayOffer, discount: Math.min(subtotal, bestSaving), freeDelivery: false };
  }

  if (todayOffer.discountType === 'free_item_with_req') {
    const reqCat = todayOffer.requiredCategory || 'burgers_or_combo';
    const hasQualifying = evaluatedItems.some((it) => itemMatchesRequirement(it, reqCat));
    if (!hasQualifying) {
      return {
        applied: false,
        error: reqCat === 'combo'
          ? `Aggiungi almeno un Menù Combo al carrello per sbloccare "${todayOffer.title}"!`
          : `Aggiungi almeno un panino al carrello per sbloccare "${todayOffer.title}"!`,
      };
    }
    const freeMatches = evaluatedItems.filter((it) => itemMatchesTarget(it, todayOffer));
    if (freeMatches.length === 0) {
      return {
        applied: false,
        error: `Aggiungi anche l'omaggio (${todayOffer.title}) al carrello: verrà azzerato automaticamente!`,
      };
    }
    // Free up to 1 unit (capped cleanly if drink choice)
    let bestFreeVal = 0;
    for (const it of freeMatches) {
      const val = todayOffer.targetCategory === 'drinks'
        ? Math.min(3.5, Math.round(it.basePrice * 100) / 100)
        : Math.round(it.basePrice * 100) / 100;
      if (val > bestFreeVal) bestFreeVal = val;
    }
    return { applied: true, offer: todayOffer, discount: Math.min(subtotal, bestFreeVal), freeDelivery: false };
  }

  if (todayOffer.discountType === 'combo_all_fixed_price') {
    const targetPrice = Math.max(0, Number(todayOffer.targetPrice ?? todayOffer.discountValue ?? 10));
    const comboMatches = evaluatedItems.filter((it) => it.category === 'combo');
    if (comboMatches.length === 0) {
      return {
        applied: false,
        error: `Aggiungi almeno un Menù Combo al carrello per averlo a €${targetPrice.toFixed(2)} (solo a pranzo)!`,
      };
    }
    let totalSaving = 0;
    for (const it of comboMatches) {
      const perUnitSaving = Math.max(0, Math.round((it.basePrice - targetPrice) * 100) / 100);
      totalSaving = Math.round((totalSaving + perUnitSaving * it.quantity) * 100) / 100;
    }
    return { applied: true, offer: todayOffer, discount: Math.min(subtotal, totalSaving), freeDelivery: false };
  }

  return { applied: false, error: 'Tipo offerta non valido.' };
}
