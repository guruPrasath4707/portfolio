(() => {
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/_";

  /* Text scramble, as on the reference sites: letters resolve left to right */
  function scramble(el, finalText, duration = 600) {
    if (reduced) { el.textContent = finalText; return; }
    const start = performance.now();
    const keep = el.innerHTML;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const reveal = Math.floor(p * finalText.length);
      el.textContent = finalText.split("").map((c, i) => (i < reveal || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
      if (p < 1) requestAnimationFrame(tick); else el.innerHTML = keep;
    };
    requestAnimationFrame(tick);
  }
  document.querySelectorAll("[data-scramble]").forEach((el) => {
    let busy = false;
    el.addEventListener("mouseenter", () => {
      if (busy) return;
      busy = true;
      scramble(el, el.dataset.scramble, 450);
      setTimeout(() => (busy = false), 500);
    });
  });

  /* Personal link for a client: /?for=oasis greets them and fills in the form */
  const CLIENTS = { oasis: { greet: "Hi Oasis team! Your sample store is ready to try.", company: "Oasis IT Store", topic: "an online store" } };
  const client = CLIENTS[(new URLSearchParams(location.search).get("for") || "").toLowerCase()];
  if (client) {
    const g = document.querySelector(".greet");
    g.textContent = client.greet;
    g.hidden = false;
    document.getElementById("ml-co").value = client.company;
    document.getElementById("ml-topic").value = client.topic;
  }

  /* Preloader: 000 → 100, once per session */
  if (root.classList.contains("is-loading")) {
    const loader = document.querySelector(".loader");
    const count = loader.querySelector(".loader-count");
    scramble(loader.querySelector(".loader-name"), "GURU PRASATH N", 600);
    const t0 = performance.now(), D = 700;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / D);
      count.textContent = String(Math.round(p * 100)).padStart(3, "0") + " / 100";
      if (p < 1) requestAnimationFrame(step);
      else {
        loader.classList.add("done");
        root.classList.remove("is-loading");
        try { sessionStorage.setItem("gp-loaded", "1"); } catch (e) {}
      }
    };
    requestAnimationFrame(step);
  }

  /* Live clock in Indian Standard Time */
  const clock = document.querySelector(".clock");
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const tickClock = () => { const now = new Date(); clock.textContent = fmt.format(now); clock.dateTime = now.toISOString(); };
  tickClock();
  setInterval(tickClock, 1000);

  /* Current section in the HUD nav */
  const navLinks = [...document.querySelectorAll(".hud-nav a")];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href")));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => s && io.observe(s));

  /* From the profile down, the corner labels sit on a solid bar so headings don't run through them */
  const hud = document.querySelector(".hud"), profile = document.getElementById("profile");
  const solid = () => hud.classList.toggle("hud-solid", profile.getBoundingClientRect().top < 90);
  addEventListener("scroll", solid, { passive: true });
  solid();

  /* Work: scroll position picks the active project (large screens only) */
  const work = document.querySelector(".work");
  const projects = [...document.querySelectorAll(".project")];
  const indexLinks = [...document.querySelectorAll(".index a")];
  const ghost = document.querySelector(".ghost span");
  const counter = document.querySelector(".counter b");
  const big = matchMedia("(min-width: 1000px)");
  let active = -1;

  function setGhost(text) {
    ghost.textContent = "";
    [...text].forEach((c, i) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.textContent = c === " " ? "\u00a0" : c;
      s.style.animationDelay = i * 28 + "ms";
      ghost.appendChild(s);
    });
  }
  function activate(i) {
    if (i === active) return;
    active = i;
    projects.forEach((p, j) => {
      p.classList.toggle("is-active", j === i);
      p.classList.toggle("is-past", j < i);
      p.classList.toggle("is-prev", j === i - 1);
      p.classList.toggle("is-next", j === i + 1);
      p.inert = j !== i;
    });
    indexLinks.forEach((a, j) => a.classList.toggle("is-active", j === i));
    counter.textContent = String(i + 1).padStart(2, "0");
    setGhost(projects[i].dataset.title);
  }
  function onScroll() {
    if (!big.matches) return;
    const r = work.getBoundingClientRect();
    const progress = Math.min(0.999, Math.max(0, -r.top / (r.height - innerHeight)));
    activate(Math.floor(progress * projects.length));
  }
  function setMode() {
    if (big.matches) { active = -1; onScroll(); if (active < 0) activate(0); }
    else { active = -1; projects.forEach((p) => { p.classList.remove("is-active", "is-past", "is-prev", "is-next"); p.inert = false; }); }
  }
  indexLinks.forEach((a, i) => a.addEventListener("click", (e) => {
    if (!big.matches) return;
    e.preventDefault();
    const top = work.getBoundingClientRect().top + scrollY + (i + 0.5) * ((work.offsetHeight - innerHeight) / projects.length);
    scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }));
  addEventListener("scroll", onScroll, { passive: true });
  big.addEventListener("change", setMode);
  setMode();

  /* Fill-in-the-blanks form: no server, it opens the visitor's email app with the message written out */
  const form = document.querySelector(".madlib");
  if (form) {
    form.noValidate = true; // the script shows its own messages; without it the browser's checks apply
    const TO = "gurunagarajan2007@gmail.com";
    const status = form.querySelector(".madlib-status");
    const alt = form.querySelector(".madlib-alt");
    let message = "";
    form.querySelector(".alt-copy").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(message); status.textContent = `Message copied. Paste it into an email to ${TO}.`; }
      catch (err) { status.textContent = `Copying was blocked. Please write to ${TO} directly.`; }
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      alt.hidden = true;
      const f = Object.fromEntries(new FormData(form));
      const name = (f.name || "").trim(), email = (f.email || "").trim();
      form.elements.name.setAttribute("aria-invalid", !name);
      form.elements.email.setAttribute("aria-invalid", !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
      if (!name) { status.textContent = "Add your name first."; form.elements.name.focus(); return; }
      if (form.elements.email.getAttribute("aria-invalid") === "true") { status.textContent = "That email doesn't look right. Check it and press Send again."; form.elements.email.focus(); return; }
      const co = (f.company || "").trim();
      const body = `Hi Guru,\n\nI'm ${name}${co ? " from " + co : ""}.\nI'd like to talk about ${f.topic}, ideally ${f.when}.\nYou can reach me at ${email}.\n`;
      const subject = encodeURIComponent("Website enquiry from " + name);
      message = body;
      form.querySelector(".alt-gmail").href = `https://mail.google.com/mail/?view=cm&fs=1&to=${TO}&su=${subject}&body=${encodeURIComponent(body)}`;
      alt.hidden = false;
      location.href = `mailto:${TO}?subject=${subject}&body=${encodeURIComponent(body)}`;
      status.textContent = `Thanks, ${name.split(" ")[0]}. Your email app should open with the message ready to send.`;
    });
  }
})();
