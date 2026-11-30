import dns from 'dns/promises';

export const MAX_ORDERS_PER_SLOT = 8;

export interface StoreScheduleConfig {
  name: string;
  wip: boolean;
  deliveryCutoff: number | null; // minutes from midnight (e.g. 23*60)
  windowsByDay: Record<number, Array<[number, number]>>; // 0=Sunday..6=Saturday
}

const WEEK_EVERY_DAY_11_23: Record<number, Array<[number, number]>> = {
  0: [[11 * 60, 23 * 60]],
  1: [[11 * 60, 23 * 60]],
  2: [[11 * 60, 23 * 60]],
  3: [[11 * 60, 23 * 60]],
  4: [[11 * 60, 23 * 60]],
  5: [[11 * 60, 23 * 60]],
  6: [[11 * 60, 23 * 60]],
};

export const STORE_SCHEDULES: Record<string, StoreScheduleConfig> = {
  milano: {
    name: 'Milano',
    wip: false,
    deliveryCutoff: 22 * 60 + 30,
    windowsByDay: WEEK_EVERY_DAY_11_23,
  },
  bologna: {
    name: 'Bologna',
    wip: false,
    deliveryCutoff: 23 * 60,
    windowsByDay: {
      0: [[19 * 60, 24 * 60 + 30]],
      1: [[12 * 60, 15 * 60 + 30], [19 * 60, 23 * 60 + 30]],
      2: [[12 * 60, 15 * 60 + 30], [19 * 60, 23 * 60 + 30]],
      3: [[12 * 60, 15 * 60 + 30], [19 * 60, 23 * 60 + 30]],
      4: [[12 * 60, 15 * 60 + 30], [19 * 60, 23 * 60 + 30]],
      5: [[12 * 60, 15 * 60 + 30], [19 * 60, 24 * 60 + 30]],
      6: [[12 * 60, 15 * 60 + 30], [19 * 60, 24 * 60 + 30]],
    },
  },
  messina: {
    name: 'Messina',
    wip: false,
    deliveryCutoff: 23 * 60,
    windowsByDay: {
      0: [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
      1: [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
      2: [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
      3: [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
      4: [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
      5: [[12 * 60, 15 * 60], [19 * 60, 28 * 60]],
      6: [[12 * 60, 15 * 60], [19 * 60, 28 * 60]],
    },
  },
  ortigia: {
    name: 'Ortigia, Siracusa',
    wip: true,
    deliveryCutoff: null,
    windowsByDay: {},
  },
  'sant-agata': {
    name: "Sant'Agata li Battiati",
    wip: false,
    deliveryCutoff: 23 * 60,
    windowsByDay: {
      0: [[19 * 60, 23 * 60 + 30]],
      1: [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
      2: [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
      3: [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
      4: [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
      5: [[12 * 60, 15 * 60], [19 * 60, 24 * 60]],
      6: [[12 * 60, 15 * 60], [19 * 60, 24 * 60]],
    },
  },
  catania: {
    name: 'Catania',
    wip: false,
    deliveryCutoff: 23 * 60,
    windowsByDay: {
      0: [[19 * 60, 23 * 60 + 15]],
      1: [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 15]],
      2: [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 15]],
      3: [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 15]],
      4: [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 15]],
      5: [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
      6: [[12 * 60, 15 * 60], [19 * 60, 23 * 60 + 30]],
    },
  },
};

export const DELIVERY_ZONES: Record<string, { maxKm: number; validCaps: string[] }> = {
  catania: { maxKm: 5.0, validCaps: ['95121', '95122', '95123', '95124', '95125', '95126', '95127', '95128', '95129', '95131'] },
  'sant-agata': { maxKm: 5.0, validCaps: ['95030', '95027', '95037', '95041', '95039'] },
  ortigia: { maxKm: 5.0, validCaps: ['96100'] },
  messina: { maxKm: 5.0, validCaps: ['98121', '98122', '98123', '98124', '98125'] },
  bologna: { maxKm: 5.0, validCaps: ['40121', '40122', '40123', '40124', '40125', '40126', '40131', '40134'] },
  milano: { maxKm: 5.0, validCaps: ['20121', '20122', '20123', '20124', '20135', '20136', '20144', '20145'] },
};

export const STORE_MULTIPLIERS: Record<string, number> = {
  catania: 1.0,
  'sant-agata': 1.0,
  ortigia: 1.0,
  messina: 1.0,
  bologna: 1.0,
  milano: 1.0,
};

function hasSequentialRun(digits: string, minRun = 7): boolean {
  if (digits.length < minRun) return false;
  let asc = 1;
  let desc = 1;
  for (let i = 1; i < digits.length; i++) {
    const prev = digits.charCodeAt(i - 1);
    const curr = digits.charCodeAt(i);
    asc = curr === prev + 1 ? asc + 1 : 1;
    desc = curr === prev - 1 ? desc + 1 : 1;
    if (asc >= minRun || desc >= minRun) return true;
  }
  return false;
}

export function validatePhoneNumber(
  rawPhone: string | null | undefined
): { valid: true; normalized: string } | { valid: false; error: string } {
  const input = String(rawPhone || '').trim();
  if (!input) {
    return { valid: false, error: 'Telefono cliente obbligatorio' };
  }
  if (/[a-zA-Z]/.test(input) || /[^0-9+\s\-().]/.test(input)) {
    return {
      valid: false,
      error: 'Il numero di telefono può contenere solo cifre, spazi, trattini e il prefisso +.',
    };
  }

  let compact = input.replace(/[\s\-().]/g, '');
  if (compact.startsWith('00')) {
    compact = '+' + compact.slice(2);
  }
  if ((compact.match(/\+/g) || []).length > 1 || (compact.includes('+') && !compact.startsWith('+'))) {
    return { valid: false, error: 'Formato prefisso internazionale non valido.' };
  }

  let localDigits = '';
  let normalized = '';

  if (compact.startsWith('+')) {
    const allDigits = compact.slice(1);
    if (!/^[1-9]\d{7,14}$/.test(allDigits)) {
      return {
        valid: false,
        error: 'Numero internazionale non valido (usa es. +39 347 1234567).',
      };
    }
    if (allDigits.startsWith('39')) {
      localDigits = allDigits.slice(2);
      const isItMobile = /^3[1-9]\d{7,8}$/.test(localDigits);
      const isItLandline = /^0\d{5,10}$/.test(localDigits);
      if (!isItMobile && !isItLandline) {
        return {
          valid: false,
          error: 'Numero italiano non valido: inserisci un cellulare (es. +39 347...) o fisso valido.',
        };
      }
      normalized = `+39 ${localDigits}`;
    } else {
      localDigits = allDigits;
      normalized = `+${allDigits}`;
    }
  } else {
    localDigits = compact;
    const isItMobile = /^3[1-9]\d{7,8}$/.test(localDigits);
    const isItLandline = /^0\d{5,10}$/.test(localDigits);
    if (!isItMobile && !isItLandline) {
      return {
        valid: false,
        error: 'Inserisci un numero di telefono italiano valido (es. 347 1234567 oppure +39 347...).',
      };
    }
    normalized = `+39 ${localDigits}`;
  }

  // Anti-fake / anti-garbage checks
  if (new Set(localDigits).size <= 1 || /(.)\1{6,}/.test(localDigits) || hasSequentialRun(localDigits, 7)) {
    return {
      valid: false,
      error: 'Inserisci un numero di telefono reale (no cifre tutte uguali o sequenze fittizie).',
    };
  }

  return { valid: true, normalized };
}

const COMMON_EMAIL_DOMAIN_TYPOS: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmail.it': 'gmail.com',
  'gmail.con': 'gmail.com',
  'hotmal.com': 'hotmail.com',
  'hotmial.com': 'hotmail.com',
  'hotmail.con': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'yaho.com': 'yahoo.com',
  'yaho.it': 'yahoo.it',
  'libero.con': 'libero.it',
};

export async function validateEmailAddress(
  rawEmail: string | null | undefined,
  options?: { checkMx?: boolean }
): Promise<{ valid: true; normalized: string } | { valid: false; error: string }> {
  const email = String(rawEmail || '').trim().toLowerCase();
  if (!email) {
    return { valid: false, error: 'Inserisci un indirizzo email per ricevere la conferma.' };
  }
  if (email.length > 150 || /\s/.test(email) || email.includes('..')) {
    return { valid: false, error: 'Formato email non valido.' };
  }
  const match = email.match(/^([a-z0-9.!#$%&'*+/=?^_`{|}~-]+)@([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/);
  if (!match) {
    return { valid: false, error: 'Inserisci un indirizzo email valido (es. mario@email.it).' };
  }
  const domain = match[2];
  const tld = domain.split('.').pop() || '';
  if (tld.length < 2 || /^\d+$/.test(tld)) {
    return { valid: false, error: 'Dominio email non valido.' };
  }
  if (domain in COMMON_EMAIL_DOMAIN_TYPOS) {
    return {
      valid: false,
      error: `Dominio email sospetto (@${domain}): forse intendevi @${COMMON_EMAIL_DOMAIN_TYPOS[domain]}?`,
    };
  }

  if (options?.checkMx !== false) {
    try {
      const mxPromise = dns.resolveMx(domain);
      const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500));
      const mx = await Promise.race([mxPromise, timeoutPromise]);
      if (mx && mx.length === 0) {
        return {
          valid: false,
          error: `Il dominio email @${domain} non può ricevere posta. Verifica l'indirizzo.`,
        };
      }
    } catch (err: any) {
      const code = String(err?.code || '');
      if (['ENOTFOUND', 'ENODATA', 'ESERVFAIL'].includes(code)) {
        return {
          valid: false,
          error: `Il dominio email @${domain} non esiste o non può ricevere email.`,
        };
      }
      // Transient DNS timeout / offline sandbox: fail open
    }
  }

  return { valid: true, normalized: email };
}

export const MENU_FRIES_OPTIONS: Record<string, number> = {
  Classiche: 0.0,
  Dolci: 1.0,
};

export const MENU_DRINK_OPTIONS: Record<string, number> = {
  'Coca Cola': 0.0,
  'Coca Cola Zero': 0.0,
  Fanta: 0.0,
  Sprite: 0.0,
  'Lemon Soda': 0.0,
  Chinotto: 0.0,
  'Acqua Naturale': 0.0,
  'Acqua Frizzante': 0.0,
  'Birra 33CL': 0.0,
};

export const BURGER_DIET_OPTIONS: Record<string, number> = {
  Classico: 0.0,
  Vegano: 1.5,
  'Senza Glutine': 2.0,
  'Senza Glutine e Vegano': 2.0,
};

export const BURGER_EXTRAS: Record<string, number> = {
  'Fried Eggo': 1.5,
  Jalapenos: 0.5,
  Bacon: 1.0,
  'Bacon Jam': 2.0,
  Onions: 0.5,
  Lettuce: 0.5,
  Tomato: 0.5,
  Pickles: 0.5,
  'Ufo Burger': 2.0,
};

export function normalizeStoreId(storeId: string | null | undefined): string {
  const clean = String(storeId || '').trim();
  return clean === 'santagata' ? 'sant-agata' : clean;
}

export function normalizeSlotLabel(slotStr: string | null | undefined): string {
  return String(slotStr || '').trim().replace(/-/g, '–');
}

export function applyStoreMultiplier(amount: number, mult: number | null | undefined): number {
  const val = Number(amount) || 0;
  if (mult == null || Math.abs(mult - 1.0) < 1e-6) {
    return Math.round(val * 100) / 100;
  }
  return Math.round(val * mult * 10) / 10;
}

export interface RomeNowParts {
  dateStr: string; // YYYY-MM-DD
  weekday: number; // 0=Sunday..6=Saturday
  hours: number;
  minutes: number;
  totalMinutes: number;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function getRomeNow(date: Date = new Date()): RomeNowParts {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Rome',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = dtf.formatToParts(date);
  const lookup: Record<string, string> = {};
  for (const p of parts) {
    lookup[p.type] = p.value;
  }

  const rawHour = Number(lookup.hour || '0');
  const hours = rawHour === 24 ? 0 : rawHour;
  const minutes = Number(lookup.minute || '0');
  const weekday = WEEKDAY_MAP[lookup.weekday || 'Sun'] ?? date.getDay();

  return {
    dateStr: `${lookup.year}-${lookup.month}-${lookup.day}`,
    weekday,
    hours,
    minutes,
    totalMinutes: hours * 60 + minutes,
  };
}

function fmtSchedMin(m: number): string {
  const mm = ((m % 1440) + 1440) % 1440;
  const h = String(Math.floor(mm / 60)).padStart(2, '0');
  const min = String(mm % 60).padStart(2, '0');
  return `${h}:${min}`;
}

export interface StoreOpenStatusResult {
  isOpen: boolean;
  isPickupOpen: boolean;
  isDeliveryOpen: boolean;
  isWip: boolean;
  closesAt?: string;
  deliveryCutoff?: string | null;
  errorMessage?: string;
}

export function getStoreOpenStatus(
  storeId: string,
  orderType: string | null = null,
  date: Date = new Date()
): StoreOpenStatusResult {
  const sid = normalizeStoreId(storeId);
  const cfg = STORE_SCHEDULES[sid];
  if (!cfg) {
    return { isOpen: true, isPickupOpen: true, isDeliveryOpen: true, isWip: false };
  }

  if (cfg.wip) {
    return {
      isOpen: false,
      isPickupOpen: false,
      isDeliveryOpen: false,
      isWip: true,
      errorMessage: `La sede di ${cfg.name} è al momento chiusa (Work in progress per apertura nuova sede).`,
    };
  }

  const rome = getRomeNow(date);
  const wday = rome.weekday;
  const mins = rome.totalMinutes;
  const todayWins = cfg.windowsByDay[wday] || [];
  const prevWday = (wday + 6) % 7;
  const prevWins = cfg.windowsByDay[prevWday] || [];

  const todayMatch = todayWins.find(([s, e]) => mins >= s && mins < e);
  const prevMatch = prevWins.find(([s, e]) => e > 1440 && mins + 1440 >= s && mins + 1440 < e);
  const pickupMatch = todayMatch || prevMatch;
  const isPickupOpen = Boolean(pickupMatch);

  const cutoff = cfg.deliveryCutoff;
  const cutoffLabel = cutoff != null ? fmtSchedMin(cutoff) : null;
  const isDeliveryOpen = Boolean(todayMatch) && (cutoff == null || mins < cutoff);

  if (orderType === 'domicilio') {
    if (isDeliveryOpen && todayMatch) {
      const effectiveClose = cutoff != null ? Math.min(todayMatch[1], cutoff) : todayMatch[1];
      return {
        isOpen: true,
        isPickupOpen: true,
        isDeliveryOpen: true,
        isWip: false,
        closesAt: fmtSchedMin(effectiveClose),
        deliveryCutoff: cutoffLabel,
      };
    }
    if (isPickupOpen && pickupMatch) {
      return {
        isOpen: false,
        isPickupOpen: true,
        isDeliveryOpen: false,
        isWip: false,
        closesAt: fmtSchedMin(pickupMatch[1]),
        deliveryCutoff: cutoffLabel,
        errorMessage: `Le ordinazioni a domicilio con rider per ${cfg.name} sono attive fino alle ${cutoffLabel}. Puoi ancora ordinare con Ritiro in Sede fino alle ${fmtSchedMin(pickupMatch[1])}.`,
      };
    }
  } else if (isPickupOpen && pickupMatch) {
    return {
      isOpen: true,
      isPickupOpen: true,
      isDeliveryOpen,
      isWip: false,
      closesAt: fmtSchedMin(pickupMatch[1]),
      deliveryCutoff: cutoffLabel,
    };
  }

  const nextToday = todayWins.find(([s]) => s > mins);
  let nextMsg = 'Attualmente chiusa';
  if (nextToday) {
    nextMsg = `Riapre oggi alle ${fmtSchedMin(nextToday[0])}`;
  } else {
    const tomorrowWins = cfg.windowsByDay[(wday + 1) % 7] || [];
    if (tomorrowWins.length > 0) {
      nextMsg = `Riapre domani alle ${fmtSchedMin(tomorrowWins[0][0])}`;
    }
  }

  const todayStr =
    todayWins.length === 0
      ? 'Chiuso oggi'
      : todayWins.map(([s, e]) => `${fmtSchedMin(s)}-${fmtSchedMin(e)}`).join(' / ');

  return {
    isOpen: false,
    isPickupOpen: false,
    isDeliveryOpen: false,
    isWip: false,
    deliveryCutoff: cutoffLabel,
    errorMessage: `Ordinazioni attualmente chiuse per ${cfg.name} (Orari di oggi: ${todayStr}). ${nextMsg}.`,
  };
}

export function validTodaySlot(
  storeId: string,
  orderType: string,
  slotStr: string,
  date: Date = new Date()
): boolean {
  const sid = normalizeStoreId(storeId);
  const cfg = STORE_SCHEDULES[sid];
  if (!cfg || cfg.wip) return false;

  const m = String(slotStr || '').trim().match(/^(\d{2}):(\d{2})[–-](\d{2}):(\d{2})$/);
  if (!m) return false;

  const sh = Number(m[1]);
  const sm = Number(m[2]);
  const eh = Number(m[3]);
  const em = Number(m[4]);
  if (sh > 23 || sm >= 60 || eh > 24 || em >= 60) return false;

  const startMin = sh * 60 + sm;
  let endMin = eh * 60 + em;
  if (eh === 0 && em === 0 && startMin > 1380) {
    endMin = 1440;
  }
  if (endMin - startMin !== 15 || startMin % 15 !== 0 || endMin > 1440) {
    return false;
  }

  const rome = getRomeNow(date);
  if (startMin < rome.totalMinutes) {
    return false;
  }

  const todayWins = cfg.windowsByDay[rome.weekday] || [];
  const cutoff = cfg.deliveryCutoff;

  return todayWins.some(([wStart, wEnd]) => {
    let effectiveEnd = Math.min(wEnd, 1440);
    if (orderType === 'domicilio' && cutoff != null) {
      effectiveEnd = Math.min(effectiveEnd, cutoff);
    }
    return startMin >= wStart && endMin <= effectiveEnd;
  });
}
