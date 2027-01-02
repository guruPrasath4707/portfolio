/* Case studies: the cross-section trip, and one thing to try on each page */
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

  /* ---------- Follow one request through the cross-section ---------- */
  $$(".dive").forEach((dive) => {
    const cut = $(".sea-cut", dive), steps = $$(".trip li", dive), button = $(".trip .btn", dive), nodes = Object.fromEntries($$(".node", dive).map((n) => [n.dataset.node, n]));
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    svg.setAttribute("aria-hidden", "true"); svg.append(line); cut.append(svg);
    let at = -1, timer;
    const centre = (k) => { const a = cut.getBoundingClientRect(), b = nodes[k].getBoundingClientRect(); return [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2]; };
    const show = (i) => {
      at = i;
      steps.forEach((s, j) => s.classList.toggle("is-on", j === i));
      for (const k in nodes) nodes[k].classList.toggle("is-on", i >= 0 && steps[i].dataset.at === k);
      line.setAttribute("d", i < 1 ? "" : "M" + steps.slice(0, i + 1).map((s) => centre(s.dataset.at).map(Math.round)).join("L"));
    };
    const next = () => { if (at + 1 < steps.length) { show(at + 1); timer = setTimeout(next, calm ? 3200 : 2300); } else { button.textContent = "Follow it again"; } };
    button.addEventListener("click", () => { clearTimeout(timer); at = -1; button.textContent = "Start over"; next(); });
    steps.forEach((s, i) => s.addEventListener("click", () => { clearTimeout(timer); button.textContent = "Follow it again"; show(i); }));
    addEventListener("resize", () => show(at));
  });

  const DEMOS = {
    /* The worked example from NautiCal Blue's own documentation: weights, scores and risk are the app's */
    nautical(box) {
      const parts = [["Water conditions", 100, .25], ["Heat stress, last five years", 48.3, .25], ["Species recorded nearby", 100, .2], ["Seabed depth and slope", 99.7, .1], ["Distance for a boat", 99.7, .05]];
      const field = $("fieldset", box), out = $("output", box), say = $(".say", box);
      const ticks = parts.map(([name, score]) => { const l = el("label", "", "tick"), i = el("input"); i.type = "checkbox"; i.checked = true; l.append(i, name, el("span", score.toFixed(0))); field.append(l); i.addEventListener("change", run); return i; });
      function score(known) { const w = known.reduce((a, p) => a + p[2], 0); return w ? known.reduce((a, p) => a + p[1] * p[2], 0) / w - 33.2 * .05 : null; }
      function run() {
        const known = parts.filter((_, i) => ticks[i].checked), s = score(known), d = s === null ? 0 : s - score(parts);
        ticks.forEach((t, i) => { t.parentNode.lastChild.textContent = t.checked ? parts[i][1].toFixed(0) : "unknown"; });
        out.textContent = s === null ? "?" : s.toFixed(1);
        say.textContent = s === null ? "With nothing known there is no score. The app says unknown, not zero."
          : known.length === 5 ? "All five parts are known. This is the real result for the top site."
          : `${known.length} of 5 parts known. The score moved ${d >= 0 ? "up" : "down"} by ${Math.abs(d).toFixed(1)}, ${Math.abs(d) > 10 ? "so this site depends heavily on what you removed." : "so the result barely depends on what you removed."}`;
      }
      run();
    },

    innov8(box) {
      const field = $(".hunt", box), say = $(".say", box), start = $("button", box);
      const bug = '<svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M14 9l-4-5M26 9l4-5M9 18H3M9 25l-6 3M31 18h6M31 25l6 3M10 32l-4 4M30 32l4 4"/><ellipse cx="20" cy="22" rx="10" ry="13" fill="currentColor"/></svg>';
      let hits, seen, over;
      const spawn = () => {
        if (performance.now() > over) return;
        const b = el("button"); b.type = "button"; b.setAttribute("aria-label", "Bug"); b.innerHTML = bug; seen++;
        b.style.left = Math.random() * (field.clientWidth - 52) + "px"; b.style.top = Math.random() * (field.clientHeight - 52) + "px"; b.style.transform = `rotate(${Math.random() * 360 | 0}deg)`;
        const gone = setTimeout(() => b.remove(), 1250);
        b.addEventListener("pointerdown", hit); b.addEventListener("click", hit);
        function hit() { if (!b.isConnected) return; clearTimeout(gone); b.remove(); hits++; say.textContent = `${hits} squashed`; }
        field.append(b); setTimeout(spawn, 430 + Math.random() * 260);
      };
      start.addEventListener("click", () => {
        hits = seen = 0; over = performance.now() + 12000; start.hidden = true; say.textContent = "Go!"; spawn();
        setTimeout(() => { field.replaceChildren(); start.hidden = false; start.textContent = "Hunt again"; say.textContent = `You squashed ${hits} of ${seen} bugs. ${hits / seen > .8 ? "The Gaming domain would like a word." : hits / seen > .4 ? "Nice work. The rest shipped to production." : "The bugs say thank you."}`; }, 12600);
      });
    },

    /* The same rules as the project's overlap.py */
    aicte(box) {
      const STOP = new Set("a an and are as at by for from in is of on or the to with was were college institution about one complaint reported report reports appear appears please investigate investigation matter take appropriate action regarding request conditions condition same during that this have has had may it their its before after".split(" "));
      const SAME = {}; Object.entries({ enrollment: "admission admissions enrolment enrolments enrollment enrollments", excess: "exceed exceeds exceeded exceeding higher above greater surpass surpasses surpassing surpassed", programme: "programme programmes program programs", appear: "appeared appearing", approve: "approved approving approval approvals sanctioned sanction", capacity: "intake capacity capacities seat seats", faculty: "faculty faculties teaching staff teacher teachers member members", shortage: "fewer below shortfall shortage insufficient less", requirement: "required requirement prescribed norm norms", strength: "strength", qualification: "qualifications qualification", qualified: "qualified" }).forEach(([k, v]) => v.split(" ").forEach((w) => { SAME[w] = k; }));
      const words = (t) => (t.toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => w.length > 1 && !STOP.has(w)), set = (t) => new Set(words(t).map((w) => SAME[w] || w));
      const claims = (t) => {
        const v = t.toLowerCase(), s = {};
        if (/\b(?:intake|capacity|seats?|enrol\w*|admiss\w*)\b/.test(v)) {
          if (/\b(?:did not|does not|do not|has not|have not|never|not)\s+(?:admit\w*|exceed\w*|surpass\w*)\b/.test(v)) s["whether the approved intake was exceeded"] = "no";
          else if (/\b(?:exceed\w*|above|higher than|greater than|surpass\w*)\b|\b(admit\w*)\b.{0,80}\b(?:beyond|above)\b/.test(v)) s["whether the approved intake was exceeded"] = "yes";
        }
        if (/\b(?:faculty|teaching|staff|student.?faculty ratio|ratio|qualification)\b/.test(v)) {
          if (/\b(?:failed to meet|fails to meet|did not meet|does not meet|do not meet|below (?:the )?(?:prescribed|required)|fewer\b.{0,50}\b(?:required|prescribed)|shortfall|insufficient)\b/.test(v)) s["whether the faculty requirement was met"] = "no";
          else if (/\b(?:met|meets)\b.{0,70}\b(?:prescribed|required|faculty|ratio|requirement)\b|\bcompliant with\b/.test(v)) s["whether the faculty requirement was met"] = "yes";
        }
        if (/\b(?:lease|document|certificate)\b/.test(v)) {
          if (/\b(?:not|never)\s+expired\b|\b(?:unexpired|still valid)\b/.test(v)) s["whether the document had expired"] = "no";
          else if (/\bexpired\b/.test(v)) s["whether the document had expired"] = "yes";
        }
        if (/\brefund\w*\b/.test(v)) {
          const asked = /\b(?:ask\w*|request\w*|seek\w*)\b.{0,100}\brefund\w*\b|\brefund\w*\b.{0,35}\b(?:pending|outstanding|not received)/.test(v), done = /\b(?:already|has been|have been|was|were|has already|have already)\s+refunded\b|\b(?:institution|college) refunded\b/.test(v);
          if (asked && !done) s["whether the refund was paid"] = "no"; else if (done && !asked) s["whether the refund was paid"] = "yes";
        }
        return s;
      };
      const years = (t) => [...t.matchAll(/(?<!\d)(20\d{2})\s*[-/–—]\s*(20\d{2})(?!\d)/g)].map((m) => m[1] + "-" + m[2]);
      function compare(a, b, same) {
        const A = set(a), B = set(b), both = [...A].filter((w) => B.has(w)), all = new Set([...A, ...B]).size, like = A.size && B.size ? both.length / all : 0;
        const ca = claims(a), cb = claims(b), clash = Object.keys(ca).filter((k) => cb[k] && cb[k] !== ca[k]), ya = years(a), yb = years(b);
        if (ya.length && yb.length && !ya.some((y) => yb.includes(y))) clash.push("the academic year");
        const score = (same ? .25 : 0) + .75 * like;
        return { score, like, clash, match: !clash.length && score >= .6 && like >= .2, shared: new Set(both), key: (w) => SAME[w] || w };
      }
      box.compare = compare;
      const PAIRS = [
        ["Different words, same problem", "Complaint about admission count exceeding the approved intake for one programme", "Reported enrolment appears higher than the approved intake for a programme", true],
        ["Nearly the same words, opposite claims", "The institution's lease document expired before the inspection date.", "The institution's lease document had not expired before the inspection date.", true],
        ["Same college, different problem", "Institution has not provided required approval compliance documents for the current academic year", "Student alleges delay in returning original academic certificates", false],
      ];
      const pick = $("#d-pair", box), a = $("#d-a", box), b = $("#d-b", box), same = $("#d-same", box), out = $("output", box), say = $(".say", box), marked = $(".marked", box);
      PAIRS.forEach(([n], i) => pick.add(new Option(n, i)));
      const load = () => { const p = PAIRS[pick.value]; if (!p) return; a.value = p[1]; b.value = p[2]; same.checked = p[3]; run(); };
      const own = () => { if (pick.options.length === PAIRS.length) pick.add(new Option("My own", "own")); pick.value = "own"; run(); };
      function run() {
        const r = compare(a.value, b.value, same.checked); out.textContent = Math.round(r.score * 100);
        say.textContent = r.clash.length ? `Blocked. The files disagree about ${r.clash.join(" and ")}, so a person has to look.` : r.match ? "Possible match. A coordinator should compare these two files." : "Not a match. Same college, but nothing here says it is the same problem.";
        marked.replaceChildren("Shared words: ");
        const found = [...new Set([...words(a.value), ...words(b.value)].filter((w) => r.shared.has(r.key(w))))];
        if (!found.length) marked.append("none"); found.forEach((w) => marked.append(el("mark", w), " "));
      }
      pick.addEventListener("change", load); [a, b].forEach((t) => t.addEventListener("input", own)); same.addEventListener("change", run); load();
    },

    /* The seat calculation from the project's scenarios.py, on one invented district */
    skillradar(box) {
      const seats = $("#d-seats", box), lead = $("#d-lead", box), plan = $("#d-plan", box), say = $(".say", box), [oSeats, oLead] = $$("output", box), [, have, extra] = $(".bars", box).children, NEED = 100, NOW = 62;
      $(".bars i", box).remove();
      const run = () => {
        const s = +seats.value, l = +lead.value, h = +plan.value, lift = s * .75 * .7 / 12 * Math.max(0, h - l) / h, gap = NEED - NOW - lift, ratio = gap / NEED;
        oSeats.textContent = s; oLead.textContent = l; have.style.width = NOW + "%"; extra.style.width = Math.max(0, Math.min(NEED - NOW, lift)) + "%";
        say.textContent = l >= h && s ? `No change. The first students finish after ${l} months, and this plan looks only ${h} months ahead.`
          : gap <= 0 ? "The gap is closed, and more seats than this would train people for jobs that aren't there."
          : `Still short by ${gap.toFixed(1)} people a month. ${ratio >= .25 ? "The app would flag a possible shortage." : "The app would call this roughly balanced."}`;
      };
      [seats, lead, plan].forEach((i) => i.addEventListener("input", run)); run();
    },

    /* Questions, scoring and career tags from the project's own code */
    pathlight(box) {
      const Q = [
        ["Which project would you most like to try first?", ["Build a small digital tool", "tech"], ["Find patterns in a dataset", "math"], ["Investigate a question about nature", "science"], ["Design a visual story", "arts"]],
        ["What role would you naturally like to try in a team?", ["Build and test a prototype", "making"], ["Help someone solve a wellbeing challenge", "health"], ["Organize the plan and priorities", "business"], ["Explain the idea to different audiences", "languages"]],
        ["What kind of impact would feel most satisfying?", ["A tool that removes repetitive work", "tech"], ["A clear plan that helps a group act", "business"], ["Reliable evidence about a real-world question", "science"], ["Practical support for health or wellbeing", "health"]],
        ["Which challenge would you be keen to learn about?", ["How to design and test a physical structure", "making"], ["How to model trends and uncertainty", "math"], ["How to explain a complex idea clearly", "languages"], ["How to make an interface easier to use", "arts"]],
      ];
      const TAG = { tech: "technology", math: "mathematics", science: "science", health: "health", business: "business", arts: "arts", making: "building and making", languages: "languages" };
      const JOBS = [["Software Engineer", "tech math making"], ["Data Scientist", "tech math science"], ["Research Scientist", "science math"], ["Biotechnology Researcher", "science health making"], ["Product Manager", "business tech languages"], ["Business Analyst", "business math"], ["UX Designer", "arts tech languages"], ["Science Communicator", "science languages arts"], ["Clinical Psychologist", "health languages"], ["Health Data Analyst", "health tech math"], ["Mechanical Engineer", "making science math"], ["Civil Engineer", "making science"]];
      const count = $(".count", box), h = $("h3", box), list = $(".choices", box), say = $(".say", box); let n = 0, got = [];
      const draw = (focus) => {
        list.replaceChildren(); list.className = "choices"; say.textContent = "";
        if (n < Q.length) {
          count.textContent = `Question ${n + 1} of ${Q.length}`; h.textContent = Q[n][0];
          Q[n].slice(1).forEach(([t, tag]) => { const b = el("button", t); b.type = "button"; b.addEventListener("click", () => { got.push(tag); n++; draw(true); }); list.append(b); });
        } else {
          const score = {}; got.forEach((t) => { score[t] = (score[t] || 0) + 1; });
          const top = Object.keys(score).sort((a, b) => score[b] - score[a]).slice(0, 3);
          const best = JOBS.map(([j, t]) => [j, t.split(" ").filter((x) => top.includes(x))]).filter((x) => x[1].length).sort((a, b) => b[1].length - a[1].length).slice(0, 3);
          count.textContent = "Your answers point to " + top.map((t) => TAG[t]).join(", "); h.textContent = "Careers that share them";
          const ul = el("ul", "", "results"); best.forEach(([j, t]) => { const li = el("li"); li.append(el("b", j), "because of " + t.map((x) => TAG[x]).join(" and ")); ul.append(li); });
          const again = el("button", "Answer again"); again.type = "button"; again.addEventListener("click", () => { n = 0; got = []; draw(true); });
          list.append(ul, again); say.textContent = "A starting point, not a prediction.";
        }
        if (focus) h.focus({ preventScroll: true });
      };
      draw();
    },

    anatomy(box) { const r = $("input", box), p = $(".pair", box), set = () => p.style.setProperty("--cut", r.value + "%"); r.addEventListener("input", set); set(); },

    /* Real hill shading of a height map, done here in the browser */
    moon(box) {
      const [left, right] = $$("canvas", box), sun = $("#d-sun", box), out = $("output", box), say = $(".say", box), N = 168, img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0);
        const d = x.getImageData(0, 0, N, N).data, z = new Float32Array(N * N), K = 55; for (let i = 0; i < N * N; i++) z[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 65535 * K;
        const light = (cv, turn) => {
          const a = turn * Math.PI / 180, e = 32 * Math.PI / 180, L = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)], g = cv.getContext("2d"), o = g.createImageData(N, N), v = new Float32Array(N * N);
          for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) {
            const i = r * N + q, gx = (z[r * N + Math.min(N - 1, q + 1)] - z[r * N + Math.max(0, q - 1)]) / 2, gy = (z[Math.min(N - 1, r + 1) * N + q] - z[Math.max(0, r - 1) * N + q]) / 2;
            v[i] = Math.max(0, (-gx * L[0] - gy * L[1] + L[2]) / Math.hypot(gx, gy, 1)); const s = Math.min(255, v[i] ** .85 * 265); o.data.set([s, s, s, 255], i * 4);
          }
          g.putImageData(o, 0, 0); return v;
        };
        const A = light(left, 0);
        const run = () => {
          const t = +sun.value, B = light(right, t); let n = 0; for (let i = 0; i < A.length; i++) if (Math.abs(A[i] - B[i]) > .12) n++;
          const p = Math.round(n / A.length * 100); out.textContent = t + "°";
          say.textContent = t === 0 ? "The two pictures are identical." : `${p}% of the picture is now clearly lighter or darker. Not one stone has moved.`;
        };
        sun.addEventListener("input", run); run();
      };
      img.src = "/img/moon-heights.png";
    },
  };
  $$("[data-demo]").forEach((b) => DEMOS[b.dataset.demo](b));
})();
