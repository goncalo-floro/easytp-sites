"use strict";
// O site, tal como vai ficar. Corre numa moldura à parte e fala com a interface por mensagens.
const Preview = (() => {
  let ready = false, waiting = 0, styles = "", shown = "", scroll = false, script = "";
  const INSIDE = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style id="css"></style><style>
    main > .block { cursor: pointer; outline: 2px solid transparent; outline-offset: -2px; transition: outline-color .15s; } main > .block:hover { outline-color: rgb(214 51 108 / .5); } main > .block.now { outline: 4px solid #e0386f; outline-offset: -4px; box-shadow: inset 0 0 0 6px #fff; }
    .shape { cursor: move; } .shapes:has(> .chosen) { z-index: 1; } .shape.chosen { outline: 2px dashed #e0386f; outline-offset: 5px; } .shape.chosen::after { content: ""; position: absolute; right: -14px; bottom: -14px; width: 18px; height: 18px; border-radius: 50%; background: #e0386f; border: 3px solid #fff; box-shadow: 0 1px 4px #0006; }
    iframe, video { pointer-events: none; } main:empty { min-height: 60vh; }</style></head><body><script>
    const root = document.documentElement; root.dataset.editing = "";
    let chosen = null;
    const choose = () => { document.querySelector(".shape.chosen")?.classList.remove("chosen"); if (chosen) document.querySelectorAll("main > .block")[chosen[0]]?.querySelectorAll(".shape")[chosen[1]]?.classList.add("chosen"); };
    addEventListener("message", ({ source, data }) => {
      if (source !== parent) return;
      if (data.theme) root.dataset.theme = data.theme;
      if (data.play) { for (const b of document.querySelectorAll("main > .block[data-motion]")) { b.classList.remove("enter"); void b.offsetWidth; b.classList.add("enter"); } return; }
      if (!data.draw) return;
      if (data.css !== undefined) document.getElementById("css").textContent = data.css;
      root.lang = data.lang; root.dataset.look = data.look; if (data.fixed) delete root.dataset.theme;
      const y = scrollY, open = [...document.querySelectorAll("details")].map(d => d.open);
      document.body.innerHTML = data.html;
      document.querySelectorAll(".enter").forEach(b => b.classList.remove("enter")); root.style.setProperty("--t", -Math.round(performance.now()) + "ms"); // não recomeça a cada letra
      chosen = data.shape === null ? null : [data.block, data.shape]; choose();
      dispatchEvent(new Event("scroll"));
      document.querySelectorAll("details").forEach((d, i) => { d.open = open[i] ?? false; });
      const blocks = document.querySelectorAll("main > .block"), now = blocks[data.block];
      now?.classList.add("now");
      document.querySelectorAll("[data-visits]").forEach(p => { p.hidden = false; p.textContent = p.dataset.many.replace("{n}", "128"); });
      if (data.scroll && now) now.scrollIntoView({ block: "center", behavior: "smooth" }); else scrollTo({ top: data.top ? 0 : y, behavior: "instant" });
    });
    // as formas arrastam-se, e o canto muda-lhes o tamanho
    let drag = null, moved = false;
    const find = (x, y) => { const mine = document.querySelector(".shape.chosen"); if (mine) { const r = mine.getBoundingClientRect(); if (Math.hypot(x - r.right - 5, y - r.bottom - 5) < 20) return [mine, true]; } const under = [...document.querySelectorAll(".shape")].reverse().filter(s => { const r = s.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; }); return under.length ? [under.includes(mine) ? mine : under[0], false] : null; };
    addEventListener("pointerdown", event => {
      const found = !event.target.closest("h1, h2, h3, p, a, li, dt, dd, summary, img:not(.shape img)") || document.querySelector(".shape.chosen") ? find(event.clientX, event.clientY) : null;
      if (!found) { if (chosen) { chosen = null; choose(); } return; }
      const [shape, grow] = found, block = shape.closest(".block"), r = shape.getBoundingClientRect(), middle = [r.left + r.width / 2, r.top + r.height / 2];
      chosen = [[...document.querySelectorAll("main > .block")].indexOf(block), [...block.querySelectorAll(".shape")].indexOf(shape)]; choose();
      drag = { shape, grow, middle, from: [event.clientX - middle[0], event.clientY - middle[1]], size: +shape.style.getPropertyValue("--s"), far: Math.hypot(event.clientX - middle[0], event.clientY - middle[1]) }; moved = true;
      event.preventDefault(); root.setPointerCapture?.(event.pointerId);
    }, true);
    const round = n => Math.round(n * 10) / 10, limit = (n, a, b) => Math.min(b, Math.max(a, n));
    addEventListener("pointermove", event => {
      if (!drag) return;
      const { shape, middle, from } = drag, box = shape.parentElement.getBoundingClientRect(); // medida agora: a página pode ainda estar a deslizar
      if (drag.grow) { drag.now = round(limit(drag.size * Math.hypot(event.clientX - middle[0], event.clientY - middle[1]) / drag.far, 2, 100)); shape.style.setProperty("--s", drag.now); }
      else { drag.x = round(limit((event.clientX - from[0] - box.left) / box.width * 100, -10, 110)); drag.y = round(limit((event.clientY - from[1] - box.top) / box.height * 100, -10, 110)); shape.style.left = drag.x + "%"; shape.style.top = drag.y + "%"; }
    });
    const done = () => { if (!drag) return; const { x, y, now } = drag; drag = null; parent.postMessage({ sites: 1, shape: { block: chosen[0], index: chosen[1], ...(x !== undefined && { x, y }), ...(now !== undefined && { size: now }) } }, "*"); setTimeout(() => { moved = false; }); };
    addEventListener("pointerup", done); addEventListener("pointercancel", done);
    addEventListener("mousedown", event => { if (drag) event.preventDefault(); });
    addEventListener("touchstart", event => { if (drag) event.preventDefault(); }, { passive: false });
    addEventListener("click", event => {
      if (moved) { moved = false; event.preventDefault(); return; }
      if (event.target.closest("[data-theme-button]")) { root.dataset.theme = root.dataset.theme ? (root.dataset.theme === "dark" ? "light" : "dark") : matchMedia("(prefers-color-scheme: dark)").matches ? "light" : "dark"; return; }
      const link = event.target.closest("a"), block = event.target.closest("main > .block");
      if (link) event.preventDefault();
      const all = [...document.querySelectorAll("main > .block")];
      parent.postMessage({ sites: 1, language: link?.dataset.language, menu: link?.closest(".top") ? link.getAttribute("href") : undefined, block: block ? all.indexOf(block) : null }, "*");
    }, true);
    addEventListener("keydown", event => { if ((event.ctrlKey || event.metaKey) && !event.altKey && ["z", "y"].includes(event.key.toLowerCase())) { event.preventDefault(); parent.postMessage({ sites: 1, keys: { key: event.key, ctrlKey: event.ctrlKey, metaKey: event.metaKey, shiftKey: event.shiftKey } }, "*"); } }); // quem carregou no site também pode desfazer
    parent.postMessage({ sites: 1, ready: true }, "*");
  <\/script><script>MOTION<\/script></body></html>`;
  /** O mesmo site, com as imagens no sítio onde estão agora. */
  const withPictures = site => JSON.parse(JSON.stringify(site), (_, v) => typeof v === "string" && /^(images|videos)\/\S+$/.test(v) ? urlOf(v) : v);
  let css = "", page = -1;
  function send() {
    waiting = 0;
    Desk.draw();
    if (!ready || !Site()) return;
    const site = withPictures(Site()), v = Core.view(site, pageNow().id, App.lang), fonts = new URL("fonts/", document.baseURI).href, now = Core.theme(site, fonts, urlOf) + styles, html = Html.body({ ...v, size: file => { const name = Object.keys(site.sizes ?? {}).find(k => urlOf(k) === file); return name ? { width: site.sizes[name][0], height: site.sizes[name][1] } : {}; } });
    const state = JSON.stringify([html, App.block, App.shape, App.lang, v.look]);
    if (state === shown && now === css && !scroll) return;
    $("preview").contentWindow.postMessage({ draw: true, html, ...(now !== css && { css: now }), look: v.look, lang: App.lang, block: App.block, shape: App.shape ?? null, scroll, top: page !== App.page, fixed: !v.toggle }, "*");
    shown = state; css = now; page = App.page; scroll = false;
  }
  /** Mostra o modo claro ou o escuro, quando se estão a escolher as cores dele. */
  const theme = night => $("preview").contentWindow.postMessage({ theme: night ? "dark" : "light" }, "*");
  const draw = go => { if (go === true) scroll = true; waiting ||= requestAnimationFrame(send); };
  addEventListener("message", ({ source, data }) => {
    if (source !== $("preview").contentWindow || data?.sites !== 1) return;
    if (data.ready) { ready = true; css = shown = ""; return draw(); }
    if (data.keys) return Keys.press(data.keys);
    if (data.shape) return Motion.moved(data.shape);
    if (data.language) return setLanguage(data.language);
    if (data.menu) { const file = data.menu.replace(/^\.\.\//, ""), found = Core.allPages(Site()).find(p => p.file === file && p.lang === App.lang); if (found) return openPage(Site().pages.indexOf(found.page)); if (data.menu.startsWith("#")) { const i = pageNow().blocks.findIndex(b => b.id === data.menu.slice(1)); if (i >= 0) return openBlock(i, true); } return; }
    if (data.block !== null && data.block >= 0) openBlock(data.block);
  });
  async function start() {
    styles = await (await fetch("parts/styles.css")).text();
    script = await (await fetch("parts/site.js")).text();
    const motion = script.split("//<<<")[1].replace(/^[^\n]*\n/, "").split("//>>>")[0];
    $("preview").srcdoc = INSIDE.replace("MOTION", () => motion);
  }
  /** Mostra outra vez como os blocos aparecem. */
  const play = () => setTimeout(() => $("preview").contentWindow.postMessage({ play: true }, "*"), 60);
  return { start, draw, theme, play, withPictures, get styles() { return styles; }, get script() { return script; } };
})();
