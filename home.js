/* Home: a sonar ping that reveals depths, and a waterline you pull up to see how the page is built */
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sea = document.querySelector(".sea"), sonar = sea.querySelector(".sonar"), ring = sea.querySelector(".ring");

  /* ---------- Sonar ---------- */
  const aim = (e) => { const r = sea.getBoundingClientRect(); sea.style.setProperty("--x", e.clientX - r.left + "px"); sea.style.setProperty("--y", e.clientY - r.top + "px"); };
  let fade;
  sea.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { aim(e); sonar.classList.add("is-on"); } });
  sea.addEventListener("pointerleave", () => sonar.classList.remove("is-on"));
  sea.addEventListener("click", (e) => {
    if (e.target.closest("a, button, .line")) return;
    aim(e);
    ring.classList.remove("go"); void ring.offsetWidth; ring.classList.add("go");
    sonar.classList.add("is-on");
    clearTimeout(fade);
    if (!matchMedia("(hover: hover)").matches) fade = setTimeout(() => sonar.classList.remove("is-on"), 2600);
  });

  /* ---------- Waterline ---------- */
  const line = sea.querySelector(".line"), wave = line.querySelector("path"), hint = sea.querySelector(".hint");
  const under = sea.querySelector(".under"), name = sea.querySelector(".name"), dry = name.querySelector("b"), sunk = name.querySelector(".sunk");
  const STEP = 24;
  let W, H, bar, rest, y, v = 0, goal, amp = 0, phase = 0, raf = 0, drag = null, seen = false;

  function paint() {
    const pts = [];
    for (let x = 0; x <= W + STEP; x += STEP) pts.push([x, y + Math.sin(x / 95 + phase) * (3 + amp) + Math.sin(x / 41 - phase * 1.6) * (1.5 + amp * .4)]);
    const clip = (box, up) => { // the same wave, in the coordinates of whichever element it cuts
      const p = pts.map(([a, b]) => `${(a - box.x).toFixed(1)}px ${(b - box.y).toFixed(1)}px`).join(",");
      return `polygon(${p},${W + 99}px ${up ? -999 : H + 999}px,-99px ${up ? -999 : H + 999}px)`;
    };
    sea.style.setProperty("--wave", clip({ x: 0, y: 0 }, false));
    const at = { x: name.offsetLeft + dry.offsetLeft, y: name.offsetTop + dry.offsetTop };
    dry.style.setProperty("--above", clip(at, true));
    sunk.style.setProperty("--below", clip(at, false));
    line.style.setProperty("--wl", y + "px");
    wave.setAttribute("d", "M" + pts.map(([a, b]) => `${a} ${(b - y + 24).toFixed(1)}`).join("L"));
    const shown = Math.round((1 - y / H) * 100);
    line.setAttribute("aria-valuenow", shown);
    line.setAttribute("aria-valuetext", shown + "% of the page under water");
  }
  /* A spring moves the line; the loop stops as soon as the water is still */
  let last;
  function loop(now) {
    const dt = Math.min(.032, (now - (last || now)) / 1000 || .016); last = now;
    v += ((goal - y) * (drag ? 420 : 90) - v * (drag ? 40 : 13)) * dt; y += v * dt;
    amp += (Math.min(16, Math.abs(v) / 45) - amp) * .12; phase += dt * (1.5 + amp * .5);
    if (!drag && Math.abs(goal - y) < .3 && Math.abs(v) < 2 && amp < .15) { y = goal; v = amp = 0; raf = 0; last = 0; paint(); return; }
    paint(); raf = requestAnimationFrame(loop);
  }
  const go = (to) => { goal = Math.max(bar, Math.min(H - 30, to)); if (calm) { y = goal; paint(); } else if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };

  const px = (el) => Math.round(parseFloat(getComputedStyle(el).fontSize));
  const kb = (n) => { const e = performance.getEntriesByType("resource").find((r) => r.name.includes(n)); return e && e.encodedBodySize ? `, ${Math.round(e.encodedBodySize / 1024)} KB` : ""; };
  function parts() { // labels come from the real page, so they can't go out of date
    const o = sea.getBoundingClientRect();
    under.replaceChildren(...[...sea.querySelectorAll("[data-part]")].filter((el) => el.offsetWidth).map((el) => {
      const r = (el === name ? dry : el).getBoundingClientRect(), d = document.createElement("div"), s = document.createElement("span");
      d.className = "part" + (el.dataset.side ? " right" : "") + (r.top - o.top < 30 ? " in" : "") + (el.dataset.foot ? " foot" : "");
      Object.assign(d.style, { left: r.left - o.left + "px", top: r.top - o.top + "px", width: r.width + "px", height: r.height + "px" });
      s.textContent = el === name ? `h1, Besley Black at ${px(el)} pixels` : el.dataset.file ? `WebP photo${kb(el.dataset.file)}` : el.dataset.part;
      d.append(s); return d;
    }));
  }
  function measure(first) {
    const f = first ? 0 : goal / H;
    W = sea.clientWidth; H = sea.clientHeight; bar = sea.querySelector(".top").offsetHeight + 34;
    const b = dry.getBoundingClientRect(), top = b.top - sea.getBoundingClientRect().top;
    rest = top + b.height * (W < 760 ? .76 : .6);
    parts();
    if (first) { y = H + 20; go(rest); } else { y = goal = f * H; paint(); }
  }
  const pulled = () => { if (!seen) { seen = true; hint.classList.add("is-done"); } };
  line.addEventListener("pointerdown", (e) => { drag = { off: e.clientY - y, id: e.pointerId }; line.setPointerCapture(e.pointerId); });
  line.addEventListener("pointermove", (e) => { if (drag) { go(e.clientY - drag.off); if (Math.abs(goal - rest) > 30) pulled(); } });
  ["pointerup", "pointercancel"].forEach((t) => line.addEventListener(t, () => { drag = null; }));
  line.addEventListener("keydown", (e) => {
    const k = { ArrowUp: -H * .06, ArrowDown: H * .06, PageUp: -H * .25, PageDown: H * .25 }[e.key];
    const to = k ? goal + k : e.key === "Home" ? H : e.key === "End" ? 0 : null;
    if (to !== null) { e.preventDefault(); go(to); pulled(); }
  });
  let w = 0;
  const start = () => { w = innerWidth; measure(true); addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; measure(false); } }); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
})();
