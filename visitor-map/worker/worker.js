// Visitor counter for the map on the home page (see ../map.js). Runs on Cloudflare Workers, which tells it
// the country each request comes from, so no location lookup is needed.
//
//   POST /   counts a visit, then answers like GET
//   GET  /   { since: "2027-01-01", total: 12, places: { SG: 7, US: 5 } }
//
// It stores the number of visits per day and country, and nothing else: no IP addresses, no browser details.
import { DurableObject } from "cloudflare:workers";

const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse/i;
const PER_IP = 20;  // most visits counted from one address while the counter is awake, against spam

export class Counter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS daily (day TEXT, place TEXT, n INTEGER, PRIMARY KEY (day, place)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS totals (place TEXT PRIMARY KEY, n INTEGER) WITHOUT ROWID;`);
    this.seen = new Map();  // address -> visits; in memory only, gone when the counter goes idle
  }

  hit(place, ip) {
    const n = (this.seen.get(ip) || 0) + 1;
    if (n > PER_IP) return;
    this.seen.set(ip, n);
    const day = new Date().toISOString().slice(0, 10);
    this.sql.exec("INSERT INTO daily VALUES (?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1", day, place);
    this.sql.exec("INSERT INTO totals VALUES (?, 1) ON CONFLICT DO UPDATE SET n = n + 1", place);
  }

  read() {
    const rows = this.sql.exec("SELECT place, n FROM totals ORDER BY n DESC, place").toArray();
    const first = this.sql.exec("SELECT day FROM daily ORDER BY day LIMIT 1").toArray()[0];
    return {
      since: first ? first.day : null,
      total: rows.reduce((sum, r) => sum + r.n, 0),
      places: Object.fromEntries(rows.map((r) => [r.place, r.n])),
    };
  }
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
      // two characters: a country code, T1 for the Tor network, XX when unknown
      const place = (request.cf && request.cf.country) || "XX";
      await counter.hit(place, request.headers.get("CF-Connecting-IP") || "");
    }
    return Response.json(await counter.read(), { headers });
  },
};
