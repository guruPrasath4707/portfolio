/* Two of the PC builder's rules (socket and memory type), using the sample store's own parts list */
(() => {
  const CPUS = [["AMD Ryzen 5 7600", "AM5"], ["AMD Ryzen 7 9700X", "AM5"], ["AMD Ryzen 7 9800X3D", "AM5"], ["AMD Ryzen 9 9950X", "AM5"], ["Intel Core i5-14400F", "LGA1700"], ["Intel Core Ultra 5 245K", "LGA1851"], ["Intel Core Ultra 7 265K", "LGA1851"]];
  const BOARDS = [["Gigabyte B760M DS3H DDR4", "LGA1700", "DDR4"], ["MSI PRO B650M-A WiFi", "AM5", "DDR5"], ["ASUS TUF Gaming B650-Plus WiFi", "AM5", "DDR5"], ["ASUS TUF Gaming X870-Plus WiFi", "AM5", "DDR5"], ["ASUS ROG Strix X870E-E Gaming WiFi", "AM5", "DDR5"], ["MSI PRO B860M-A WiFi", "LGA1851", "DDR5"], ["ASUS Prime Z890-P WiFi", "LGA1851", "DDR5"]];
  const RAM = [["Corsair Vengeance LPX 16 GB DDR4", "DDR4"], ["Kingston Fury Beast 32 GB DDR4", "DDR4"], ["Kingston Fury Beast 32 GB DDR5", "DDR5"], ["G.Skill Trident Z5 RGB 32 GB DDR5", "DDR5"], ["G.Skill Trident Z5 RGB 64 GB DDR5", "DDR5"], ["Corsair Vengeance 96 GB DDR5", "DDR5"]];
  const $ = (id) => document.getElementById(id);
  const cpu = $("fit-cpu"), board = $("fit-board"), ram = $("fit-ram"), fix = $("fit-fix"), out = document.querySelector(".fit-out");
  [[cpu, CPUS, 6], [board, BOARDS, 2], [ram, RAM, 2]].forEach(([el, list, pick]) => {
    list.forEach(([name], i) => el.add(new Option(name, i)));
    el.value = pick; // starts on a real clash: an Intel chip on an AMD board
  });

  function check() {
    const c = CPUS[cpu.value], b = BOARDS[board.value], r = RAM[ram.value];
    const rows = [
      c[1] === b[1] ? [true, `${c[1]} socket matches`] : [false, `The ${c[0]} needs an ${c[1]} motherboard, but this board is ${b[1]}.`],
      r[1] === b[2] ? [true, `${r[1]} memory fits the board`] : [false, `This board takes ${b[2]} memory; the kit you picked is ${r[1]}.`],
    ];
    const ok = rows.every((x) => x[0]);
    const all = [[ok, ok ? "These parts work together." : "This won't work, so the order is blocked."], ...rows];
    out.replaceChildren(...all.map(([good, text], i) => {
      const p = document.createElement("p");
      p.className = (i ? "" : "fit-verdict ") + (good ? "is-ok" : "is-bad");
      p.textContent = i ? (good ? "✓ " : "✕ ") + text : text;
      return p;
    }));
    fix.hidden = ok;
  }
  [cpu, board, ram].forEach((el) => el.addEventListener("change", check));

  // Keep the customer's processor; change the board, then the memory, to match it
  fix.addEventListener("click", () => {
    const socket = CPUS[cpu.value][1];
    if (BOARDS[board.value][1] !== socket) board.value = BOARDS.findIndex((b) => b[1] === socket);
    const mem = BOARDS[board.value][2];
    if (RAM[ram.value][1] !== mem) ram.value = RAM.findIndex((r) => r[1] === mem);
    check();
    cpu.focus({ preventScroll: true }); // the button has just disappeared
  });
  check();
})();
