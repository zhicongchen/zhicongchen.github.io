// Visitor map: a dot for each country or region that has visited, sized by its number of visits.
//
// <div data-visitor-map="address of the counter"> says where the counter in worker/ is deployed. The section
// it is in stays hidden until the counter answers, so the page is unchanged if the address is empty or the
// counter is down. Each browser is counted once a day.
//
// world.json holds the outline and one point per country, drawn from Natural Earth (public domain).
(function () {
  var box = document.querySelector("[data-visitor-map]");
  if (!box || !box.dataset.visitorMap) return;
  var section = box.closest("[hidden]"), base = document.currentScript.src;

  var today = new Date().toISOString().slice(0, 10), counted = false;
  try { counted = localStorage.getItem("visit-counted") === today; } catch (e) {}
  var json = function (r) { if (!r.ok) throw new Error(r.status + " " + r.url); return r.json(); };

  Promise.all([
    fetch(box.dataset.visitorMap, { method: counted || navigator.webdriver ? "GET" : "POST" }).then(json).then(function (d) {
      try { localStorage.setItem("visit-counted", today); } catch (e) {}
      return d;
    }),
    fetch(new URL("world.json", base)).then(json),
  ]).then(function (r) { if (r[0].total) draw(r[0], r[1]); })
    .catch(function (e) { console.warn("Visitor map: the visits could not be loaded.", e); });

  var draw = function (data, world) {
    var region = window.Intl && Intl.DisplayNames ? new Intl.DisplayNames("en", { type: "region" }) : null;
    var nameOf = function (code) {
      if (code === "T1") return "Tor network";
      if (code === "XX") return "Unknown";
      try { return region ? region.of(code) : code; } catch (e) { return code; }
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

    // most visits first, so small dots are drawn over large ones
    var places = Object.keys(data.places).map(function (c) { return { name: nameOf(c), n: data.places[c], at: world.pts[c], code: c }; })
      .sort(function (a, b) { return b.n - a.n || (a.name < b.name ? -1 : 1); });
    var real = places.filter(function (p) { return p.code !== "T1" && p.code !== "XX"; }).length;
    var since = new Date(data.since + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    var summary = visits(data.total) + (real ? " from " + num(real) + (real === 1 ? " country or region" : " countries and regions") : "") + " since " + since + ".";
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
      var big = w > 600 ? 18 : 11, small = w > 600 ? 4 : 2.5;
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

    /* --- the same numbers as a list --- */
    var list = make("details", "vmap-list"), ul = make("ul");
    list.appendChild(make("summary", "", "Visits by country and region"));
    places.forEach(function (p) {
      var li = make("li");
      li.append(make("span", "", p.name), make("span", "vmap-n", num(p.n)));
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
