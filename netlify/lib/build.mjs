// Builds one compact schedule snapshot from the public endpoints that starcineplex.com itself uses.
export const API = 'https://api.kichole.com';
export const ORG = '0ab00001-0000-0000-0000-000000000001';
// Venue slug -> branch index used by the site's map (same order as BR in the page)
export const VENUES = ['centrepoint-uttara', 'sony-square', 'sks-tower', 'bangladesh-military-museum', 'bashundhara-city', 'shimanto-shambhar', 'shimanto-tower-narayanganj', 'bali-arcade', 'finlay-square-chattogram'];
const CAT = { premium: 'Premium', regular: 'Regular', 'semi-recliner': 'Semi Recliner', vip: 'VIP', recliner: 'Recliner', royal: 'Royal', lounger: 'Lounger' };
export const catName = (c) => CAT[c] || (c ? c[0].toUpperCase() + c.slice(1) : 'Standard');

async function pool(items, n, fn) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } }));
  return out;
}

export async function build(getJson, cachedMaps = {}) {
  const [shows, movies, venues, halls] = await Promise.all([
    getJson(API + '/inventory/api/shows'), getJson(API + '/catalog/api/movies'), getJson(API + '/catalog/api/venues'), getJson(API + '/catalog/api/halls')
  ]);
  const mine = shows.filter((s) => s.ownerOrgId === ORG && s.status === 'Selling');
  if (!mine.length) throw new Error('no shows returned');
  const vIdx = {}; venues.forEach((v) => { const b = VENUES.indexOf(v.slug); if (b > -1) vIdx[v.id] = b; });
  const mv = {}; movies.forEach((m) => { mv[m.id] = m; });
  const hl = {}; halls.forEach((h) => { hl[h.id] = { name: (h.name && h.name.en) || 'Hall', tier: h.tier || '' }; });

  // seat layouts (rarely change, reuse cached copies)
  const mapIds = [...new Set(mine.map((s) => s.seatMapId))];
  const maps = {};
  await pool(mapIds, 8, async (id) => {
    if (cachedMaps[id]) { maps[id] = cachedMaps[id]; return; }
    const sm = await getJson(API + '/inventory/api/seat-maps/' + id);
    const o = sm.orientation || {}, rows = [];
    let maxCol = 0;
    sm.sections.forEach((sec) => sec.rows.forEach((r) => r.seats.forEach((q) => { maxCol = Math.max(maxCol, q.column + (q.width || 1) - 1); })));
    sm.sections.forEach((sec) => sec.rows.forEach((r) => rows.push({ i: r.rowIndex, label: r.rowLabel, cat: sec.category || 'premium', price: sec.price,
      seats: r.seats.map((q) => [o.reverseColumnOrder ? maxCol + 1 - q.column - ((q.width || 1) - 1) : q.column, q.label]).sort((a, b) => a[0] - b[0]) })));
    rows.sort((a, b) => a.i - b.i); if (o.reverseRowOrder) rows.reverse();
    maps[id] = { cols: maxCol, rows: rows.map((r) => ({ label: r.label, cat: r.cat, price: r.price, seats: r.seats })) };
  });

  // booked seats per show
  const sold = await pool(mine, 16, async (s) => {
    try {
      const a = await getJson(API + '/inventory/api/shows/' + s.id + '/availability');
      return a.seats.filter((q) => q.status !== 'Available').map((q) => q.label);
    } catch (e) { return null; }
  });

  const out = mine.filter((s) => vIdx[s.venueId] !== undefined).map((s) => {
    const k = mine.indexOf(s), m = mv[s.movieId] || {};
    const price = {}; (s.pricing || []).forEach((p) => { price[p.category] = Math.round(p.price / 100); });
    return { b: vIdx[s.venueId], d: s.date, t: s.time, title: (m.title && m.title.en) || 'Untitled', mins: s.runtimeMinutes || m.duration || 120,
      fmt: s.format || '2D', hall: s.hallId, map: s.seatMapId, price, sold: sold[k] || [] };
  });
  return {
    updatedAt: new Date().toISOString(), days: [...new Set(out.map((s) => s.d))].sort(),
    halls: hl, maps, shows: out, failedSeatReads: sold.filter((x) => x === null).length
  };
}
