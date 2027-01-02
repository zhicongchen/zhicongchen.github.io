// Visitor counter for the map on the home page (see ../map.js). Runs on Cloudflare Workers, which attaches
// approximate geolocation to each request (city -> region -> country), so no external lookup is needed.
//
//   POST /   counts a visit, then answers like GET
//   GET  /   {
//              since: "2027-01-01",
//              total: 12,
//              places: { SG: 7, US: 5 },
//              locations: [
//                { key: "us|tx|austin", country: "US", region: "Texas", city: "Austin", lat: 30.3, lon: -97.7, n: 3 },
//                ...
//              ]
//            }
//
// It stores daily and total counts by approximate location (coordinates rounded to 0.1 deg, ~11 km), and
// nothing else: no IP addresses, no browser details.
import { DurableObject } from "cloudflare:workers";

const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse/i;
const PER_IP = 20;  // most visits counted from one address while the counter is awake, against spam
const MAX_LABEL = 80;

const clean = (v) => (typeof v === "string" ? v.replace(/[\x00-\x1f\x7f]/g, " ").trim().slice(0, MAX_LABEL) : "");
const coord = (v, min, max) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return Math.round(n * 10) / 10;
};
const validCountry = (v) => typeof v === "string" && /^[A-Z0-9]{2}$/.test(v);

export class Counter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS daily (day TEXT, place TEXT, n INTEGER, PRIMARY KEY (day, place)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS totals (place TEXT PRIMARY KEY, n INTEGER) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS loc_daily (day TEXT, loc TEXT, n INTEGER, PRIMARY KEY (day, loc)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS loc_totals (
        loc TEXT PRIMARY KEY,
        country TEXT,
        region TEXT,
        city TEXT,
        lat REAL,
        lon REAL,
        n INTEGER
      ) WITHOUT ROWID;`);
    this.seen = new Map();  // address -> visits; in memory only, gone when the counter goes idle
  }

  hit(place, info, ip) {
    const n = (this.seen.get(ip) || 0) + 1;
    if (n > PER_IP) return;
    this.seen.set(ip, n);
    const day = new Date().toISOString().slice(0, 10);
    this.sql.exec("INSERT INTO daily VALUES (?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1", day, place);
    this.sql.exec("INSERT INTO totals VALUES (?, 1) ON CONFLICT DO UPDATE SET n = n + 1", place);
    this.sql.exec("INSERT INTO loc_daily VALUES (?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1", day, info.key);
    this.sql.exec(
      `INSERT INTO loc_totals (loc, country, region, city, lat, lon, n)
       VALUES (?, ?, ?, ?, ?, ?, 1)
       ON CONFLICT(loc) DO UPDATE SET
         region = CASE WHEN loc_totals.region = '' THEN excluded.region ELSE loc_totals.region END,
         lat = COALESCE(loc_totals.lat, excluded.lat),
         lon = COALESCE(loc_totals.lon, excluded.lon),
         n = n + 1`,
      info.key, info.country, info.region, info.city, info.lat, info.lon
    );
  }

  read() {
    const rows = this.sql.exec("SELECT place, n FROM totals ORDER BY n DESC, place").toArray();
    const first = this.sql.exec("SELECT day FROM daily ORDER BY day LIMIT 1").toArray()[0];
    const locRows = this.sql.exec(
      "SELECT loc, country, region, city, lat, lon, n FROM loc_totals ORDER BY n DESC, country, region, city"
    ).toArray();

    // Merge pre-upgrade country-only counts (from totals) into each country's fallback bucket
    // so historical visits stay visible without double-counting.
    const detailedByCountry = new Map();
    const locations = locRows.map((r) => {
      detailedByCountry.set(r.country, (detailedByCountry.get(r.country) || 0) + r.n);
      return {
        key: r.loc,
        country: r.country,
        region: r.region,
        city: r.city,
        lat: r.lat,
        lon: r.lon,
        n: r.n,
      };
    });
    const byKey = new Map(locations.map((l) => [l.key, l]));
    for (const r of rows) {
      const legacy = r.n - (detailedByCountry.get(r.place) || 0);
      if (legacy <= 0) continue;
      const fallbackKey = r.place.toLowerCase();
      const existing = byKey.get(fallbackKey);
      if (existing) {
        existing.n += legacy;
      } else {
        const entry = {
          key: fallbackKey,
          country: r.place,
          region: "",
          city: "",
          lat: null,
          lon: null,
          n: legacy,
        };
        byKey.set(fallbackKey, entry);
        locations.push(entry);
      }
    }
    locations.sort((a, b) => b.n - a.n || a.country.localeCompare(b.country) || a.region.localeCompare(b.region) || a.city.localeCompare(b.city));

    return {
      since: first ? first.day : null,
      total: rows.reduce((sum, r) => sum + r.n, 0),
      places: Object.fromEntries(rows.map((r) => [r.place, r.n])),
      locations,
    };
  }
}

function locationFromCf(cf) {
  const country = validCountry(cf && cf.country) ? cf.country : "XX";
  const special = country === "XX" || country === "T1";
  const city = special ? "" : clean(cf && cf.city);
  const region = special ? "" : clean(cf && cf.region);
  const regionCode = special ? "" : clean(cf && cf.regionCode);

  // Graceful fallback: city -> region -> country
  const hasDetail = Boolean(city || region);
  const key = city
    ? [country, regionCode || region, city].map((s) => s.toLowerCase()).join("|")
    : region
      ? [country, regionCode || region].map((s) => s.toLowerCase()).join("|")
      : country.toLowerCase();

  return {
    key,
    country,
    region: hasDetail ? region : "",
    city,
    lat: hasDetail ? coord(cf && cf.latitude, -90, 90) : null,
    lon: hasDetail ? coord(cf && cf.longitude, -180, 180) : null,
  };
}

export default {
  async fetch(request, env) {
    const headers = { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" };
    if (request.method !== "GET" && request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers });
    }
    if (new URL(request.url).pathname !== "/") return new Response("Not found", { status: 404, headers });

    const counter = env.COUNTER.get(env.COUNTER.idFromName("site"));
    const agent = request.headers.get("User-Agent") || "";
    if (request.method === "POST" && request.headers.get("Origin") === env.SITE && agent && !BOTS.test(agent)) {
      const info = locationFromCf(request.cf);
      await counter.hit(info.country, info, request.headers.get("CF-Connecting-IP") || "");
    }
    return Response.json(await counter.read(), { headers });
  },
};
