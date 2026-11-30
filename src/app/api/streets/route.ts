import { NextRequest } from 'next/server';
import { jsonNoStore } from '@/lib/api-helpers';
import { DELIVERY_ZONES, normalizeStoreId } from '@/lib/store-schedules';

export const dynamic = 'force-dynamic';

const STORE_GEO: Record<
  string,
  { city: string; altCities: string[]; lat: number; lon: number; defaultCap: string }
> = {
  catania: {
    city: 'Catania',
    altCities: ['catania'],
    lat: 37.5079,
    lon: 15.083,
    defaultCap: '95124',
  },
  'sant-agata': {
    city: "Sant'Agata li Battiati",
    altCities: ['battiati', 'san giovanni la punta', 'gravina', 'tremestieri'],
    lat: 37.559,
    lon: 15.0815,
    defaultCap: '95030',
  },
  ortigia: {
    city: 'Siracusa',
    altCities: ['siracusa', 'ortigia'],
    lat: 37.06,
    lon: 15.293,
    defaultCap: '96100',
  },
  messina: {
    city: 'Messina',
    altCities: ['messina'],
    lat: 38.1938,
    lon: 15.554,
    defaultCap: '98122',
  },
  bologna: {
    city: 'Bologna',
    altCities: ['bologna'],
    lat: 44.4949,
    lon: 11.3426,
    defaultCap: '40121',
  },
  milano: {
    city: 'Milano',
    altCities: ['milano', 'milan'],
    lat: 45.4642,
    lon: 9.19,
    defaultCap: '20123',
  },
};

interface StreetSuggestion {
  street: string;
  cap: string;
  city: string;
}

export async function GET(req: NextRequest) {
  const storeId = normalizeStoreId(req.nextUrl.searchParams.get('store_id') || 'catania');
  const q = String(req.nextUrl.searchParams.get('q') || '').trim();
  const geo = STORE_GEO[storeId] || STORE_GEO.catania;
  const validCaps = new Set(DELIVERY_ZONES[storeId]?.validCaps || []);

  if (q.length < 2) {
    return jsonNoStore({ success: true, suggestions: [] });
  }

  try {
    const queryStr = `${q}, ${geo.city}, Italia`;
    const url =
      `https://photon.komoot.io/api/?q=${encodeURIComponent(queryStr)}` +
      `&lat=${geo.lat}&lon=${geo.lon}&limit=12&lang=it`;

    const res = await fetch(url, {
      headers: { 'User-Agent': 'NipBurgerApp/2.0' },
      signal: AbortSignal.timeout(3000),
    });

    if (!res.ok) {
      return jsonNoStore({ success: true, suggestions: [] });
    }

    const data = (await res.json()) as { features?: any[] };
    const features = Array.isArray(data.features) ? data.features : [];
    const seen = new Set<string>();
    const suggestions: StreetSuggestion[] = [];

    for (const f of features) {
      const props = f?.properties || {};
      const countryCode = String(props.countrycode || '').toUpperCase();
      if (countryCode && countryCode !== 'IT') continue;

      const streetName = String(
        props.street || (props.osm_key === 'highway' ? props.name : '') || ''
      ).trim();
      if (!streetName) continue;

      const cityName = String(props.city || props.town || props.village || props.county || '').trim();
      const cityLower = cityName.toLowerCase();
      const postcode = String(props.postcode || '').trim();

      const cityMatches =
        !cityLower ||
        geo.altCities.some((c) => cityLower.includes(c)) ||
        (postcode && validCaps.has(postcode));
      if (!cityMatches) continue;

      const dedupeKey = `${streetName.toLowerCase()}|${postcode}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      suggestions.push({
        street: streetName,
        cap: postcode || geo.defaultCap,
        city: cityName || geo.city,
      });

      if (suggestions.length >= 8) break;
    }

    return jsonNoStore({ success: true, suggestions });
  } catch {
    return jsonNoStore({ success: true, suggestions: [] });
  }
}
