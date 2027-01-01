/* Work: each project's name acts out what the project does. Drawn once as it arrives, again on hover or tap. */
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (x) => Math.max(0, Math.min(1, x)), out = (x) => 1 - (1 - clamp(x)) ** 3, mix = (a, b, k) => a + (b - a) * k;
  const back = (x) => { x = clamp(x) - 1; return 1 + 2.4 * x ** 3 + 1.4 * x * x; };
  const random = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  let C;
  const colours = () => { const s = getComputedStyle(document.documentElement), g = (n) => (s.getPropertyValue("--fx-" + n) || s.getPropertyValue("--" + n)).trim(); C = { ink: g("ink"), deep: g("deep"), shallow: g("shallow"), land: g("land"), tidal: g("tidal"), magenta: g("magenta"), soft: g("soft") }; };

  /* Each effect: (c = canvas context, t = 0 to 1, b = box) and, for "raw" ones, it draws the letters itself */
  const FX = {
    /* A habitat map spreads, then the six best squares stand out */
    nautical: { ms: 1900, draw(c, t, b) {
      const s = b.fs / 9, r = random(7), cols = Math.ceil(b.w / s), rows = Math.ceil(b.h / s), ramp = [C.shallow, C.tidal, C.land];
      c.fillStyle = C.deep; c.fillRect(0, 0, b.w, b.h);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const q = .5 + .28 * Math.sin(i * .31 + j * .5) + .22 * Math.sin(i * .13 - j * .7 + 2) + (r() - .5) * .25;
        if (t * 1.5 < Math.hypot(i / cols - .1, (j / rows - .5) * .3) + r() * .25) continue;
        c.fillStyle = ramp[Math.floor(clamp(q) * 2.99)]; c.fillRect(i * s, j * s, s - 1, s - 1);
      }
      c.fillStyle = C.magenta;
      b.g.filter((_, i) => i % 2 === 0).slice(0, 6).forEach((g, i) => { const k = back((t - .72 - i * .03) / .14); if (k > 0) { const z = s * 1.9 * k; c.fillRect(Math.round((g.x + g.w * .32) / s) * s - z / 2, Math.round((g.base - b.fs * .3) / s) * s - z / 2, z, z); } });
    } },
    /* Parts drop into their slots, then the power comes on from left to right */
    oasis: { ms: 2000, raw: true, draw(c, t, b) {
      b.g.forEach((g, i) => {
        const k = back((t - i * .035) / .28); if (t < i * .035) return;
        c.save(); c.beginPath(); c.rect(g.x - b.fs * .1, g.top - 2, g.w + b.fs * .2, b.lh + 4); c.clip();
        c.fillStyle = t > .74 + (g.x / b.w) * .2 ? C.land : C.shallow;
        c.fillText(g.c, g.x, g.base + (i % 2 ? 1 : -1) * (1 - k) * b.lh); c.restore();
      });
      b.outline(c);
      if (t > .7) { const g = b.g[b.g.length - 1]; c.fillStyle = C.magenta; c.beginPath(); c.arc(g.x + g.w + b.fs * .16, g.base - b.fs * .07, b.fs * .07 * back((t - .7) / .1), 0, 7); c.fill(); }
    } },
    /* Registrations stream in and fill the word */
    innov8: { ms: 2000, draw(c, t, b) {
      const s = b.fs / 13, r = random(3); c.fillStyle = C.deep; c.fillRect(0, 0, b.w, b.h);
      for (let y = s / 2; y < b.h; y += s) for (let x = s / 2; x < b.w; x += s) {
        const d = r() * .3 + (x / b.w) * .35, k = out((t - d) / .34), hot = r() < .14, y0 = r() * b.h;
        if (t <= d) continue;
        c.fillStyle = hot ? C.magenta : C.ink; c.beginPath(); c.arc(mix(-s * 4, x, k), mix(y0, y, k), s * .43, 0, 7); c.fill();
      }
    } },
    /* Scattered case cards slide together into matches */
    aicte: { ms: 1800, draw(c, t, b) {
      const w = b.fs * .62, h = b.fs * .25, r = random(11), set = [C.shallow, C.land, C.tidal, C.magenta];
      c.fillStyle = C.deep; c.fillRect(0, 0, b.w, b.h);
      for (let j = 0, y = 0; y < b.h; j++, y += h) for (let i = 0, x = -(j % 2) * w / 2; x < b.w; i++, x += w) {
        const k = back((t - r() * .35) / .5), a = (r() - .5) * 2.4, dx = (r() - .5) * b.fs * 2.2, dy = (r() - .5) * b.fs * 1.8;
        c.save(); c.translate(x + w / 2 + dx * (1 - k), y + h / 2 + dy * (1 - k)); c.rotate(a * (1 - k));
        c.fillStyle = set[(Math.floor(i / 2) + j * 3) % 4]; c.fillRect(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2); c.restore();
      }
    } },
    /* A radar sweep raises a bar for each district */
    skillradar: { ms: 2100, draw(c, t, b) {
      c.fillStyle = C.shallow; c.fillRect(0, 0, b.w, b.h);
      b.lines.forEach((l, n) => {
        const s = b.fs / 7, r = random(21 + n), cx = l.x + l.w / 2, a = mix(Math.PI, 2.08 * Math.PI, clamp(t * 1.08)), base = l.base + b.fs * .22;
        for (let x = l.x; x < l.x + l.w; x += s) {
          const h = b.fs * (.3 + r() * .7), at = Math.atan2(-b.fs * .6, x + s / 2 - cx) + 2 * Math.PI, k = out((a - at) / .5);
          if (k > 0) { c.fillStyle = h > b.fs * .72 ? C.magenta : C.ink; c.fillRect(x, base - h * k, s - 1.5, h * k); }
        }
        if (t < .96) { c.fillStyle = C.magenta; c.globalAlpha = .35; c.beginPath(); c.moveTo(cx, base); c.arc(cx, base, l.w, a - .22, a); c.fill(); c.globalAlpha = 1; }
      });
    } },
    /* A path lights up from the first letter to the last */
    pathlight: { ms: 1700, draw(c, t, b) {
      c.fillStyle = C.soft; c.fillRect(0, 0, b.w, b.h);
      const x = out(t) * (b.w + b.fs), g = c.createLinearGradient(x - b.fs * 1.3, 0, x, 0);
      c.fillStyle = C.land; c.fillRect(0, 0, x - b.fs * 1.29, b.h); g.addColorStop(0, C.land); g.addColorStop(1, C.soft); c.fillStyle = g; c.fillRect(x - b.fs * 1.3, 0, b.fs * 1.3, b.h);
      c.strokeStyle = C.magenta; c.lineWidth = b.fs * .05; c.setLineDash([b.fs * .16, b.fs * .09]);
      b.lines.forEach((l) => { c.beginPath(); for (let i = 0; i <= Math.min(x, b.w); i += 8) c.lineTo(i, l.base - b.fs * .26 + Math.sin(i / b.fs * 2.2) * b.fs * .12); c.stroke(); }); c.setLineDash([]);
    } },
    /* The letters slide open into layers, like a scan, and close again */
    anatomy: { ms: 1900, raw: true, draw(c, t, b) {
      const n = 8, h = b.lh / n, open = Math.sin(clamp(t) * Math.PI) ** .8, set = [C.land, C.tidal, C.shallow, C.magenta];
      b.lines.forEach((l) => { for (let i = 0; i < n; i++) {
        const y = l.top + i * h, d = (i % 2 ? 1 : -1) * open * b.fs * .34 * (1 - Math.abs(i - 3.5) / 8);
        c.save(); c.beginPath(); c.rect(-b.fs, y, b.w + 2 * b.fs, h + .6); c.clip(); c.translate(d, 0);
        c.fillStyle = set[i % 4]; b.text(c, l); b.outline(c, l); c.restore();
      } });
    } },
    /* Two photos of the same ground shift until they lock */
    moon: { ms: 2100, raw: true, draw(c, t, b) {
      const k = [0, .22, .18, .55, .5, .86, 1, 1], p = clamp(t / .8) * (k.length - 1), i = Math.min(k.length - 2, Math.floor(p)), e = 1 - mix(k[i], k[i + 1], out((p - i) * 1.5));
      const lay = (col, dx, dy, a) => { c.save(); c.translate(b.w * .12 + dx, b.h / 2 + dy); c.rotate(a); c.translate(-b.w * .12, -b.h / 2); c.fillStyle = col; c.globalAlpha = e < .01 ? 1 : .62; b.lines.forEach((l) => b.text(c, l)); c.restore(); };
      if (e > .01) { lay(C.magenta, e * b.fs * .3, e * b.fs * .22, e * .06); lay(C.soft, -e * b.fs * .1, -e * b.fs * .1, 0); return; }
      lay(C.ink, 0, 0, 0); c.globalCompositeOperation = "source-atop";
      const r = random(5); for (let n = 0; n < b.w / b.fs * 16; n++) { const x = r() * b.w, y = r() * b.h, z = b.fs * (.03 + r() * r() * .13), a = out((t - .8) / .2); c.globalAlpha = a; c.fillStyle = C.shallow; c.beginPath(); c.arc(x, y, z, 0, 7); c.fill(); c.fillStyle = C.ink; c.beginPath(); c.arc(x + z * .22, y + z * .22, z * .8, 0, 7); c.fill(); }
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    } },
  };

  function make(el) {
    const fx = FX[el.dataset.fx], cv = document.createElement("canvas"), c = cv.getContext("2d"), m = document.createElement("canvas"), mc = m.getContext("2d");
    cv.setAttribute("aria-hidden", "true"); el.append(cv);
    let b, d, pad, raf = 0, shown = 0;
    function size() {
      const s = getComputedStyle(el), o = el.getBoundingClientRect(), node = el.firstChild, range = document.createRange(), fs = parseFloat(s.fontSize);
      d = Math.min(devicePixelRatio || 1, 2); pad = fs * .4;
      const w = o.width + pad * 2, h = o.height + pad;
      for (const k of [cv, m]) { k.width = w * d; k.height = h * d; }
      Object.assign(cv.style, { left: -pad + "px", top: -pad / 2 + "px", width: w + "px", height: h + "px" });
      const font = (x) => { x.setTransform(d, 0, 0, d, pad * d, pad / 2 * d); x.font = `900 ${fs}px Besley`; x.textBaseline = "alphabetic"; x.lineJoin = "round"; };
      font(c); font(mc);
      const g = [], f = c.measureText("x");
      [...node.data].forEach((ch, i) => {
        if (!ch.trim()) return; range.setStart(node, i); range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect(), top = r.top - o.top;
        g.push({ c: ch, x: r.left - o.left, w: r.width, top, base: top + (r.height - f.fontBoundingBoxAscent - f.fontBoundingBoxDescent) / 2 + f.fontBoundingBoxAscent });
      });
      const lines = []; g.forEach((q) => { let l = lines.find((z) => Math.abs(z.base - q.base) < 4); if (!l) lines.push(l = { base: q.base, top: q.base - fs * .86, x: q.x, g: [] }); l.g.push(q); l.w = q.x + q.w - l.x; });
      const text = (x, l) => l.g.forEach((q) => x.fillText(q.c, q.x, q.base));
      const outline = (x, l) => { x.strokeStyle = C.ink; x.lineWidth = Math.max(1.5, fs / 62); (l ? l.g : g).forEach((q) => x.strokeText(q.c, q.x, q.base)); };
      b = { w: o.width, h: o.height, fs, lh: fs * 1.12, g: g.map((q) => ({ ...q, top: q.base - fs * .86 })), lines, text, outline };
      mc.fillStyle = "#000"; lines.forEach((l) => text(mc, l));
    }
    function draw(t) {
      shown = t; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.restore();
      c.save(); fx.draw(c, t, b); c.restore();
      if (fx.raw) return;
      c.save(); c.globalCompositeOperation = "destination-in"; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(m, 0, 0); c.restore(); b.outline(c);
    }
    function play() {
      if (raf) return; if (calm) return draw(1);
      const t0 = performance.now(); raf = requestAnimationFrame(function f(now) { const t = clamp((now - t0) / fx.ms); draw(t); raf = t < 1 ? requestAnimationFrame(f) : 0; });
    }
    size(); el.classList.add("fx"); draw(calm ? 1 : 0);
    el.addEventListener("pointerenter", play); el.addEventListener("click", play);
    return { el, play, redo() { size(); draw(raf ? shown : shown && 1); } };
  }

  const links = [...document.querySelectorAll(".index a")];
  const start = () => {
    colours();
    const all = [...document.querySelectorAll("[data-fx]")].map(make);
    const first = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { first.unobserve(e.target); all.find((a) => a.el === e.target).play(); } }), { threshold: .7 });
    all.forEach((a) => first.observe(a.el));
    const where = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((l) => l.classList.toggle("is-active", l.hash === "#" + e.target.id)); }), { rootMargin: "-30% 0px -65% 0px" });
    document.querySelectorAll(".project").forEach((p) => where.observe(p));
    addEventListener("themechange", () => { colours(); all.forEach((a) => a.redo()); });
    let w = innerWidth; addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; all.forEach((a) => a.redo()); } });
  };
  (document.fonts ? document.fonts.load("900 60px Besley") : Promise.resolve()).then(start, start);
})();
