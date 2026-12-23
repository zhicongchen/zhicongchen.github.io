// Research map: every paper in the research page's three theme columns as a dot, on a map and a timeline.
//
// The papers (titles, authors, venues, links, statuses) are read from the lists on the research page each
// time the map loads, so editing research.html is enough. The map goes in
// <div data-research-map="address of that page">, and whatever hidden block that div is in is then shown.
// CONF, just below, holds what that page does not say: each theme's short name and which papers are
// linked. The layout is worked out here, from a fixed seed, so every visitor sees the same picture.
//
// Adapted from research-map by Yiqing Xu, https://github.com/xuyiqing/research-map, whose version lays the
// map out in Python; this one does it in the browser. Its license:
//
// MIT License
//
// Copyright (c) 2026 Yiqing Xu
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
(function () {
  // --- edit here: what the map needs beyond the paper lists in research.html ---
  var CONF = {
    // id: the theme column's id on the page; name: its short name on the map
    themes: [
      { id: "theme-a", name: "Emerging technologies and AI" },
      { id: "theme-b", name: "Hidden spaces and platform harms" },
      { id: "theme-c", name: "Cultural change and legitimacy" },
    ],

    // Papers that share a topic: [paper, paper, why]. Name a paper by the first words of its title. A paper
    // without a link still shows on the map; the browser console says if a name matches no paper.
    links: [
      // Theme A
      ["Policy Persona Bank", "ScamDrill", "LLM personas"],
      ["Policy Persona Bank", "Silicon victims", "LLM personas"],
      ["ScamDrill", "Silicon victims", "scams and LLM personas"],
      ["Policy Persona Bank", "The consensus trap", "simulating people with LLMs"],
      ["Talking to machines", "Same technology", "how people use chatbots"],
      ["Who is counted in AI adoption", "Same technology", "who adopts generative AI"],
      ["Who is counted in AI adoption", "Technological accessibility", "barriers to AI access"],
      ["Technological accessibility", "Same technology", "AI adoption in China"],
      ["Technological accessibility", "Legitimizing AI", "public discourse on AI"],
      ["Legitimizing AI", "Hyping novel food", "how new technologies are promoted"],
      ["Who weaved my behavior cocoon", "Is a diverse and different life", "digital media and daily life"],
      ["Policy Persona Bank", "Central Amplifiers", "AI agents that stand in for people"],
      ["The consensus trap", "Silicon victims", "simulating people with LLMs"],
      ["Hyping novel food", "Technological accessibility", "public acceptance of new technologies"],
      ["ScamDrill", "Central Amplifiers", "AI agents that stand in for people"],
      ["The consensus trap", "ScamDrill", "simulating people with LLMs"],
      ["The consensus trap", "Central Amplifiers", "artificial agents and public opinion"],
      ["Same technology", "Hyping novel food", "comparing countries and platforms"],
      ["Talking to machines", "Who is counted in AI adoption", "who uses generative AI, and how"],
      ["Legitimizing AI", "Who is counted in AI adoption", "AI companies and their users"],
      // Theme B
      ["Tales of twin forums", "Seeking anonymity", "dark web"],
      ["Tales of twin forums", "The dark web privacy dilemma", "dark web forums"],
      ["Seeking anonymity", "The dark web privacy dilemma", "online anonymity"],
      ["Dark web: The regulated", "Tales of twin forums", "dark web"],
      ["Dark web: The regulated", "The redistributive paradox", "regulating hidden spaces"],
      ["The redistributive paradox", "Public voices", "content moderation"],
      ["The redistributive paradox", "Tales of twin forums", "public and hidden spaces"],
      ["Mediatized deception", "The weaponization of reputation", "online deception"],
      ["The weaponization of reputation", "The dark web privacy dilemma", "anonymous markets"],
      ["The dark side of the Internet", "Propagating COVID-19", "COVID-19 misinformation"],
      ["The dark side of the Internet", "Who gets reach", "election misinformation"],
      ["Asymmetrical networked framing", "From words to harm", "hate speech"],
      ["Asymmetrical networked framing", "Propagating COVID-19", "COVID-19"],
      ["Dark web: The regulated", "Seeking anonymity", "dark web"],
      ["Dark web: The regulated", "The dark web privacy dilemma", "dark web"],
      ["Dark web: The regulated", "The weaponization of reputation", "rules and trust in anonymous spaces"],
      ["Dark web: The regulated", "Public voices", "communities that regulate themselves"],
      ["The dark side of the Internet", "Seeking anonymity", "who uses the dark web"],
      ["The dark side of the Internet", "From words to harm", "U.S. presidential elections"],
      ["Who gets reach", "From words to harm", "U.S. presidential elections"],
      ["The redistributive paradox", "The dark web privacy dilemma", "talk in hidden forums"],
      ["Let us not wallow", "Asymmetrical networked framing", "discourse during public crises"],
      ["Let us not wallow", "Propagating COVID-19", "public responses to crises"],
      ["Asymmetrical networked framing", "The dark side of the Internet", "COVID-19"],
      ["Who gets reach", "Propagating COVID-19", "political misinformation"],
      ["Mediatized deception", "The dark side of the Internet", "deception and misinformation"],
      ["Seeking anonymity", "The redistributive paradox", "hidden online spaces"],
      ["Seeking anonymity", "The weaponization of reputation", "anonymity"],
      ["Tales of twin forums", "The weaponization of reputation", "social ties and trust among anonymous users"],
      // Theme C
      ["Framing the world", "Geopolitics in language", "international relations in text"],
      ["Framing the world", "Globalization in international tensions", "China and the world"],
      ["Geopolitics in language", "Globalization in international tensions", "international conflict"],
      ["Framing the world", "Science as a legitimation resource", "Chinese state media over decades"],
      ["Individualism with Chinese characteristics", "Toward a better understanding", "cultural change in China"],
      ["Individualism with Chinese characteristics", "Tracing meaning in modern China", "change in meaning over time"],
      ["Science as a legitimation resource", "The ideological space within books", "science and politics in China"],
      ["Governing through the press", "Doing visible work", "Chinese officials and media"],
      ["Governing through the press", "Science as a legitimation resource", "Chinese state media"],
      ["Governing through the press", "Whipping the message", "political signaling"],
      ["The ideological space within books", "Exploring the mediating role", "ideology and media choice"],
      ["Socioeconomic status and fertility", "Neighborhood Deprivation", "socioeconomic disadvantage"],
      ["Individualism with Chinese characteristics", "Geopolitics in language", "psychology in decades of text"],
      ["Individualism with Chinese characteristics", "Framing the world", "China in decades of text"],
      ["Individualism with Chinese characteristics", "Globalization in international tensions", "cultural orientations in modern China"],
      ["Framing the world", "Governing through the press", "Chinese state media"],
      ["Tracing meaning in modern China", "Geopolitics in language", "change in meaning over time"],
      ["Tracing meaning in modern China", "Toward a better understanding", "measuring cultural change"],
      ["Whipping the message", "Exploring the mediating role", "U.S. partisan politics"],
      ["Whipping the message", "Doing visible work", "how politicians present themselves"],
      ["Toward a better understanding", "Geopolitics in language", "psychology in decades of text"],
      ["Toward a better understanding", "Globalization in international tensions", "cultural change over time"],
      ["Tracing meaning in modern China", "Globalization in international tensions", "modern China in historical text"],
      ["Tracing meaning in modern China", "Science as a legitimation resource", "decades of Chinese text"],
      ["The ideological space within books", "Individualism with Chinese characteristics", "what books reveal about China"],
      // Across themes
      ["Silicon victims", "Mediatized deception", "online scams"],
      ["ScamDrill", "Mediatized deception", "online scams"],
      ["Central Amplifiers", "Who gets reach", "U.S. elections on X"],
      ["Who is counted in AI adoption", "Seeking anonymity", "getting around censorship"],
      ["Talking to machines", "Individualism with Chinese characteristics", "cultural values"],
      ["Legitimizing AI", "Science as a legitimation resource", "legitimacy through technology"],
      ["Is a diverse and different life", "Socioeconomic status and fertility", "digital media and life choices"],
      ["From words to harm", "Exploring the mediating role", "U.S. political attitudes and violence"],
      ["Central Amplifiers", "From words to harm", "U.S. presidential elections"],
      ["Central Amplifiers", "The dark side of the Internet", "U.S. presidential elections"],
      ["Silicon victims", "The weaponization of reputation", "deception and trust online"],
      ["Talking to machines", "The dark web privacy dilemma", "self-disclosure and privacy"],
      ["Who is counted in AI adoption", "Public voices", "censorship"],
      ["Technological accessibility", "Science as a legitimation resource", "technology, science and the nation in China"],
      ["Hyping novel food", "The ideological space within books", "how the public takes up science"],
      ["From words to harm", "Whipping the message", "what U.S. politicians say and what follows"],
      ["Asymmetrical networked framing", "Geopolitics in language", "hostility between groups"],
      ["Propagating COVID-19", "Exploring the mediating role", "partisan media in the U.S."],
      ["Let us not wallow", "Neighborhood Deprivation", "coping with crises and disasters"],
      ["Who weaved my behavior cocoon", "Socioeconomic status and fertility", "digital media and life choices"],
      ["Is a diverse and different life", "Let us not wallow", "emotion and well-being"],
      ["ScamDrill", "The weaponization of reputation", "deception and trust online"],
      ["Who is counted in AI adoption", "Dark web: The regulated", "regulation and ways around it"],
      ["Technological accessibility", "Globalization in international tensions", "nationalism and foreign companies in China"],
      ["Legitimizing AI", "Globalization in international tensions", "how companies present themselves to the public"],
      ["The dark side of the Internet", "Exploring the mediating role", "media exposure and political attitudes"],
      ["Who gets reach", "Whipping the message", "U.S. political communication"],
      ["Asymmetrical networked framing", "Framing the world", "how groups and nations are framed"],
      ["Public voices", "Governing through the press", "media as a tool of governance"],
    ],
  };

  var box = document.querySelector("[data-research-map]");
  if (!box) return;

  // has the reader started moving around the page?
  var touched = false, events = ["wheel", "touchmove", "keydown", "pointerdown"];
  var touch = function () { touched = true; };
  events.forEach(function (e) { window.addEventListener(e, touch, { once: true, passive: true }); });

  fetch(box.dataset.researchMap).then(function (r) {
    if (!r.ok) throw new Error(r.status + " " + r.url);
    return r.text();
  }).then(function (html) {
    start(new DOMParser().parseFromString(html, "text/html"));
    // the map pushes the sections below it down, which stops a jump to one of them (an address ending in
    // #work, say), so jump again, unless the reader has already moved
    var target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (target && !touched) target.scrollIntoView({ behavior: "instant" });
  }).catch(function (e) { console.warn("Research map: the papers could not be loaded.", e); });

  var start = function (page) {
    /* --- reading the page ------------------------------------------------------------------------ */

    var slug = function (s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
    // an element's text without the parts matching `drop`
    var textOf = function (e, drop) {
      if (!e) return "";
      var c = e.cloneNode(true);
      c.querySelectorAll(drop).forEach(function (x) { x.remove(); });
      return c.textContent.replace(/\s+/g, " ").trim();
    };

    // one paper: t title, a author line, v venue or status, y year ("" if none), w working paper, u link,
    // th theme, at its place on the timeline
    var readPage = function () {
      var papers = [];
      CONF.themes.forEach(function (t, th) {
        page.querySelectorAll("#" + t.id + " .project-list > li").forEach(function (li) {
          var chip = li.querySelector(".status-chip"), a = li.querySelector(".wip-title a");
          var status = textOf(chip, "*"), type = textOf(li.querySelector(".wip-type"), "*");
          var p = {
            t: textOf(li.querySelector(".wip-title"), "[aria-hidden]"),
            a: textOf(li.querySelector(".wip-authors"), "a").replace(/\s*\u00b7$/, ""),
            u: a ? a.href : "", w: !(chip && chip.classList.contains("status-published")), th: th, y: ""
          };
          if (!p.t) return;
          if (p.w) p.v = [status, type].filter(Boolean).join(" \u00b7 ");
          else {  // "Journal \u00b7 2026", "ICWSM 2027" or "Journal \u00b7 In press"
            var cut = type.lastIndexOf(" \u00b7 "), year = /\b(?:19|20)\d\d\b/.exec(cut < 0 ? type : type.slice(cut));
            p.v = year && cut >= 0 ? type.slice(0, cut) : type;
            p.y = year ? year[0] : "";
            p.out = status === "Published";
          }
          papers.push(p);
        });
      });
      // the timeline: papers in press sit with the latest published year; working papers get a column of
      // their own, one space after the last year
      var years = function (ps) { return Math.max.apply(null, ps.filter(function (p) { return p.y; }).map(function (p) { return +p.y; })); };
      var wip = years(papers) + 2, latest = years(papers.filter(function (p) { return p.out; }));
      papers.forEach(function (p) { p.at = p.y ? +p.y : p.w ? wip : latest; });

      var slugs = papers.map(function (p) { return slug(p.t); });
      var find = function (start) {  // CONF names a paper by the first words of its title
        var s = slug(start), hit = [];
        slugs.forEach(function (k, i) { if (k.indexOf(s) === 0) hit.push(i); });
        if (hit.length !== 1) console.warn('Research map: "' + start + '" in research-map/map.js matches ' + hit.length + " papers on the page, so its links are left out.");
        return hit.length === 1 ? hit[0] : -1;
      };
      var links = CONF.links.map(function (l) { return [find(l[0]), find(l[1])]; })
        .filter(function (l) { return l[0] >= 0 && l[1] >= 0; });
      return { themes: CONF.themes, papers: papers, links: links, wip: wip };
    };

    /* --- layout ----------------------------------------------------------------------------------- */

    var DOT = 8, r1 = function (x) { return Math.round(x * 10) / 10; };

    // Each theme a bubble whose area grows with its number of papers, its dots packed inside. The bubbles
    // start on a ring in the order of CONF.themes, lean toward the themes they share links with, and never
    // overlap. A dot linked to another theme sits on the side of its bubble that faces that theme.
    // tall: the ring turned on its side, for narrow screens.
    var bubbles = function (D, tall) {
      var W = tall ? 440 : 1000, H = tall ? 900 : 440, G = 21, PAD = 12, nt = D.themes.length, n = D.papers.length;
      var th = D.papers.map(function (p) { return p.th; });
      var cnt = D.themes.map(function (_, t) { return th.filter(function (x) { return x === t; }).length; });
      var rb = cnt.map(function (c) { return G * 0.56 * Math.sqrt(c) + DOT + PAD; });
      var cross = D.links.filter(function (l) { return th[l[0]] !== th[l[1]]; });
      var Wt = cnt.map(function () { return cnt.map(function () { return 0; }); });
      cross.forEach(function (l) { Wt[th[l[0]]][th[l[1]]]++; Wt[th[l[1]]][th[l[0]]]++; });
      var ang = cnt.map(function (_, t) { return nt > 1 ? (-90 - 180 / nt + 360 * t / nt) * Math.PI / 180 : 0; });
      var ring = nt === 1 ? 0 : (2 * Math.max.apply(null, rb) + 70) / (2 * Math.sin(Math.PI / nt));
      var S0 = ang.map(function (a) {
        return tall ? [W / 2 + 0.8 * ring * Math.sin(a), H / 2 + ring * Math.cos(a)] : [W / 2 + ring * Math.cos(a), H / 2 + 0.8 * ring * Math.sin(a)];
      });
      var room = tall ? 34 : 16, C = S0.map(function (c) { return c.slice(); }), a, b, i, j, k, dx, dy, d, f, F;
      for (k = 0; k < 1500; k++) {
        F = C.map(function (c, t) { return [0.06 * (S0[t][0] - c[0]), 0.06 * (S0[t][1] - c[1])]; });
        for (a = 0; a < nt; a++) for (b = 0; b < nt; b++) {
          if (a === b) continue;
          dx = C[b][0] - C[a][0]; dy = C[b][1] - C[a][1]; d = Math.hypot(dx, dy) || 1e-6;
          var over = Math.max(0, rb[a] + rb[b] + room - d);
          F[a][0] += 0.0003 * Wt[a][b] * dx - 0.5 * over * dx / d;
          F[a][1] += 0.0003 * Wt[a][b] * dy - 0.5 * over * dy / d;
        }
        for (a = 0; a < nt; a++) { C[a][0] += F[a][0]; C[a][1] += F[a][1]; }
      }
      if (!tall) C.forEach(function (c, t) { c[0] = Math.min(Math.max(c[0], rb[t] + 8), W - rb[t] - 8); });

      // the dots: a small seeded scatter around each center, then pushed apart
      var seed = 5, rand = function () {  // mulberry32
        seed = seed + 0x6D2B79F5 | 0;
        var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
      var P = th.map(function (t) {
        var r = 6 * Math.sqrt(-2 * Math.log(1 - rand())), v = 2 * Math.PI * rand();
        return [C[t][0] + r * Math.cos(v), C[t][1] + r * Math.sin(v)];
      });
      var keepIn = function (i) {
        var c = C[th[i]], dx = P[i][0] - c[0], dy = P[i][1] - c[1], r = Math.hypot(dx, dy), lim = rb[th[i]] - DOT - PAD * 0.6;
        if (r > lim) P[i] = [c[0] + dx / r * lim, c[1] + dy / r * lim];
      };
      var lean = function (x, y) {
        var dx = C[th[y]][0] - P[x][0], dy = C[th[y]][1] - P[x][1], d = Math.hypot(dx, dy) || 1e-6;
        F[x][0] += 0.8 * dx / d; F[x][1] += 0.8 * dy / d;
      };
      for (k = 0; k < 900; k++) {
        F = P.map(function (p, i) { return [0.05 * (C[th[i]][0] - p[0]), 0.05 * (C[th[i]][1] - p[1])]; });
        cross.forEach(function (l) { lean(l[0], l[1]); lean(l[1], l[0]); });
        for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
          dx = P[i][0] - P[j][0]; dy = P[i][1] - P[j][1]; d = Math.hypot(dx, dy) || 1e-6;
          if (d >= G + 2) continue;
          f = 0.6 * (G + 2 - d) / d;
          F[i][0] += f * dx; F[i][1] += f * dy; F[j][0] -= f * dx; F[j][1] -= f * dy;
        }
        for (i = 0; i < n; i++) { P[i][0] += F[i][0]; P[i][1] += F[i][1]; keepIn(i); }
      }
      // then pull apart any dots still too close, keeping each inside its bubble
      for (var moved = true, tries = 0; moved && tries < 400; tries++) {
        moved = false;
        for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
          dx = P[i][0] - P[j][0]; dy = P[i][1] - P[j][1]; d = Math.hypot(dx, dy);
          if (d >= G - 0.5) continue;
          if (d < 1e-6) { dx = d = 1; dy = 0; }
          f = (G - d) / d / 2;
          P[i][0] += f * dx; P[i][1] += f * dy; P[j][0] -= f * dx; P[j][1] -= f * dy;
          moved = true;
        }
        for (i = 0; i < n; i++) keepIn(i);
      }

      // theme names
      var longest = function (ls) { return Math.max.apply(null, ls.map(function (s) { return s.length; })); };
      var labels = D.themes.map(function (theme, t) {
        var size = r1(Math.min(16.5, 12.5 + 0.36 * cnt[t])), lh = size * 1.15, name = theme.name, lines = [name];
        if (name.length > (tall ? 16 : 22)) {  // two lines, split at the space nearest the middle
          var cut = -1;
          for (var i = 0; i < name.length; i++) if (name[i] === " " && (cut < 0 || Math.abs(i - name.length / 2) < Math.abs(cut - name.length / 2))) cut = i;
          if (cut > 0) lines = [name.slice(0, cut), name.slice(cut + 1)];
        }
        var w = longest(lines) * size * 0.56, x = C[t][0], y, anchor = "middle";
        if (!tall && nt > 2 && Math.abs(Math.cos(ang[t])) > 0.9) {  // a bubble at the side of the ring: its name outside it
          var right = Math.cos(ang[t]) > 0;
          return { x: x + (right ? rb[t] + 10 : -rb[t] - 10), y: C[t][1] - (lines.length - 1) * lh / 2 + size * 0.35, size: size, lines: lines, w: w, anchor: right ? "start" : "end" };
        }
        // above a bubble in the top half of the ring, below one in the bottom half
        var up = tall ? nt === 1 || Math.cos(ang[t]) < 1e-9 : Math.sin(ang[t]) < 1e-9;
        y = up ? C[t][1] - rb[t] - 8 - (lines.length - 1) * lh : C[t][1] + rb[t] + size + 2;
        if (tall && nt > 2 && Math.abs(Math.sin(ang[t])) > 0.9) {  // a bubble at the side: its name leans outward
          var out = Math.sin(ang[t]) > 0;
          x += out ? rb[t] - 4 : 4 - rb[t]; anchor = out ? "end" : "start";
          if (w > 1.6 * rb[t]) {
            var wrapped = wrap(name, Math.max(8, Math.floor(1.6 * rb[t] / (size * 0.56))));
            if (up) y -= (wrapped.length - lines.length) * lh;
            lines = wrapped; w = longest(lines) * size * 0.56;
          }
        }
        // a name that would sit on another bubble moves away from its own until it is clear
        var x0 = anchor === "middle" ? x - w / 2 : anchor === "start" ? x : x - w;
        var hits = function () {
          var y0 = y - size, y1 = y + (lines.length - 1) * lh + 3;
          return C.some(function (c, j) {
            return j !== t && Math.hypot(Math.min(Math.max(c[0], x0), x0 + w) - c[0], Math.min(Math.max(c[1], y0), y1) - c[1]) < rb[j] + 2;
          });
        };
        for (var m = 0; m < 30 && hits(); m++) y += up ? -2 : 2;
        return { x: x, y: y, size: size, lines: lines, w: w, anchor: anchor };
      });
      // trim the box to what is drawn
      var top = Math.min.apply(null, labels.map(function (l) { return l.y - l.size; }).concat(C.map(function (c, t) { return c[1] - rb[t]; }))) - 8;
      var bottom = Math.max.apply(null, labels.map(function (l) { return l.y + (l.lines.length - 1) * l.size * 1.15; }).concat(C.map(function (c, t) { return c[1] + rb[t]; }))) + 10;
      labels.forEach(function (l) { l.y -= top; });
      return {
        map: P.map(function (p) { return [p[0], p[1] - top]; }), labels: labels, H: Math.round(bottom - top),
        halos: C.map(function (c, t) { return { x: c[0], y: c[1] - top, r: rb[t] }; })
      };
    };

    // words into lines of at most `per` letters (a longer word gets its own line)
    var wrap = function (s, per) {
      var lines = [];
      s.split(" ").forEach(function (word) {
        var last = lines.length - 1;
        if (last >= 0 && lines[last].length + 1 + word.length <= per) lines[last] += " " + word; else lines.push(word);
      });
      return lines;
    };

    // the map centered in a box just wide enough for it, between lo and hi and at least need
    var fitWidth = function (m, lo, hi, need) {
      var left = m.halos.map(function (h) { return h.x - h.r; }), right = m.halos.map(function (h) { return h.x + h.r; });
      m.labels.forEach(function (l) {
        var x0 = l.anchor === "middle" ? l.x - l.w / 2 : l.anchor === "start" ? l.x : l.x - l.w;
        left.push(x0); right.push(x0 + l.w);
      });
      var x0 = Math.min.apply(null, left) - 6, x1 = Math.max.apply(null, right) + 6;
      var W = Math.floor(Math.min(hi, Math.max(lo, x1 - x0 + (lo >= 600 ? 80 : 16), need || 0))), dx = W / 2 - (x0 + x1) / 2;
      var shift = function (o) { return Object.assign({}, o, { x: o.x + dx }); };
      return { W: W, H: m.H, map: m.map.map(function (p) { return [p[0] + dx, p[1]]; }), labels: m.labels.map(shift), halos: m.halos.map(shift) };
    };

    // the papers of each theme and year, in title order
    var STEP = 19;
    var cellsOf = function (D) {
      var cells = {};
      D.papers.map(function (_, i) { return i; }).sort(function (a, b) { return slug(D.papers[a].t) < slug(D.papers[b].t) ? -1 : 1; })
        .forEach(function (i) { var p = D.papers[i], k = p.th + "|" + p.at; (cells[k] = cells[k] || { t: p.th, y: p.at, ids: [] }).ids.push(i); });
      return Object.keys(cells).map(function (k) { return cells[k]; });
    };
    var grid = function (out, ids, cols, cx, cy) {
      var rows = Math.ceil(ids.length / cols);
      ids.forEach(function (id, m) { out[id] = [cx + (m % cols - (cols - 1) / 2) * STEP, cy + (Math.floor(m / cols) - (rows - 1) / 2) * STEP]; });
    };
    var firstYear = function (D) { return Math.min.apply(null, D.papers.map(function (p) { return p.at; })); };
    var nameRoom = function (D) { return 46 + 7 * Math.max.apply(null, D.themes.map(function (t) { return t.name.length; })); };

    // a lane per theme (its name in the left margin), a column per year; papers of one theme and year sit in
    // a small grid. The working papers' column has free space around it, so its dots sit three across.
    var timeline = function (D, W, H) {
      var left = nameRoom(D), right = 40, top = 8, y0 = firstYear(D), y1 = D.wip, out = [], cells = cellsOf(D);
      var per = (W - left - right) / (y1 - y0), fit = Math.max(1, Math.min(3, Math.floor((per - 4) / STEP)));
      cells.forEach(function (c) { c.cols = Math.min(c.ids.length, c.y === D.wip ? 3 : fit); });
      var lane = Math.max((H - top - 50) / D.themes.length, Math.max.apply(null, cells.map(function (c) { return Math.ceil(c.ids.length / c.cols); })) * STEP + 14);
      cells.forEach(function (c) { grid(out, c.ids, c.cols, left + (c.y - y0) * per, top + (c.t + 0.5) * lane + 8); });
      return { time: out, axis: { left: left, right: right, top: top, lane: lane, y0: y0, y1: y1 }, H: Math.floor(top + D.themes.length * lane + 50) };
    };

    // the timeline turned on its side for narrow screens: a column per theme, a row per year
    var timelineTall = function (D, W) {
      var left = 44, nt = D.themes.length, colw = (W - left - 6) / nt, y0 = firstYear(D), y1 = D.wip, cells = cellsOf(D), out = [];
      // when the longest word does not fit one column at a readable size, every other head drops a level
      var longest = Math.max.apply(null, D.themes.map(function (t) { return Math.max.apply(null, t.name.split(" ").map(function (w) { return w.length; })); }));
      var stagger = nt > 1 && (colw - 6) / (0.6 * longest) < 10, span = stagger ? 2 * colw - 10 : colw - 6;
      var fs = r1(Math.min(12.5, Math.max(8.5, span / (0.6 * longest)))), lh = Math.round(fs * 1.2);
      var names = D.themes.map(function (t) { return wrap(t.name, Math.max(4, Math.floor(span / (fs * 0.55)))); });
      var high = Math.max.apply(null, names.filter(function (_, i) { return i % 2 === 0; }).map(function (ls) { return ls.length; }));
      var off = names.map(function (_, i) { return i % 2 && stagger ? high * lh + 4 : 0; });
      var top = 34 + Math.max.apply(null, names.map(function (ls, i) { return off[i] + (ls.length - 1) * lh; }));
      var fit = Math.max(1, Math.floor((colw - 8) / STEP)), y = top, years = [], at = {};
      for (var yr = y0; yr <= y1; yr++) {
        var rows = Math.max.apply(null, [0].concat(cells.filter(function (c) { return c.y === yr; }).map(function (c) { return Math.ceil(c.ids.length / fit); })));
        var h = Math.max(26, rows * STEP + 8);
        at[yr] = y + h / 2; years.push([yr, at[yr]]); y += h;
      }
      cells.forEach(function (c) { grid(out, c.ids, Math.min(c.ids.length, fit), left + (c.t + 0.5) * colw, at[c.y]); });
      return { time: out, axis: { tall: true, left: left, top: top, colw: colw, y0: y0, y1: y1, names: names, fs: fs, off: off, years: years }, H: Math.floor(y + 10) };
    };

    // the three layouts, each worked out when first needed. wide: map or timeline; tall: the same for a
    // narrow box; beside: the map and a compact timeline next to each other
    var D = readPage(), made = {}, once = function (k, fn) { return made[k] || (made[k] = fn()); };
    if (!D.papers.length) throw new Error("no papers found on the page");
    var block = box.closest("[hidden]");
    if (block) block.hidden = false;  // before drawing, so the map can measure its space
    var wideMap = function () { return once("wideMap", function () { return bubbles(D, false); }); };
    var layouts = {
      wide: function () {
        var nt = D.themes.length, m = fitWidth(wideMap(), 600, 1600, nameRoom(D) + 40 + 46 * (D.wip - firstYear(D) + 1));
        var t = timeline(D, m.W, Math.max(m.H, 70 * nt + 60)), H = Math.max(m.H, 70 * nt + 60, t.H);
        return Object.assign(m, { H: H, Ht: H, time: t.time, axis: t.axis });
      },
      tall: function () {
        var m = fitWidth(bubbles(D, true), 320, 720), t = timelineTall(D, m.W);
        return Object.assign(m, { Ht: t.H, time: t.time, axis: t.axis });
      },
      beside: function () {
        var m = fitWidth(wideMap(), 280, 1200), W = nameRoom(D) + 44 + 30 * (D.wip - firstYear(D) + 1);
        var t = timeline(D, W, Math.min(m.H, 70 * D.themes.length + 58));
        return { map: m, time: { W: W, H: t.H, time: t.time, axis: t.axis } };
      }
    };
    var layout = function (mode) { return once(mode, layouts[mode]); };

    /* --- drawing ---------------------------------------------------------------------------------- */

    box.classList.add("rmap");
    var INK = "currentColor", T = D.themes, R = DOT, NS = "http://www.w3.org/2000/svg", cur = {};
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    var safeUrl = function (u) {  // only web, mail and same-site addresses
      if (!u) return "";
      try { var p = new URL(u, location.href).protocol; } catch (e) { return ""; }
      return p === "http:" || p === "https:" || p === "mailto:" ? u : "";
    };
    var el = function (tag, attrs, parent) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(e);
      return e;
    };
    var short = function (t) { return t.split(/[:?]/)[0]; };
    // touch screens: a dot is smaller than a fingertip, so a tap opens the nearest dot within reach, and
    // the fake hover a browser sends after a tap is ignored
    var lastTouch = 0, touchy = navigator.maxTouchPoints > 0;
    document.addEventListener("touchstart", function () { lastTouch = Date.now(); }, { passive: true, capture: true });
    var fromTouch = function () { return Date.now() - lastTouch < 900; };
    // a finger held still for a moment, then slid: the page does not scroll, and the slide drives
    // start/move/end. A finger that moves first scrolls the page as usual.
    var hold = function (elm, ok, start, move, end) {
      elm.addEventListener("touchstart", function (e) {
        if (e.touches.length !== 1 || !ok(e)) return;
        var last = e.touches[0], x0 = last.clientX, y0 = last.clientY, on = false;
        var timer = setTimeout(function () { on = true; start(last); }, 250);
        var tm = function (m) {
          last = m.touches[0];
          if (on) { m.preventDefault(); move(last); }
          else if (Math.abs(last.clientX - x0) + Math.abs(last.clientY - y0) > 10) stop();
        };
        var stop = function () {
          clearTimeout(timer);
          elm.removeEventListener("touchmove", tm); window.removeEventListener("touchend", stop); window.removeEventListener("touchcancel", stop);
          if (!on) return;
          on = false; end();
          // the tap a browser may send when the finger lifts must not open or close a card
          var eat = function (c) { c.stopPropagation(); c.preventDefault(); };
          window.addEventListener("click", eat, true);
          setTimeout(function () { window.removeEventListener("click", eat, true); }, 500);
        };
        elm.addEventListener("touchmove", tm, { passive: false });
        window.addEventListener("touchend", stop); window.addEventListener("touchcancel", stop);
      }, { passive: true });
    };
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && cur.esc) cur.esc(); });
    document.addEventListener("click", function (e) { if (cur.outside && !box.contains(e.target)) cur.outside(); });

    var render = function (mode) {
      var beside = mode === "beside", B = layout(mode), panes = [];
      box.innerHTML = '<div class="' + (beside ? "rmap-row" : "rmap-wrap") + '"></div>' +
        '<p class="rmap-key"><span class="rmap-k"><i class="rmap-dot"></i>Published <i class="rmap-dot rmap-hollow"></i>Working paper</span>' +
        (beside ? "" : '<span class="rmap-views"><a href="#" data-mv="map" class="rmap-on">Map</a> \u00b7 <a href="#" data-mv="time">Timeline</a></span>') + "</p>";
      var host = box.firstChild;
      if (beside) {
        // the map and the timeline side by side, each pane as wide as its drawing, so both share one scale
        ["map", "time"].forEach(function (v) {
          var w = document.createElement("div");
          w.className = "rmap-wrap";
          w.style.flex = B[v].W + " 1 0";
          host.appendChild(w);
          panes.push(pane(w, host, B[v], v, panes));
        });
      } else panes.push(pane(host, host, B, "both", panes));
      cur.esc = function () { panes.forEach(function (q) { q.esc(); }); };
      cur.outside = function () { panes.forEach(function (q) { q.outside(); }); };
    };

    // one drawing: view "both" (the map, which switches to the timeline), "map" or "time". The card goes
    // in popHost, so a card opened on the timeline may reach over the map beside it. A pane tells the
    // other panes what the reader points at, opens or filters, and they show the same paper or theme.
    var pane = function (wrap, popHost, L, view, panes) {
      var W = L.W, H = L.H, Ht = L.Ht || L.H, M = L.map || L.time, TM = L.time || L.map, api = {};
      var others = function (fn) { panes.forEach(function (q) { if (q !== api) fn(q); }); };

      var count = T.map(function () { return 0; });
      var P = D.papers.map(function (f) {
        count[f.th]++;
        return { f: f, theme: f.th, nb: {} };
      });
      P.forEach(function (p, i) { p.m = M[i]; p.tm = TM[i]; var at = view === "time" ? p.tm : p.m; p.x = at[0]; p.y = at[1]; });

      wrap.innerHTML = '<svg class="rmap-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' +
        (view === "time" ? "Timeline" : "Map") + " of " + P.length + ' papers, grouped by theme"></svg>';
      var svg = wrap.querySelector("svg"), pop = document.createElement("div");
      pop.className = "rmap-pop"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Paper details"); pop.hidden = true;
      popHost.appendChild(pop);
      if (view === "time") svg.classList.add("rmap-time");
      svg.style.maxWidth = Math.round(W * 1.3) + "px";  // a small map is not blown up past 1.3 times its size

      var byLine = function (f) { return esc(f.a).replace(/Chen Z\.[*\u2020]*/g, "<b>$&</b>"); };
      var yearOf = function (f) { return f.y && f.v.indexOf(f.y) < 0 ? ", " + f.y : ""; };

      // timeline scaffolding. Wide: a lane per theme (names in the left margin), years along the bottom.
      // Tall: a column per theme (names on top), years down the left side.
      var A = L.axis || {}, span = Math.max(A.y1 - A.y0, 1), every = span > 12 ? 2 : 1;
      var axis = el("g", { class: "rmap-axis" }, svg);
      if (!L.axis) {  // a map-only pane has no timeline
      } else if (A.tall) {
        T.forEach(function (t, i) {
          if (i) el("line", { x1: A.left + i * A.colw, x2: A.left + i * A.colw, y1: 4, y2: Ht - 4 }, axis);
          var e = el("text", { x: A.left + (i + .5) * A.colw, y: 16 + A.off[i], style: "fill:" + INK + ";font-size:" + A.fs + "px", class: "rmap-lane rmap-lane-top" }, axis);
          A.names[i].forEach(function (s, j) { el("tspan", { x: A.left + (i + .5) * A.colw, dy: j ? Math.round(A.fs * 1.2) : 0 }, e).textContent = s; });
        });
        el("line", { x1: 4, x2: W - 4, y1: A.top - 6, y2: A.top - 6 }, axis);
        A.years.forEach(function (yy) {
          if (yy[0] !== D.wip - 1 && (yy[0] === A.y1 || (yy[0] - A.y0) % every === 0 && A.y1 - yy[0] >= every)) el("text", { x: A.left - 8, y: yy[1] + 4, class: "rmap-year rmap-year-side" }, axis).textContent = yy[0] === D.wip ? "Working" : yy[0];
        });
      } else {
        if ((W - A.left - A.right) / span < 34) every = 2;  // a label on every other year when years sit close
        var xOf = function (y) { return A.y1 > A.y0 ? A.left + (y - A.y0) / span * (W - A.left - A.right) : (A.left + W - A.right) / 2; };
        T.forEach(function (t, i) {
          el("line", { x1: 8, x2: W - 8, y1: A.top + i * A.lane, y2: A.top + i * A.lane }, axis);
          el("text", { x: A.left - 30, y: A.top + (i + .5) * A.lane + 8, style: "fill:" + INK, class: "rmap-lane" }, axis).textContent = t.name;
        });
        el("line", { x1: 8, x2: W - 8, y1: A.top + T.length * A.lane, y2: A.top + T.length * A.lane }, axis);
        for (var y = A.y0; y <= A.y1; y++) if (y !== D.wip - 1 && (y === A.y1 || (y - A.y0) % every === 0 && A.y1 - y >= every)) el("text", { x: xOf(y), y: Ht - 18, class: "rmap-year" }, axis).textContent = y === D.wip ? "Working paper" : y;
      }

      var haloG = el("g", { class: "rmap-halos" }, svg), bandG = el("g", { class: "rmap-bands" }, svg);
      var linkG = el("g", {}, svg), labelG = el("g", {}, svg);
      var nodeG = el("g", {}, svg), hoverG = el("g", {}, svg);

      var tapNearest = function (ev) {
        var m = svg.getScreenCTM(); if (!m) return false;
        var pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
        var best = -1, bd = (R * 3.2) * (R * 3.2);
        P.forEach(function (p, j) { var dx = p.x - pt.x, dy = p.y - pt.y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = j; } });
        if (best < 0) return false;
        if (pinned === best) closePop(); else openPop(best);
        return true;
      };

      // a click on a bubble or a theme name shows only that theme; a second click shows all again
      var themeOn = null, held = null;  // held: a paper whose card is open in the other pane
      var setTheme = function (k) {
        if (pinned !== null) { pinned = null; pop.hidden = true; moved = null; }
        held = null;
        themeOn = k;
        svg.classList.toggle("rmap-dim", k !== null);
        P.forEach(function (p) { p.g.classList.toggle("rmap-on", p.theme === k); });
        labels.forEach(function (e, j) { e.classList.toggle("rmap-on", j === k); });
      };
      var showTheme = function (k) {
        closePop();
        var to = themeOn === k ? null : k;
        setTheme(to);
        others(function (q) { q.peerTheme(to); });
      };
      var haloEl = [];
      (L.halos || []).forEach(function (h, k) {
        var c = haloEl[k] = el("circle", { class: "rmap-halo", cx: h.x, cy: h.y, r: h.r, style: "fill:" + INK + ";stroke:" + INK }, haloG);
        el("title", {}, c).textContent = T[k].name + ": " + count[k] + (count[k] === 1 ? " paper" : " papers");
        c.addEventListener("click", function (ev) {
          ev.stopPropagation();
          if (touchy && fromTouch() && tapNearest(ev)) return;
          showTheme(k);
        });
      });
      // one soft band per pair of linked themes, thicker for more links; paper-to-paper lines show only for
      // the paper you point at
      var pair = {};
      if (L.halos) D.links.forEach(function (l) {
        var a = P[l[0]], b = P[l[1]];
        if (a.theme === b.theme) return;
        var k = Math.min(a.theme, b.theme) + "-" + Math.max(a.theme, b.theme);
        pair[k] = (pair[k] || 0) + 1;
      });
      // the halos as drawn: a finger may move one for a moment (below)
      var H0 = (L.halos || []).map(function (h) { return { x: h.x, y: h.y, r: h.r }; });
      var bandPath = function (a, b) {
        var h1 = H0[a], h2 = H0[b];
        var dx = h2.x - h1.x, dy = h2.y - h1.y, d = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / d, uy = dy / d;
        var x1 = h1.x + ux * h1.r, y1 = h1.y + uy * h1.r, x2 = h2.x - ux * h2.r, y2 = h2.y - uy * h2.r;
        var bend = 0.12 * (d - h1.r - h2.r), cx = (x1 + x2) / 2 - uy * bend, cy = (y1 + y2) / 2 + ux * bend;
        return "M" + x1 + "," + y1 + " Q" + cx + "," + cy + " " + x2 + "," + y2;
      };
      var bands = Object.keys(pair).map(function (k) {
        var ab = k.split("-").map(Number);
        return { a: ab[0], b: ab[1], e: el("path", { class: "rmap-band", d: bandPath(ab[0], ab[1]), "stroke-width": Math.min(1 + 1.1 * pair[k], 14) }, bandG) };
      });
      var labels = !L.labels ? [] : T.map(function (t, k) {
        var lb = L.labels[k], lines = lb.lines || [t.name], size = lb.size || 13.5, an = lb.anchor || "middle";
        var wd = Math.max.apply(null, lines.map(function (s) { return s.length; })) * size * 0.56;
        var lo = an === "start" ? 6 : an === "end" ? wd + 6 : wd / 2 + 6, hi = an === "start" ? W - wd - 6 : an === "end" ? W - 6 : W - wd / 2 - 6;
        var x = Math.min(Math.max(lb.x, lo), hi);
        var e = el("text", { class: "rmap-label", x: x, y: lb.y, style: "fill:" + INK }, labelG);
        e.style.fontSize = size + "px";
        e.style.textAnchor = an;
        lines.forEach(function (s, i) { el("tspan", { x: x, dy: i ? size * 1.15 : 0 }, e).textContent = s; });
        e.addEventListener("click", function (ev) { ev.stopPropagation(); showTheme(k); });
        return e;
      });

      var pinned = null, links = [];
      P.forEach(function (p, i) {
        var c = INK;
        var g = el("g", { class: "rmap-node", transform: "translate(" + p.x + "," + p.y + ")", tabindex: 0, role: "button",
                          "aria-label": p.f.t + (p.f.y ? " (" + p.f.y + ")" : "") }, nodeG);
        el("circle", { r: R, style: "fill:" + (p.f.w ? "var(--rmap-paper)" : c) + ";stroke:" + c }, g);  // inline, so the host page's CSS cannot recolor it
        // hover: the title at once; the card only on a click or tap
        g.addEventListener("mouseenter", function () { if (!fromTouch() && !grip) enter(i); });
        g.addEventListener("mouseleave", function () { if (!fromTouch() && !grip) leave(); });
        var toggle = function () { if (pinned === i) closePop(); else openPop(i); };
        g.addEventListener("click", function (ev) { ev.stopPropagation(); toggle(); });
        g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); toggle(); } });
        p.g = g;
      });
      // touch: hold a finger on the map for a moment, then slide it; the paper nearest the finger shows as
      // if pointed at (its title and links), and lifting the finger clears it
      var touched = null;
      var nearest = function (t) {
        var m = svg.getScreenCTM(); if (!m) return null;
        var pt = new DOMPoint(t.clientX, t.clientY).matrixTransform(m.inverse()), best = null, bd = (R * 4) * (R * 4);
        P.forEach(function (p, j) { var dx = p.x - pt.x, dy = p.y - pt.y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = j; } });
        return best;
      };
      var scrub = function (t) {
        var i = nearest(t);
        if (i === touched) return;
        if (touched !== null) leave();
        touched = i;
        if (i !== null) enter(i);
      };
      // on the map (not the timeline), a held finger on a dot picks it up and moves it, its title and links
      // showing; on a theme circle's empty space it moves the circle with its papers and name. Both glide back
      // home when the finger lifts. Elsewhere the finger scans, as above.
      var grip = null;
      var toMap = function (t) { var m = svg.getScreenCTM(); return m ? new DOMPoint(t.clientX, t.clientY).matrixTransform(m.inverse()) : null; };
      var showTheme1 = function (k, ox, oy) {  // draw circle k, its name and its bands moved by (ox, oy)
        var h = H0[k];
        haloEl[k].setAttribute("cx", h.x + ox); haloEl[k].setAttribute("cy", h.y + oy);
        if (labels[k]) labels[k].setAttribute("transform", "translate(" + ox + "," + oy + ")");
        H0[k] = { x: h.x + ox, y: h.y + oy, r: h.r };
        bands.forEach(function (b) { if (b.a === k || b.b === k) b.e.setAttribute("d", bandPath(b.a, b.b)); });
        H0[k] = h;
      };
      var circleHome = function (g) {
        var k = g.theme, ox = g.mx, oy = g.my;
        P.forEach(function (q) { if (q.theme === k) { q.x -= ox; q.y -= oy; q.dx += ox; q.dy += oy; } });
        kick();
        var step = function () {
          ox *= 0.86; oy *= 0.86;
          if (Math.abs(ox) + Math.abs(oy) < 0.3) ox = oy = 0;
          showTheme1(k, ox, oy);
          if (ox || oy) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
      var gripStart = function (t, mouse) {  // mouse: no scan when the press is not on a dot or circle
        var pt = toMap(t); if (!pt) return;
        grip = null;
        if (!svg.classList.contains("rmap-time")) {
          var i = null, bd = (R * 2.4) * (R * 2.4);
          P.forEach(function (q, j) { var dx = q.x + q.dx - pt.x, dy = q.y + q.dy - pt.y, d = dx * dx + dy * dy; if (d < bd) { bd = d; i = j; } });
          if (i !== null) {
            grip = { dot: i, ox: P[i].x - pt.x, oy: P[i].y - pt.y, hx: P[i].x, hy: P[i].y };
            enter(i);
            return;
          }
          for (var k = H0.length - 1; k >= 0; k--) {
            var h = H0[k];
            if ((h.x - pt.x) * (h.x - pt.x) + (h.y - pt.y) * (h.y - pt.y) < h.r * h.r) {
              grip = { theme: k, px: pt.x, py: pt.y, mx: 0, my: 0 };
              haloEl[k].classList.add("rmap-held");
              return;
            }
          }
        }
        if (!mouse) scrub(t);
      };
      var gripMove = function (t) {
        if (!grip) return scrub(t);
        var pt = toMap(t); if (!pt) return;
        if (grip.dot !== undefined) {
          var q = P[grip.dot];
          q.x = Math.max(R, Math.min(W - R, pt.x + grip.ox)); q.y = Math.max(R, Math.min(H - R, pt.y + grip.oy));
          nudge(grip.dot); hoverLabel(q); place();
        } else {
          var k = grip.theme, h = H0[k];
          var mx = Math.max(h.r - h.x, Math.min(W - h.r - h.x, grip.mx + pt.x - grip.px)), my = Math.max(h.r - h.y, Math.min(H - h.r - h.y, grip.my + pt.y - grip.py));
          var dx = mx - grip.mx, dy = my - grip.my;
          grip.mx = mx; grip.my = my; grip.px = pt.x; grip.py = pt.y;
          showTheme1(k, mx, my);
          P.forEach(function (q) { if (q.theme === k) { q.x += dx; q.y += dy; } });
          place();
        }
      };
      var gripEnd = function () {
        if (grip) {
          if (grip.theme !== undefined) { haloEl[grip.theme].classList.remove("rmap-held"); circleHome(grip); }
          else {
            var q = P[grip.dot];
            q.dx += q.x - grip.hx; q.dy += q.y - grip.hy; q.x = grip.hx; q.y = grip.hy;
            leave();
          }
          grip = null;
          return;
        }
        if (touched !== null) leave();
        touched = null;
      };
      hold(svg, function () { return true; }, gripStart, gripMove, gripEnd);
      // the mouse drags a dot or a circle too: press on it and move; a short wobble is still a click, and
      // what was moved glides back when the button is let go
      svg.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "touch" || e.button !== 0) return;
        var x0 = e.clientX, y0 = e.clientY, on = false;
        var off = function () { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
        var move = function (m) {
          if (!on) {
            var dx = m.clientX - x0, dy = m.clientY - y0;
            if (dx * dx + dy * dy < 16) return;
            gripStart({ clientX: x0, clientY: y0 }, true);
            if (!grip) { off(); return; }
            on = true; svg.classList.add("rmap-grabbing");
            var sel = window.getSelection && window.getSelection(); if (sel) sel.removeAllRanges();
          }
          m.preventDefault();
          gripMove(m);
        };
        var up = function () {
          off();
          if (!on) return;
          svg.classList.remove("rmap-grabbing");
          gripEnd();
          // the click that ends a drag must not open a card or a theme
          var eat = function (c) { c.stopPropagation(); c.preventDefault(); window.removeEventListener("click", eat, true); };
          window.addEventListener("click", eat, true);
          setTimeout(function () { window.removeEventListener("click", eat, true); }, 0);
        };
        window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
      });
      svg.addEventListener("click", function (ev) {
        if (touchy && fromTouch() && tapNearest(ev)) return;
        if (pinned !== null) closePop();
        else if (held !== null) others(function (q) { q.closePop(); });
        else if (themeOn !== null) showTheme(themeOn);
      });

      D.links.forEach(function (l) {
        var a = l[0], b = l[1];
        var e = el("line", { class: "rmap-link", "stroke-width": 1.6 }, linkG);
        P[a].nb[b] = P[b].nb[a] = true;
        links.push({ a: a, b: b, e: e });
      });
      var place = function () {
        P.forEach(function (p) { p.g.setAttribute("transform", "translate(" + (p.x + p.dx) + "," + (p.y + p.dy) + ")"); });
        links.forEach(function (l) {
          var a = P[l.a], b = P[l.b];
          l.e.setAttribute("x1", a.x + a.dx); l.e.setAttribute("y1", a.y + a.dy);
          l.e.setAttribute("x2", b.x + b.dx); l.e.setAttribute("y2", b.y + b.dy);
        });
      };

      // the dots drift a little away from the pointer as it moves through them; a hovered dot grows and its
      // neighbours step aside; all settle back when the pointer leaves
      var GROW = 1.6, PUSH = 9, REACH = 46, DRIFT = 5, FIELD = 60, hot = null;
      var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      P.forEach(function (p) { p.dx = p.dy = p.tx = p.ty = 0; });
      var easing = false;
      var ease = function () {
        var moving = false;
        P.forEach(function (p) {
          p.dx += (p.tx - p.dx) * 0.14; p.dy += (p.ty - p.dy) * 0.14;
          if (Math.abs(p.tx - p.dx) > 0.05 || Math.abs(p.ty - p.dy) > 0.05) moving = true; else { p.dx = p.tx; p.dy = p.ty; }
        });
        place();
        easing = moving;
        if (moving) requestAnimationFrame(ease);
      };
      var kick = function () { if (!easing) { easing = true; requestAnimationFrame(ease); } };
      // a dot drifts away from the pointer, most at a third of FIELD and not at all right under it, so a dot
      // never slips away from the pointer that reaches for it
      var drift = function (mx, my) {
        if (still || hot !== null) return;
        P.forEach(function (q) {
          q.tx = q.ty = 0;
          if (mx === null) return;
          var ex = q.x - mx, ey = q.y - my, d = Math.sqrt(ex * ex + ey * ey) || 1;
          if (d >= FIELD) return;
          var u = d / FIELD, f = DRIFT * 6.75 * u * (1 - u) * (1 - u);
          q.tx = ex / d * f; q.ty = ey / d * f;
        });
        kick();
      };
      svg.addEventListener("mousemove", function (ev) {
        if (grip) return;  // a dragged dot or circle: no drift
        var m = svg.getScreenCTM();
        if (!m) return;
        var pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
        drift(pt.x, pt.y);
      });
      svg.addEventListener("mouseleave", function () { drift(null, null); });
      var nudge = function (i) {
        hot = i;
        P.forEach(function (q, j) {
          q.g.classList.toggle("rmap-hot", j === i);
          q.tx = q.ty = 0;
          if (i === null || j === i || still) return;
          var ex = q.x - P[i].x, ey = q.y - P[i].y, d = Math.sqrt(ex * ex + ey * ey) || 1;
          if (d >= REACH) return;
          var f = PUSH * (1 - d / REACH) * (1 - d / REACH) + (d < R * GROW + R ? R * GROW + R + 2 - d : 0);
          q.tx = ex / d * f; q.ty = ey / d * f;
        });
        kick();
      };

      var hoverLabel = function (p) {
        hoverG.textContent = "";
        var s = short(p.f.t);
        var t = el("text", { class: "rmap-hover", x: p.x, y: p.y - R * GROW - 5, "text-anchor": "middle" }, hoverG);
        t.textContent = s.length > 60 ? s.slice(0, 58) + "\u2026" : s;
        // keep it inside the box: shorten it if it is wider than the box, then slide it in from the edge
        var w = t.getComputedTextLength ? t.getComputedTextLength() : 0;
        while (w > W - 8 && s.length > 8) { s = s.slice(0, Math.floor(s.length * (W - 8) / w) - 1); t.textContent = s + "\u2026"; w = t.getComputedTextLength(); }
        if (w) t.setAttribute("x", Math.min(Math.max(p.x, w / 2 + 4), W - w / 2 - 4));
      };
      var enter = function (i) {
        if (pinned === null && themeOn === null && held === null) focus(i); else hoverLabel(P[i]);
        nudge(i);
        others(function (q) { q.peerHover(i); });
      };
      var leave = function () {
        nudge(null);
        if (pinned === null && themeOn === null && held === null) unfocus(); else hoverG.textContent = "";
        others(function (q) { q.peerLeave(); });
      };
      var focus = function (i, quiet) {  // quiet: no title (the reader points at the paper in the other pane)
        var p = P[i];
        svg.classList.add("rmap-dim");
        P.forEach(function (q, j) { q.g.classList.toggle("rmap-on", j === i || j in p.nb); });
        links.forEach(function (l) { l.e.classList.toggle("rmap-on", l.a === i || l.b === i); });
        if (quiet) hoverG.textContent = ""; else hoverLabel(p);
      };
      var unfocus = function () {
        hoverG.textContent = "";
        svg.classList.remove("rmap-dim");
        P.forEach(function (p) { p.g.classList.remove("rmap-on"); });
        links.forEach(function (l) { l.e.classList.remove("rmap-on"); });
      };

      // the card: opens beside the dot, inside the map's box, never over the dot
      var openPop = function (i) {
        var p = P[i], f = p.f, u = safeUrl(f.u);
        if (themeOn !== null) { themeOn = null; labels.forEach(function (e) { e.classList.remove("rmap-on"); }); }
        pinned = i; held = null; focus(i);
        others(function (q) { q.peerPin(i); });
        pop.innerHTML =
          '<button type="button" class="rmap-x" aria-label="Close">\u00d7</button>' +
          '<span class="rmap-tag">' + esc(T[p.theme].name) + "</span>" +
          (u ? '<a class="rmap-t" href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(f.t) + "</a>" : '<span class="rmap-t">' + esc(f.t) + "</span>") +
          '<div class="rmap-au">' + byLine(f) + '</div><div class="rmap-ve"><em>' + esc(f.v) + "</em>" + yearOf(f) + "</div>" +
          (u ? '<p class="rmap-go"><a href="' + esc(u) + '" target="_blank" rel="noopener">Read the paper \u2197</a></p>' : "");
        pop.hidden = false;
        pop.querySelector(".rmap-x").addEventListener("click", function (e) { e.stopPropagation(); closePop(); });
        placePop(p);
      };
      pop.addEventListener("click", function (e) { e.stopPropagation(); });
      // drag the card with the mouse to see the dots under it; it then stays where it was put, for the
      // next paper too, until it is closed (a finger: hold it on the card first)
      var moved = null;
      pop.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "touch" || e.button !== 0 || e.target.closest("button")) return;
        var x0 = e.clientX, y0 = e.clientY, l0 = pop.offsetLeft, t0 = pop.offsetTop, on = false;
        var move = function (m) {
          var dx = m.clientX - x0, dy = m.clientY - y0;
          if (!on) {
            if (dx * dx + dy * dy < 16) return;  // a short wobble is still a click
            on = true; pop.classList.add("rmap-drag");
            var sel = window.getSelection && window.getSelection(); if (sel) sel.removeAllRanges();
          }
          m.preventDefault();
          var w = popHost.getBoundingClientRect();
          moved = [Math.max(0, Math.min(l0 + dx, w.width - pop.offsetWidth)), Math.max(0, Math.min(t0 + dy, w.height - 30))];
          pop.style.left = moved[0] + "px"; pop.style.top = moved[1] + "px";
        };
        var up = function () {
          window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
          if (!on) return;
          pop.classList.remove("rmap-drag");
          // the click that ends a drag must not close the card
          var eat = function (c) { c.stopPropagation(); window.removeEventListener("click", eat, true); };
          window.addEventListener("click", eat, true);
          setTimeout(function () { window.removeEventListener("click", eat, true); }, 0);
        };
        window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
      });
      // no ghost copy of the card's picture or link when the mouse drags the card
      pop.addEventListener("dragstart", function (e) { e.preventDefault(); });
      // a finger drags the card at once, from anywhere on it; a tap on its links still works
      var grab = null;
      pop.addEventListener("touchstart", function (e) {
        if (e.touches.length !== 1) { grab = null; return; }
        var t = e.touches[0]; grab = { x: t.clientX, y: t.clientY, l: pop.offsetLeft, t: pop.offsetTop, on: false };
      }, { passive: true });
      pop.addEventListener("touchmove", function (e) {
        if (!grab || e.touches.length !== 1) return;
        e.preventDefault();  // the page never scrolls under the card
        var t = e.touches[0], dx = t.clientX - grab.x, dy = t.clientY - grab.y;
        if (!grab.on) { if (Math.abs(dx) + Math.abs(dy) < 6) return; grab.on = true; pop.classList.add("rmap-drag"); }
        var w = popHost.getBoundingClientRect();
        moved = [Math.max(0, Math.min(grab.l + dx, w.width - pop.offsetWidth)), Math.max(0, Math.min(grab.t + dy, w.height - 30))];
        pop.style.left = moved[0] + "px"; pop.style.top = moved[1] + "px";
      }, { passive: false });
      pop.addEventListener("touchend", function () {
        if (grab && grab.on) {
          pop.classList.remove("rmap-drag");
          // the tap a browser may send when the finger lifts must not follow a link or close the card
          var eat = function (c) { c.stopPropagation(); c.preventDefault(); };
          window.addEventListener("click", eat, true);
          setTimeout(function () { window.removeEventListener("click", eat, true); }, 500);
        }
        grab = null;
      });
      var placePop = function (p) {
        if (moved) { pop.style.left = moved[0] + "px"; pop.style.top = moved[1] + "px"; return; }
        var r = svg.getBoundingClientRect(), w = popHost.getBoundingClientRect(), k = r.width / W;
        var x = r.left - w.left + (p.x + p.dx) * k, y = r.top - w.top + (p.y + p.dy) * k, pw = pop.offsetWidth, ph = pop.offsetHeight, gap = R * k + 14;
        // beside the dot if a side has room; otherwise above or below it
        var side = x + gap + pw <= w.width ? x + gap : x - gap - pw >= 0 ? x - gap - pw : null, top;
        if (side !== null) top = Math.max(0, Math.min(y - 40, w.height - ph));
        else {
          side = Math.max(0, Math.min(x - pw / 2, w.width - pw));
          var dn = y + R * GROW * k + 10, up = y - (R * GROW * k + 24) - ph;
          top = dn + ph <= w.height || up < 0 && w.height - y >= y ? dn : up;
        }
        pop.style.left = side + "px";
        pop.style.top = top + "px";
      };
      var closePop = function () {
        var was = pinned;
        pinned = null; pop.hidden = true; moved = null; unfocus();
        if (was !== null) others(function (q) { q.peerUnpin(); });
      };

      // Map / Timeline
      var animate = function (to, done) {
        var from = P.map(function (p) { return [p.x, p.y]; }), t0 = performance.now(), dur = still ? 1 : 650;
        var step = function (now) {
          var u = Math.min(1, (now - t0) / dur), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          P.forEach(function (p, i) { p.x = from[i][0] + (to[i][0] - from[i][0]) * e; p.y = from[i][1] + (to[i][1] - from[i][1]) * e; });
          place();
          if (u < 1) requestAnimationFrame(step); else if (done) done();
        };
        requestAnimationFrame(step);
      };
      // the map and the timeline may differ in height: grow the box before the dots move, shrink it after
      var setH = function (h) { svg.setAttribute("viewBox", "0 0 " + W + " " + h); };
      box.querySelectorAll("[data-mv]").forEach(function (a) {
        a.addEventListener("click", function (e) {
          e.preventDefault();
          box.querySelectorAll("[data-mv]").forEach(function (b) { b.classList.toggle("rmap-on", b === a); });
          closePop(); nudge(null);
          if (themeOn !== null) showTheme(themeOn);
          var time = a.dataset.mv === "time";
          svg.classList.toggle("rmap-time", time);
          var h = time ? Ht : H, now = +svg.getAttribute("viewBox").split(" ")[3];
          if (h > now) setH(h);
          animate(P.map(function (p) { return time ? p.tm : p.m; }), function () { setH(h); });
        });
      });
      // what the other pane asks for
      api.peerHover = function (i) { if (pinned === null && themeOn === null && held === null) focus(i, true); nudge(i); };
      api.peerLeave = function () { nudge(null); if (pinned === null && themeOn === null && held === null) unfocus(); };
      api.peerPin = function (i) { setTheme(null); held = i; focus(i, true); };
      api.peerUnpin = function () { held = null; if (pinned === null && themeOn === null) unfocus(); };
      api.peerTheme = function (k) { unfocus(); setTheme(k); };
      api.closePop = function () { closePop(); };
      api.esc = function () { if (pinned !== null) closePop(); else if (themeOn !== null) showTheme(themeOn); };
      api.outside = function () { if (pinned !== null) closePop(); };
      place();
      return api;
    };

    // a narrow box (a phone, or a narrow column) gets the tall layout; redraw when the width crosses over.
    // The switch point moves 20 px away from the current layout, so a scrollbar that comes and goes with
    // the new layout cannot flip it back and forth.
    // A box wide enough to show both at four fifths of their size or more gets them
    // side by side.
    var mode = null;
    var fit = function () {
      var w = box.clientWidth, cut = mode === "wide" ? 580 : mode === "tall" ? 620 : 600;
      var m = w && w < cut ? "tall" : "wide";
      if (m === "wide") {
        var S = layout("beside");
        if (w >= 0.8 * (S.map.W + S.time.W + 28) + (mode === "beside" ? -20 : mode ? 20 : 0)) m = "beside";
      }
      if (m !== mode) { mode = m; render(m); }
    };
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(box); else window.addEventListener("resize", fit);
  };
})();
