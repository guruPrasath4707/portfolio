/* Shared by every page */
(() => {
  const root = document.documentElement;
  const store = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };

  /* Links to the old one-page site still land in the right place */
  const moved = { "#work": "/work", "#profile": "/about", "#connect": "/contact", "#p1": "/work#oasis", "#p2": "/work#innov8", "#p3": "/work#aicte", "#p4": "/work#skillradar", "#p6": "/work#pathlight" };
  if (location.pathname === "/" && moved[location.hash]) {
    const [path, hash] = moved[location.hash].split("#");
    return location.replace(path + location.search + (hash ? "#" + hash : ""));
  }

  /* Night mode */
  const night = document.querySelector(".night");
  const showTheme = () => night && night.setAttribute("aria-pressed", root.dataset.theme === "night");
  if (night) night.addEventListener("click", () => {
    if (root.dataset.theme === "night") delete root.dataset.theme; else root.dataset.theme = "night";
    try { localStorage.theme = root.dataset.theme || "day"; } catch (e) {}
    showTheme();
    dispatchEvent(new Event("themechange"));
  });
  showTheme();

  /* Time in Chennai: text on the contact page, a mark on the staff on the home page */
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
  const clock = document.querySelector(".clock"), staff = document.querySelector(".staff");
  const tick = () => {
    const t = fmt.format(new Date()), [h, m] = t.split(":").map(Number);
    if (clock) clock.textContent = t;
    if (staff) { staff.style.setProperty("--t", ((h * 60 + m) / 14.4).toFixed(1) + "%"); document.querySelector(".staff-time").textContent = t; }
  };
  if (clock || staff) { tick(); setInterval(tick, 20000); }

  /* Personal link for a client: /?for=oasis greets them and fills in the form on the contact page */
  const CLIENTS = { oasis: { greet: "Hi Oasis team! Your sample store is ready to try.", company: "Oasis IT Store", topic: "an online store" } };
  const asked = (new URLSearchParams(location.search).get("for") || "").toLowerCase();
  if (CLIENTS[asked]) store.set("for", asked);
  const greet = document.querySelector(".greet");
  if (greet && CLIENTS[asked]) { greet.textContent = CLIENTS[asked].greet; greet.hidden = false; }

  /* Fill-in-the-blanks form: no server, it opens the visitor's email app with the message written out */
  const form = document.querySelector(".madlib");
  if (!form) return;
  const client = CLIENTS[asked || store.get("for")];
  if (client) { form.elements.company.value = client.company; form.elements.topic.value = client.topic; }
  form.noValidate = true; // the script shows its own messages
  const TO = "gurunagarajan2007@gmail.com";
  const status = form.querySelector(".madlib-status"), alt = form.querySelector(".madlib-alt");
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
    const badEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    form.elements.name.setAttribute("aria-invalid", !name);
    form.elements.email.setAttribute("aria-invalid", badEmail);
    if (!name) { status.textContent = "Add your name first."; form.elements.name.focus(); return; }
    if (badEmail) { status.textContent = "That email doesn't look right. Check it and press Send again."; form.elements.email.focus(); return; }
    const co = (f.company || "").trim();
    message = `Hi Guru,\n\nI'm ${name}${co ? " from " + co : ""}.\nI'd like to talk about ${f.topic}, ideally ${f.when}.\nYou can reach me at ${email}.\n`;
    const subject = encodeURIComponent("Website enquiry from " + name), body = encodeURIComponent(message);
    form.querySelector(".alt-gmail").href = `https://mail.google.com/mail/?view=cm&fs=1&to=${TO}&su=${subject}&body=${body}`;
    alt.hidden = false;
    location.href = `mailto:${TO}?subject=${subject}&body=${body}`;
    status.textContent = `Thanks, ${name.split(" ")[0]}. Your email app should open with the message ready to send.`;
  });
})();
