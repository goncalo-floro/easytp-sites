"use strict";
// O site, tal como vai ficar. Corre numa moldura à parte e fala com a interface por mensagens.
const Preview = (() => {
  let ready = false, waiting = 0, styles = "", shown = "", scroll = false;
  const INSIDE = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style id="css"></style><style>
    main > .block { cursor: pointer; outline: 2px solid transparent; outline-offset: -2px; transition: outline-color .15s; } main > .block:hover { outline-color: rgb(214 51 108 / .5); } main > .block.now { outline: 4px solid #e0386f; outline-offset: -4px; box-shadow: inset 0 0 0 6px #fff; }
    iframe, video { pointer-events: none; } main:empty { min-height: 60vh; }</style></head><body><script>
    const root = document.documentElement;
    addEventListener("message", ({ source, data }) => {
      if (source !== parent) return;
      if (data.theme) root.dataset.theme = data.theme;
      if (!data.draw) return;
      if (data.css !== undefined) document.getElementById("css").textContent = data.css;
      root.lang = data.lang; root.dataset.look = data.look; if (data.fixed) delete root.dataset.theme;
      const y = scrollY, open = [...document.querySelectorAll("details")].map(d => d.open);
      document.body.innerHTML = data.html;
      document.querySelectorAll("details").forEach((d, i) => { d.open = open[i] ?? false; });
      const blocks = document.querySelectorAll("main > .block"), now = blocks[data.block];
      now?.classList.add("now");
      document.querySelectorAll("[data-visits]").forEach(p => { p.hidden = false; p.textContent = p.dataset.many.replace("{n}", "128"); });
      if (data.scroll && now) now.scrollIntoView({ block: "center", behavior: "smooth" }); else scrollTo({ top: data.top ? 0 : y, behavior: "instant" });
    });
    addEventListener("click", event => {
      if (event.target.closest("[data-theme-button]")) { root.dataset.theme = root.dataset.theme ? (root.dataset.theme === "dark" ? "light" : "dark") : matchMedia("(prefers-color-scheme: dark)").matches ? "light" : "dark"; return; }
      const link = event.target.closest("a"), block = event.target.closest("main > .block");
      if (link) event.preventDefault();
      const all = [...document.querySelectorAll("main > .block")];
      parent.postMessage({ sites: 1, language: link?.dataset.language, menu: link?.closest(".top") ? link.getAttribute("href") : undefined, block: block ? all.indexOf(block) : null }, "*");
    }, true);
    parent.postMessage({ sites: 1, ready: true }, "*");
  <\/script></body></html>`;
  /** O mesmo site, com as imagens no sítio onde estão agora. */
  const withPictures = site => JSON.parse(JSON.stringify(site), (_, v) => typeof v === "string" && /^(images|videos)\/\S+$/.test(v) ? urlOf(v) : v);
  let css = "", page = -1;
  function send() {
    waiting = 0;
    Desk.draw();
    if (!ready || !Site()) return;
    const site = withPictures(Site()), v = Core.view(site, pageNow().id, App.lang), fonts = new URL("fonts/", document.baseURI).href, now = Core.theme(site, fonts, urlOf) + styles, html = Html.body({ ...v, size: file => { const name = Object.keys(site.sizes ?? {}).find(k => urlOf(k) === file); return name ? { width: site.sizes[name][0], height: site.sizes[name][1] } : {}; } });
    const state = JSON.stringify([html, App.block, App.lang, v.look]);
    if (state === shown && now === css && !scroll) return;
    $("preview").contentWindow.postMessage({ draw: true, html, ...(now !== css && { css: now }), look: v.look, lang: App.lang, block: App.block, scroll, top: page !== App.page, fixed: !v.toggle }, "*");
    shown = state; css = now; page = App.page; scroll = false;
  }
  /** Mostra o modo claro ou o escuro, quando se estão a escolher as cores dele. */
  const theme = night => $("preview").contentWindow.postMessage({ theme: night ? "dark" : "light" }, "*");
  const draw = go => { if (go === true) scroll = true; waiting ||= requestAnimationFrame(send); };
  addEventListener("message", ({ source, data }) => {
    if (source !== $("preview").contentWindow || data?.sites !== 1) return;
    if (data.ready) { ready = true; css = shown = ""; return draw(); }
    if (data.language) return setLanguage(data.language);
    if (data.menu) { const file = data.menu.replace(/^\.\.\//, ""), found = Core.allPages(Site()).find(p => p.file === file && p.lang === App.lang); if (found) return openPage(Site().pages.indexOf(found.page)); if (data.menu.startsWith("#")) { const i = pageNow().blocks.findIndex(b => b.id === data.menu.slice(1)); if (i >= 0) return openBlock(i, true); } return; }
    if (data.block !== null && data.block >= 0) openBlock(data.block);
  });
  async function start() {
    styles = await (await fetch("parts/styles.css")).text();
    $("preview").srcdoc = INSIDE;
  }
  return { start, draw, theme, get styles() { return styles; } };
})();
