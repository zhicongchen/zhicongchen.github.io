// Visitor map: a dot for each approximate visitor location (city -> region -> country), sized by visits.
//
// <div data-visitor-map="address of the counter"> says where the counter in worker/ is deployed. The section
// it is in stays hidden until the counter answers, so the page is unchanged if the address is empty or the
// counter is down. Each browser is counted once a day.
//
// world.json holds the Natural Earth I outline and one point per country (public domain).
(function () {
  var box = document.querySelector("[data-visitor-map]");
  if (!box || !box.dataset.visitorMap) return;
  var section = box.closest("[hidden]"), base = document.currentScript.src;

  var today = new Date().toISOString().slice(0, 10), counted = false;
  try { counted = localStorage.getItem("visit-counted") === today; } catch (e) {}
  var json = function (r) { if (!r.ok) throw new Error(r.status + " " + r.url); return r.json(); };

  // Natural Earth I projection fitted to world.json (rms ~0.5px against small islands/territories).
  var NE_SCALE = 177.61, NE_X0 = 484, NE_Y0 = 248.89;
  var project = function (lat, lon, world) {
    var lam = lon * Math.PI / 180, phi = lat * Math.PI / 180;
    var p2 = phi * phi, p4 = p2 * p2, p6 = p4 * p2;
    var x = lam * (0.870700 - 0.131979 * p2 - 0.013791 * p4 + 0.003971 * p6 * p4 - 0.001529 * p6 * p6);
    var y = phi * (1.007226 + 0.015085 * p2 - 0.044475 * p6 + 0.028874 * p6 * p2 - 0.005916 * p6 * p4);
    var px = Math.min(Math.max(NE_X0 + NE_SCALE * x, 2), world.w - 2);
    var py = Math.min(Math.max(NE_Y0 - NE_SCALE * y, 2), world.h - 2);
    return [px, py];
  };

  Promise.all([
    fetch(box.dataset.visitorMap, { method: counted || navigator.webdriver ? "GET" : "POST" }).then(json).then(function (d) {
      try { localStorage.setItem("visit-counted", today); } catch (e) {}
      return d;
    }),
    fetch(new URL("world.json", base)).then(json),
  ]).then(function (r) { if (r[0].total) draw(r[0], r[1]); })
    .catch(function (e) { console.warn("Visitor map: the visits could not be loaded.", e); });

  var draw = function (data, world) {
    var regionNames = window.Intl && Intl.DisplayNames ? new Intl.DisplayNames("en", { type: "region" }) : null;
    var nameOf = function (code) {
      if (code === "T1") return "Tor network";
      if (code === "XX") return "Unknown";
      try { return regionNames ? regionNames.of(code) : code; } catch (e) { return code; }
    };
    var dedupe = function (parts) {
      var seen = {}, out = [];
      parts.forEach(function (s) {
        if (!s) return;
        var k = s.toLowerCase();
        if (seen[k]) return;
        seen[k] = true;
        out.push(s);
      });
      return out;
    };
    var num = function (n) { return n.toLocaleString("en"); };
    var visits = function (n) { return num(n) + (n === 1 ? " visit" : " visits"); };
    var make = function (tag, cls, text) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text) e.textContent = text;
      return e;
    };
    var svgEl = function (tag, attrs) {
      var e = document.createElementNS("http://www.w3.org/2000/svg", tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      return e;
    };

    // Accept both detailed `locations` and legacy country-only `places` responses.
    var raw = Array.isArray(data.locations)
      ? data.locations
      : Object.keys(data.places || {}).map(function (c) {
          return { key: c.toLowerCase(), country: c, region: "", city: "", lat: null, lon: null, n: data.places[c] };
        });

    var hasDetailByCountry = {};
    raw.forEach(function (r) { if (r.city || r.region) hasDetailByCountry[r.country] = true; });
    var hasAnyDetail = Object.keys(hasDetailByCountry).length > 0;

    // most visits first, so small dots are drawn over large ones
    var places = raw.map(function (r) {
      var countryName = nameOf(r.country);
      var hasDetail = Boolean(r.city || r.region);
      var fullParts = dedupe([r.city, r.region, countryName]);
      var subParts = dedupe([r.city, r.region]);
      var tipName = !hasDetail && hasDetailByCountry[r.country]
        ? countryName + " (location unspecified)"
        : fullParts.join(", ");
      var at = (typeof r.lat === "number" && typeof r.lon === "number")
        ? project(r.lat, r.lon, world)
        : world.pts[r.country];
      return {
        country: r.country,
        countryName: countryName,
        city: r.city || "",
        region: r.region || "",
        hasDetail: hasDetail,
        label: fullParts.join(", "),
        subLabel: hasDetail ? subParts.join(", ") : "Location unspecified",
        name: tipName,
        n: r.n,
        at: at,
      };
    }).sort(function (a, b) { return b.n - a.n || (a.name < b.name ? -1 : 1); });

    var realCountries = {}, realLocs = 0;
    places.forEach(function (p) {
      if (p.country === "T1" || p.country === "XX") return;
      realCountries[p.country] = true;
      realLocs++;
    });
    var countryCount = Object.keys(realCountries).length;
    var since = new Date(data.since + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    var summary = visits(data.total);
    if (countryCount) {
      if (realLocs > countryCount) {
        summary += " from " + num(realLocs) + " locations in " + num(countryCount) + (countryCount === 1 ? " country or region" : " countries and regions");
      } else {
        summary += " from " + num(countryCount) + (countryCount === 1 ? " country or region" : " countries and regions");
      }
    }
    summary += " since " + since + ".";
    section.querySelector("[data-visitor-summary]").textContent = summary;

    /* --- the map --- */
    var wrap = make("div", "vmap-wrap");
    var svg = svgEl("svg", { viewBox: "0 0 " + world.w + " " + world.h, "class": "vmap-svg", role: "img", "aria-label": "World map of visits. " + summary });
    svg.appendChild(svgEl("path", { d: world.path, "class": "vmap-land" }));
    var dots = places.filter(function (p) { return p.at; });
    dots.forEach(function (p) { svg.appendChild(p.dot = svgEl("circle", { cx: p.at[0], cy: p.at[1], "class": "vmap-dot" })); });
    var tip = make("div", "vmap-tip"), tipName = make("span"), tipN = make("strong");
    tip.hidden = true;
    tip.append(tipN, tipName);
    wrap.append(svg, tip);

    // dots are sized in screen pixels, so they stay visible on a phone; area follows the number of visits
    var scale = 1;
    var size = function () {
      var w = svg.getBoundingClientRect().width;
      if (!w) return;
      scale = w / world.w;
      var big = w > 600 ? 15 : 10, small = w > 600 ? 3.2 : 2.2;
      dots.forEach(function (p) {
        p.r = Math.max(small, big * Math.sqrt(p.n / dots[0].n));
        p.dot.setAttribute("r", p.r / scale);
      });
    };

    /* --- pointing at a dot, or near one --- */
    var hot = null;
    var point = function (e) {
      var b = svg.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, best = null, gap = 14;
      dots.forEach(function (p) {
        var d = Math.hypot(p.at[0] * scale - x, p.at[1] * scale - y), g = d <= p.r ? d / p.r - 1 : d - p.r;
        if (g < gap) { gap = g; best = p; }
      });
      if (best === hot) return;
      if (hot) hot.dot.classList.remove("vmap-hot");
      hot = best;
      tip.hidden = !hot;
      if (!hot) return;
      hot.dot.classList.add("vmap-hot");
      tipN.textContent = visits(hot.n);
      tipName.textContent = hot.name;
      var half = tip.offsetWidth / 2, px = hot.at[0] * scale, top = hot.at[1] * scale - hot.r - 8;
      tip.style.left = Math.min(Math.max(px, half), b.width - half) + "px";
      tip.style.top = (top < tip.offsetHeight ? hot.at[1] * scale + hot.r + 8 + tip.offsetHeight : top) + "px";
    };
    svg.addEventListener("pointermove", point);
    svg.addEventListener("pointerdown", point);
    svg.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") point({ clientX: -1e4, clientY: -1e4 }); });

    /* --- the same numbers as a list, grouped by country --- */
    var groupMap = {};
    places.forEach(function (p) {
      var g = groupMap[p.country];
      if (!g) g = groupMap[p.country] = { country: p.country, name: p.countryName, n: 0, items: [] };
      g.n += p.n;
      g.items.push(p);
    });
    var groups = Object.keys(groupMap).map(function (k) { return groupMap[k]; })
      .sort(function (a, b) { return b.n - a.n || (a.name < b.name ? -1 : 1); });

    var list = make("details", "vmap-list"), ul = make("ul");
    list.appendChild(make("summary", "", hasAnyDetail ? "Visits by location" : "Visits by country and region"));
    groups.forEach(function (g) {
      var li = make("li", "vmap-group");
      if (g.items.length === 1) {
        var row = make("div", "vmap-row");
        row.append(make("span", "", g.items[0].label), make("span", "vmap-n", num(g.n)));
        li.appendChild(row);
      } else {
        var head = make("div", "vmap-row");
        head.append(make("span", "", g.name), make("span", "vmap-n", num(g.n)));
        var sub = make("ul", "vmap-sub");
        g.items.forEach(function (item) {
          var si = make("li", "vmap-row");
          si.append(make("span", "", item.subLabel), make("span", "vmap-n", num(item.n)));
          sub.appendChild(si);
        });
        li.append(head, sub);
      }
      ul.appendChild(li);
    });
    list.appendChild(ul);

    box.replaceChildren(wrap, list);
    section.hidden = false;
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(svg);
    else window.addEventListener("resize", size);
  };
})();
