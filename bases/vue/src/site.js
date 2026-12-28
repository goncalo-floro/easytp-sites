// O que a página faz depois de abrir: mudar de tema, lembrar a língua escolhida e contar as visitas.
(() => {
  const root = document.documentElement, remember = (key, value) => { try { localStorage.setItem(key, value); } catch { /* sem memória */ } };
  document.addEventListener("click", event => {
    if (event.target.closest("[data-theme-button]")) {
      const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
      root.dataset.theme = dark ? "light" : "dark";
      remember("theme", root.dataset.theme);
    }
    const language = event.target.closest("[data-language]");
    if (language) remember("site-language", language.dataset.language);
  });

  // As visitas: cada pessoa conta uma vez por dia. No computador de quem o faz, não conta.
  async function count(place) {
    if (!/^https?:$/.test(location.protocol) || /^(localhost|127\.|\[::1\])/.test(location.hostname)) return;
    const key = place.dataset.visits, today = new Date().toDateString();
    let last = "";
    try { last = localStorage.getItem(`visit-${key}`); } catch { /* conta na mesma */ }
    const answer = await fetch(`https://abacus.jasoncameron.dev/${last === today ? "get" : "hit"}/easytp-sites/${encodeURIComponent(key)}`);
    if (!answer.ok) return;
    const { value } = await answer.json();
    remember(`visit-${key}`, today);
    place.textContent = (value === 1 ? place.dataset.one : place.dataset.many).replace("{n}", new Intl.NumberFormat(root.lang).format(value));
    place.hidden = false;
  }
  let tries = 0;
  (function look() { // com React e Vue, a página só aparece um instante depois
    const place = document.querySelector("[data-visits]");
    if (place) count(place).catch(() => {}); else if (tries++ < 50) setTimeout(look, 100);
  })();
})();

//<<< o movimento: os blocos aparecem ao chegar a eles, e as formas seguem o rato, o deslizar da página ou a mão de quem visita
(() => {
  const root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)"), editing = "editing" in root.dataset, all = selector => [...document.querySelectorAll(selector)];
  function entrances() {
    if (calm.matches || editing || !globalThis.IntersectionObserver) return;
    const watch = new IntersectionObserver(list => { for (const { isIntersecting, target } of list) if (isIntersecting) { watch.unobserve(target); target.classList.remove("wait"); target.classList.add("enter"); } }, { rootMargin: "0px 0px -8% 0px" });
    for (const block of all(".block[data-motion]")) if (block.getBoundingClientRect().top > innerHeight * 0.92) { block.classList.add("wait"); watch.observe(block); } else block.classList.add("enter");
  }

  // as que seguem o rato e as que andam com a página
  let mouse = null, asked = 0;
  function place() {
    asked = 0;
    for (const shape of all(".shape.follow")) if (mouse) { const r = shape.getBoundingClientRect(), x = mouse[0] - r.left - r.width / 2, y = mouse[1] - r.top - r.height / 2, far = Math.hypot(x, y) || 1, go = Math.min(far * 0.16, 46); shape.style.setProperty("--mx", `${(x / far * go).toFixed(1)}px`); shape.style.setProperty("--my", `${(y / far * go).toFixed(1)}px`); }
    for (const shape of all(".shape.scroll")) { const r = shape.closest(".block").getBoundingClientRect(); shape.style.setProperty("--my", `${((r.top + r.height / 2 - innerHeight / 2) * 0.28).toFixed(1)}px`); }
  }
  const soon = () => { if (!calm.matches) asked ||= requestAnimationFrame(place); };
  addEventListener("pointermove", event => { if (event.pointerType === "mouse") { mouse = [event.clientX, event.clientY]; soon(); } }, { passive: true });
  addEventListener("scroll", soon, { passive: true }); addEventListener("resize", soon);

  // as que se agarram: largam-se com o balanço que levavam e batem nas bordas do bloco
  const RESTING = "a, button, input, textarea, select, summary, video, iframe, img, h1, h2, h3, p, li, dt, dd", loose = new Map();
  let held = null;
  const at = event => editing ? null : all(".shape[data-grab]").reverse().find(shape => { const r = shape.getBoundingClientRect(); return event.clientX > r.left && event.clientX < r.right && event.clientY > r.top && event.clientY < r.bottom && (shape.classList.contains("front") || !event.target.closest?.(RESTING)); });
  const move = (s, x, y) => { s.x = x; s.y = y; s.shape.style.setProperty("--dx", `${x.toFixed(1)}px`); s.shape.style.setProperty("--dy", `${y.toFixed(1)}px`); };
  addEventListener("pointerdown", event => {
    const shape = event.button === 0 && at(event);
    if (!shape) return;
    const s = loose.get(shape) ?? { shape, x: 0, y: 0 };
    loose.set(shape, s); Object.assign(s, { vx: 0, vy: 0, on: false }); held = { s, x: event.clientX - s.x, y: event.clientY - s.y, last: [event.clientX, event.clientY, performance.now()] };
    shape.classList.add("held"); event.preventDefault();
  });
  addEventListener("mousedown", event => { if (held) event.preventDefault(); }); // para não escolher texto
  addEventListener("touchstart", event => { if (held || at(event.touches[0])) event.preventDefault(); }, { passive: false }); // para a página não deslizar ao mesmo tempo
  addEventListener("pointermove", event => {
    if (!held) { if (event.pointerType === "mouse" && !editing) root.style.cursor = at(event) ? "grab" : ""; return; }
    const now = performance.now(), [x, y, before] = held.last, time = Math.max(8, now - before) / 1000, { s } = held;
    s.vx = s.vx * 0.5 + (event.clientX - x) / time * 0.5; s.vy = s.vy * 0.5 + (event.clientY - y) / time * 0.5; held.last = [event.clientX, event.clientY, now];
    move(s, event.clientX - held.x, event.clientY - held.y);
  });
  function drop() {
    if (!held) return;
    const { s, last } = held; held = null; s.shape.classList.remove("held");
    if (performance.now() - last[2] > 90 || calm.matches) return; // parou antes de largar
    const top = 2600, fast = Math.hypot(s.vx, s.vy); if (fast > top) { s.vx *= top / fast; s.vy *= top / fast; }
    s.on = true; let before = performance.now();
    requestAnimationFrame(function run(now) {
      if (!s.on || !s.shape.isConnected) return;
      const time = Math.min(0.03, Math.max(0, now - before) / 1000), box = s.shape.parentElement.getBoundingClientRect(), r = s.shape.getBoundingClientRect(); before = now;
      if (r.left < box.left && s.vx < 0 || r.right > box.right && s.vx > 0) s.vx *= -0.8;
      if (r.top < box.top && s.vy < 0 || r.bottom > box.bottom && s.vy > 0) s.vy *= -0.8;
      s.vx *= 1 - 1.5 * time; s.vy *= 1 - 1.5 * time; move(s, s.x + s.vx * time, s.y + s.vy * time);
      if (Math.hypot(s.vx, s.vy) > 8) requestAnimationFrame(run); else s.on = false;
    });
  }
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);

  let tries = 0;
  (function start() { if (document.querySelector("main > .block")) { entrances(); soon(); } else if (tries++ < 100) setTimeout(start, 30); })(); // com React e Vue, a página só aparece um instante depois
})();
//>>>
