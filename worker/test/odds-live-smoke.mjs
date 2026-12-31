const key = process.env.ODDSPAPI_KEY;
if (!key) {
  console.log("ODDSPAPI_KEY no está configurada; prueba real omitida.");
  process.exit(0);
}
const base = "https://api.oddspapi.io/v4";
async function get(path, params = {}) {
  const url = new URL(base + path);
  for (const [k, v] of Object.entries({ ...params, apiKey: key })) url.searchParams.set(k, String(v));
  const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(15000) });
  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); } catch { throw new Error("Respuesta no JSON del proveedor (" + response.status + ")."); }
  if (!response.ok) {
    const code = data.code || data.errorCode || "HTTP_" + response.status;
    throw new Error("OddsPapi respondió " + code + "; no se imprime la URL ni la clave.");
  }
  return data;
}
const account = await get("/account");
const subscriptions = Array.isArray(account.subscriptions) ? account.subscriptions : [];
const active = subscriptions.find(x => x.is_active) || subscriptions[0] || {};
const allowed = Array.isArray(active.sport_ids) ? active.sport_ids.map(Number) : [];
const entitledBooks = Object.keys(active.bookmakers || {}).sort();
const bookmakerCatalog = await get('/bookmakers');
const catalog = Array.isArray(bookmakerCatalog) ? bookmakerCatalog : (Array.isArray(bookmakerCatalog.bookmakers) ? bookmakerCatalog.bookmakers : []);
const targetNames = ['bet365','winamax'];
const entitledTargets = targetNames.map(name => ({name, entitled: entitledBooks.some(slug => slug.toLowerCase() === name || slug.toLowerCase().startsWith(name + '.'))}));
if (!allowed.length) throw new Error("La cuenta no devolvió sport_ids habilitados.");
const sportsData = await get("/sports", { language: "en" });
const sports = Array.isArray(sportsData) ? sportsData : (Array.isArray(sportsData.sports) ? sportsData.sports : []);
const priority = [15, 11, 10];
const candidates = sports.filter(s => allowed.includes(Number(s.sportId)) && Number.isFinite(Number(s.sportId)));
candidates.sort((a, b) => {
  const ai = priority.indexOf(Number(a.sportId));
  const bi = priority.indexOf(Number(b.sportId));
  return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
});
if (!candidates.length) throw new Error("No hay deportes del plan en el catálogo.");
const from = new Date(Date.now() + 60_000);
const to = new Date(Date.now() + 36 * 60 * 60_000);
const stamp = d => d.toISOString().replace(/\.\d{3}Z$/, "Z");
let selected = null;
for (const sport of candidates.slice(0, 3)) {
  const fixturesData = await get("/fixtures", {
    sportId: sport.sportId,
    from: stamp(from),
    to: stamp(to),
    statusId: 0,
    hasOdds: true,
    language: "en"
  });
  const fixtures = Array.isArray(fixturesData) ? fixturesData : (Array.isArray(fixturesData.fixtures) ? fixturesData.fixtures : []);
  const eligible = fixtures.filter(f => f && f.fixtureId && f.hasOdds === true && Date.parse(f.startTime) > Date.now())
    .sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime));
  if (eligible.length) {
    selected = { sport, fixture: eligible[0], count: eligible.length };
    break;
  }
  await new Promise(resolve => setTimeout(resolve, 750));
}
if (!selected) {
  console.log("API autenticada y catálogo disponible, pero no hay eventos con cuotas en los deportes prioritarios dentro de 36 horas.");
  process.exit(0);
}
const oddsData = await get("/odds", { fixtureId: selected.fixture.fixtureId, language: "en", verbosity: 3 });
const root = Array.isArray(oddsData) ? oddsData[0] : oddsData;
const books = root && root.bookmakerOdds && typeof root.bookmakerOdds === "object" ? root.bookmakerOdds : {};
let activePrices = 0;
const pricesByBook = {};
for (const [bookName, book] of Object.entries(books)) {
  for (const market of Object.values(book?.markets || {})) {
    for (const outcome of Object.values(market?.outcomes || {})) {
      for (const player of Object.values(outcome?.players || {})) {
        if (player?.active === true && Number.isFinite(Number(player.price)) && Number(player.price) > 1) { activePrices++; pricesByBook[bookName] = (pricesByBook[bookName] || 0) + 1; }
      }
    }
  }
}
console.log("ODDSPAPI_SMOKE_OK");
console.log("Deporte: " + (selected.sport.sportName || selected.sport.slug || selected.sport.sportId));
console.log("Eventos próximos con cuotas: " + selected.count);
console.log("Casas autorizadas por la suscripción: " + entitledBooks.length);
console.log("Casas en catálogo: " + catalog.length);
console.log("bet365 / Winamax autorizadas: " + entitledTargets.map(x => x.name + '=' + (x.entitled ? 'sí' : 'no')).join(' · '));
console.log("Casas devueltas en el evento: " + Object.keys(books).length);
console.log("Precios por casa: " + Object.entries(pricesByBook).sort((a,b)=>a[0].localeCompare(b[0])).map(([n,c])=>n + '=' + c).join(', '));
const bySlug = new Map(catalog.map(x => [String(x.slug || '').toLowerCase(), x]));
function rootBook(slug, seen = new Set()) { const key = String(slug || '').toLowerCase(), row = bySlug.get(key); if (!row?.cloneOf) return key; const parent = String(row.cloneOf).toLowerCase(); if (seen.has(parent)) return parent; seen.add(parent); return bySlug.has(parent) ? rootBook(parent, seen) : parent; }
const independentRoots = new Set(Object.keys(books).map(slug => rootBook(slug)));
const clones = catalog.filter(x => x.cloneOf && Object.prototype.hasOwnProperty.call(books, x.slug));
console.log("Fuentes independientes estimadas tras resolver cadenas cloneOf: " + independentRoots.size);
console.log("Clones presentes en el evento: " + (clones.length ? clones.length : 'ninguno'));
console.log("Precios activos válidos: " + activePrices);
console.log("Hora del evento: " + selected.fixture.startTime);
if (!Object.keys(books).length || !activePrices) throw new Error("La API respondió, pero no devolvió precios activos utilizables.");
