"use strict";
// O site em ecrã inteiro, como se já estivesse publicado: as ligações, os menus, as línguas e o movimento funcionam.
const Full = (() => {
  let box = null, frame = null, trail = [];
  const INSIDE = `(() => {
    const root = document.documentElement, send = data => parent.postMessage({ full: 1, ...data }, "*");
    document.querySelectorAll("[data-visits]").forEach(p => { p.hidden = false; p.textContent = p.dataset.many.replace("{n}", "128"); });
    const jump = id => { const to = id && document.getElementById(id); if (to) { document.querySelector(".here")?.classList.remove("here"); void to.offsetWidth; to.classList.add("here"); to.scrollIntoView(); } else if (!id || id === "top") scrollTo(0, 0); };
    addEventListener("click", event => {
      const link = event.target.closest?.("a[href]"); if (!link) return;
      event.preventDefault(); const to = link.getAttribute("href"); if (to.startsWith("#")) jump(to.slice(1)); else send({ to, language: link.dataset.language, scroll: scrollY });
    });
    addEventListener("keydown", event => { if (event.key === "Escape") send({ leave: true }); });
    new MutationObserver(() => send({ theme: root.dataset.theme })).observe(root, { attributeFilter: ["data-theme"] });
    root.style.scrollBehavior = "auto"; jump(HASH); if (START) scrollTo(0, START); requestAnimationFrame(() => { root.style.scrollBehavior = ""; });
  })();`;
  const text = value => JSON.stringify(value).replace(/</g, "\\u003c");
  /** Uma página do site: { page, lang, hash, scroll }, ou { image }. */
  function show(at, theme) {
    const site = Preview.withPictures(Site());
    let html;
    if (at.image) html = `<style>body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #0e0e0e; } img { max-width: 100%; max-height: 100vh; }</style><img src="${Core.escape(at.image)}" alt=""><script>addEventListener("keydown", event => { if (event.key === "Escape") parent.postMessage({ full: 1, leave: true }, "*"); });<\/script>`;
    else {
      const v = Core.view(site, at.page, at.lang), size = file => { const name = Object.keys(site.sizes ?? {}).find(k => urlOf(k) === file); return name ? { width: site.sizes[name][0], height: site.sizes[name][1] } : {}; };
      html = `<html lang="${v.lang}" data-look="${v.look}"${theme && v.toggle ? ` data-theme="${theme}"` : ""}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${Core.theme(site, new URL("fonts/", document.baseURI).href, urlOf)}${Preview.styles}</style></head><body>${Html.body({ ...v, size })}<script>Object.defineProperty(window, "localStorage", { value: { getItem: () => null, setItem() {} } });<\/script><script>${Preview.script}<\/script><script>${INSIDE.replace("HASH", () => text(at.hash ?? "")).replace("START", () => String(at.scroll ?? 0))}<\/script></body></html>`;
    }
    frame.srcdoc = `<!DOCTYPE html>${html}`;
    box.querySelector(".back").disabled = trail.length < 2; box.querySelector(".where").textContent = "";
  }
  function visit(at) { trail.push(at); show(at, box.theme); }
  function follow({ to, language, scroll }) {
    const now = trail.at(-1);
    now.scroll = scroll; // para voltar ao mesmo sítio
    const all = Core.allPages(Site());
    if (language) return visit({ ...now, lang: language, hash: "", scroll: 0 });
    const [file, hash = ""] = to.split("#"), from = now.lang === mainLang() ? "" : `${now.lang}/`, path = new URL(file, `http://x/${from}`).pathname.slice(1), found = !/^[a-z]+:/i.test(file) && all.find(p => p.file === path);
    if (found) return visit({ page: found.page.id, lang: found.lang, hash });
    if (/^(blob|data):|\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(to) || Object.keys(App.files).some(k => urlOf(k) === to)) return visit({ image: to });
    const real = /^(https?|mailto|tel):.{4,}/i.test(to) && !/^https?:\/*$/.test(to), where = box.querySelector(".where"); clearTimeout(where.timer);
    where.replaceChildren(...(real ? [L("No site a sério, abre ", "On the real site, it opens "), globalThis.SITE && /^http/.test(to) ? el("a", { href: to, target: "_blank", rel: "noopener" }, to.replace(/^https?:\/\//, "").slice(0, 60)) : el("b", {}, to.replace(/^(mailto|tel):|^https?:\/\//, "").slice(0, 60))] : [L("Este botão ainda não vai para lado nenhum. Escolhe o destino no editor.", "This button doesn't go anywhere yet. Choose where in the editor.")]));
    where.timer = setTimeout(() => { where.textContent = ""; }, 7000);
  }
  function back() { if (trail.length < 2) return; trail.pop(); show(trail.at(-1), box.theme); }
  function close() {
    if (!box) return;
    const old = box; box = null; old.remove(); behind(false); removeEventListener("keydown", key); document.removeEventListener("fullscreenchange", left);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    $("full-screen")?.focus();
  }
  const behind = off => { for (const part of document.body.children) if (part !== box) part.inert = off; }; // o editor não se mexe por trás
  const key = event => { if (event.key === "Escape") close(); }, left = () => { if (!document.fullscreenElement) close(); };
  function open() {
    settle(); trail = [];
    frame = el("iframe", { title: L("O teu site em ecrã inteiro", "Your site in full screen") });
    // não é um dialog: o Safari põe-no por baixo do que está em ecrã inteiro
    box = el("div", { className: "full", role: "dialog", "aria-modal": "true", "aria-label": L("Ecrã inteiro", "Full screen") }, frame, el("div", { className: "full-bar" }, el("p", { className: "where", role: "status" }), button("←", back, "back", { "aria-label": L("Página anterior", "Previous page"), title: L("Página anterior", "Previous page") }), button(L("Voltar ao editor", "Back to the editor"), close, "main")));
    box.theme = undefined; document.body.append(box); behind(true); addEventListener("keydown", key);
    box.requestFullscreen?.()?.then(() => document.addEventListener("fullscreenchange", left), () => {}); // onde não se pode, enche na mesma a janela toda
    visit({ page: pageNow().id, lang: App.lang }); frame.focus();
  }
  addEventListener("message", ({ source, data }) => {
    if (!box || source !== frame.contentWindow || data?.full !== 1) return;
    if (data.leave) return close();
    if ("theme" in data) { box.theme = data.theme; return; }
    if (typeof data.to === "string") follow(data);
  });
  return { open };
})();
