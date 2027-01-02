/* Moving between pages: every page has a place on one chart, and a ship sails the course between them.
   Runs in the head, so the arriving page is covered by the chart before anything else is drawn. */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const PLACES = {
    "/": ["Home", 430, 430], "/about": ["About", 880, 412], "/work": ["Work", 1300, 330], "/contact": ["Contact", 1130, 575], "/oasis": ["Oasis", 985, 905],
    "/nautical": ["NautiCal Blue", 1060, 150], "/innov8": ["INNOV8", 700, 120], "/aicte": ["AICTE", 1180, 420], "/skillradar": ["SkillRadar", 1290, 490],
    "/pathlight": ["Pathlight", 700, 890], "/anatomy": ["AnatomyVerse", 300, 820], "/moon": ["Chandrayaan-2", 180, 180],
  };
  const MAIN = ["/", "/about", "/work", "/contact"]; // always shown; the projects appear only on their own trips
  /* Turning points between the places, worked out from the chart's depths by tools/make_routes.py */
  const TURNS = {"/ /work":[[1088,424]],"/ /contact":[[1112,440],[1136,456],[1152,472],[1152,528],[1128,568]],"/ /aicte":[[1168,424]],"/ /skillradar":[[1184,440]],"/about /work":[[1080,424]],"/about /contact":[[1120,440],[1152,472],[1152,528],[1128,568]],"/about /oasis":[[808,608],[808,680],[824,704]],"/about /nautical":[[936,272],[952,248]],"/about /aicte":[[1080,424]],"/about /skillradar":[[1224,456]],"/work /contact":[[1128,568]],"/work /oasis":[[1016,448],[1008,448],[840,576],[808,608],[808,680],[824,704]],"/work /innov8":[[1200,280]],"/work /pathlight":[[1016,448],[1008,448],[840,576],[808,608]],"/work /anatomy":[[1016,448],[1008,448]],"/work /moon":[[1200,280],[1048,232]],"/contact /oasis":[[1144,536],[1152,504],[1152,472],[1136,456],[1112,440],[1032,440],[1008,448],[840,576],[808,608],[808,680],[824,704]],"/contact /nautical":[[1144,536],[1224,352],[1224,296]],"/contact /innov8":[[1144,536],[1152,504],[1152,472],[1120,440],[984,424]],"/contact /aicte":[[1144,536]],"/contact /skillradar":[[1128,568],[1144,552]],"/contact /pathlight":[[1144,536],[1152,504],[1152,472],[1136,456],[1112,440],[1032,440],[1008,448],[840,576],[808,608]],"/contact /anatomy":[[1144,536],[1152,504],[1152,472],[1136,456],[1112,440],[1032,440],[1008,448]],"/contact /moon":[[1144,536],[1152,504],[1152,472],[1136,456],[1112,440],[576,360]],"/oasis /nautical":[[816,696],[808,672],[808,608],[936,272],[952,248]],"/oasis /innov8":[[816,696],[808,672]],"/oasis /aicte":[[816,696],[808,672],[808,608],[840,576],[1008,448]],"/oasis /skillradar":[[816,696],[808,672],[808,608],[840,576],[1008,448],[1056,440],[1208,448]],"/nautical /aicte":[[1224,296],[1224,352]],"/nautical /skillradar":[[1224,296]],"/nautical /pathlight":[[944,256],[928,288]],"/innov8 /aicte":[[984,424]],"/innov8 /skillradar":[[984,424],[1224,456]],"/aicte /pathlight":[[1008,448],[840,576],[808,608]],"/aicte /anatomy":[[920,464]],"/aicte /moon":[[880,424]],"/skillradar /pathlight":[[1104,440],[1040,440],[1008,448],[840,576],[808,608]],"/skillradar /anatomy":[[1104,440],[1040,440],[1008,448]],"/skillradar /moon":[[1104,440],[560,352]]};
  const clean = (p) => p.replace(/(index)?\.html$/, "").replace(/(.)\/$/, "$1");
  const here = clean(location.pathname);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const make = (tag, set, parent) => { const e = document.createElementNS(NS, tag); for (const k in set) e.setAttribute(k, set[k]); parent.append(e); return e; };

  function course(from, to) {
    const turns = TURNS[from + " " + to] || [...(TURNS[to + " " + from] || [])].reverse();
    const p = [PLACES[from].slice(1), ...turns, PLACES[to].slice(1)], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let d = `M${p[0]}`;
    for (let i = 1; i < p.length - 1; i++) d += `L${mid(mid(p[i - 1], p[i]), p[i])}Q${p[i]} ${mid(p[i], mid(p[i], p[i + 1]))}`;
    return { d: d + `L${p[p.length - 1]}`, bearing: Math.round((Math.atan2(p[1][0] - p[0][0], p[0][1] - p[1][1]) * 180 / Math.PI + 360) % 360) };
  }

  /* Builds the view; at(0) is the start of the voyage and at(1) the end */
  function chart(from, to) {
    const box = document.createElement("div"), map = document.createElement("div"), log = document.createElement("p"), c = course(from, to);
    box.className = "voyage"; box.setAttribute("aria-hidden", "true"); map.className = "map";
    const svg = make("svg", { viewBox: "0 0 1600 1000" }, map);
    const line = make("path", { class: "course" }, svg), whole = make("path", { d: c.d, fill: "none" }, svg);
    for (const k in PLACES) { if (!MAIN.includes(k) && k !== from && k !== to) continue; const [n, x, y] = PLACES[k], g = make("g", { class: k === to ? "place is-next" : "place", transform: `translate(${x} ${y})` }, svg); make("circle", { r: 9 }, g); make("text", { y: -20 }, g).textContent = n; }
    const ship = make("path", { class: "ship", d: "M0-21C8-11 9 0 7 15H-7C-9 0-8-11 0-21Z" }, svg);
    log.textContent = `${PLACES[from][0]} to ${PLACES[to][0]}, course ${String(c.bearing).padStart(3, "0")}°`;
    box.append(map, log); document.documentElement.append(box);
    const W = innerWidth, H = innerHeight, z = Math.max(W / 1000, H / 760), L = whole.getTotalLength(), N = Math.ceil(L / 7), pts = [];
    for (let i = 0; i <= N; i++) { const q = whole.getPointAtLength(L * i / N); pts.push([q.x, q.y]); }
    map.style.width = 1600 * z + "px"; map.style.height = 1000 * z + "px";
    const hold = (v, size, view) => Math.min(0, Math.max(view - size, view / 2 - v));
    return { box, length: L, at(k) {
      const f = k * N, i = Math.min(N - 1, Math.floor(f)), a = pts[i], b = pts[i + 1], x = a[0] + (b[0] - a[0]) * (f - i), y = a[1] + (b[1] - a[1]) * (f - i);
      const e = pts[Math.min(N, i + 4)], s = pts[Math.max(0, Math.min(i, N - 4))];
      line.setAttribute("d", "M" + pts.slice(0, i + 1).map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L") + `L${x.toFixed(1)} ${y.toFixed(1)}`);
      ship.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(Math.atan2(e[0] - s[0], s[1] - e[1]) * 180 / Math.PI).toFixed(1)})`);
      map.style.transform = `translate3d(${hold(x * z, 1600 * z, W).toFixed(1)}px,${hold(y * z, 1000 * z, H).toFixed(1)}px,0)`;
    } };
  }

  /* ---------- Arriving ---------- */
  try {
    const v = JSON.parse(sessionStorage.getItem("voyage") || "null"); sessionStorage.removeItem("voyage");
    if (v && v.to === here && PLACES[v.from] && Date.now() - v.at < 15000 && !calm.matches) {
      const c = chart(v.from, v.to); c.at(1);
      let done = false;
      const land = () => { if (done) return; done = true; c.box.classList.add("is-landing"); setTimeout(() => c.box.remove(), 520); };
      document.addEventListener("DOMContentLoaded", () => requestAnimationFrame(() => requestAnimationFrame(land)));
      setTimeout(land, 1500);
    }
  } catch (e) { /* storage is blocked: the page simply opens */ }

  /* ---------- Leaving ---------- */
  const target = (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin) return null;
    const to = clean(a.pathname);
    return PLACES[to] && PLACES[here] && to !== here ? { a, to } : null;
  };
  const fetched = new Set();
  const warm = (e) => { const t = target(e); if (t && !fetched.has(t.to)) { fetched.add(t.to); const l = document.createElement("link"); l.rel = "prefetch"; l.href = t.to; document.head.append(l); } };
  ["pointerover", "touchstart", "focusin"].forEach((n) => document.addEventListener(n, warm, { passive: true }));

  let trip = null;
  const clear = () => { if (trip) { cancelAnimationFrame(trip.raf); trip.c.box.remove(); trip = null; } };
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm.matches) return;
    const t = target(e); if (!t || trip) return;
    e.preventDefault(); warm(e);
    const go = () => {
      if (!trip || trip.gone) return; trip.gone = true;
      try { sessionStorage.setItem("voyage", JSON.stringify({ from: here, to: t.to, at: Date.now() })); } catch (err) {}
      location.href = t.a.href;
      setTimeout(clear, 8000); // the next page never came: give this one back
    };
    const c = chart(here, t.to), ms = Math.min(1400, 700 + c.length * .6), t0 = performance.now();
    trip = { c, raf: 0 }; c.at(0);
    c.box.addEventListener("click", () => { cancelAnimationFrame(trip.raf); c.at(1); go(); }); // in a hurry: skip the trip
    const sail = (now) => { if (!trip) return; const k = Math.max(0, Math.min(1, (now - t0 - 120) / ms)); c.at(k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2); if (k < 1) trip.raf = requestAnimationFrame(sail); else go(); };
    trip.raf = requestAnimationFrame(sail);
  });
  addEventListener("pageshow", (e) => { if (e.persisted) clear(); }); // back button
})();
