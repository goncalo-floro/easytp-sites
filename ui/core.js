"use strict";
// O que um site precisa para se desenhar: textos na língua certa, ligações, cores e o que vai no <head>.
// É o mesmo código na interface, no HTML e nos projetos em React, Vue e Astro, onde se chama src/lib.js.
globalThis.Core = (() => {
//<<<
/** Os estilos. bg é o fundo, ink o texto, accent a cor principal; dark são as cores do modo escuro. */
const LOOKS = {
  estudio: { bg: "#f3f6f8", ink: "#15212e", accent: "#0b6e63", dark: { bg: "#10181f", ink: "#e8eef2", accent: "#4fd0bd" }, heading: "figtree", body: "figtree", radius: 10, mode: "auto" },
  cartaz: { bg: "#ffffff", ink: "#111827", accent: "#2446ff", dark: { bg: "#0d1330", ink: "#f3f5ff", accent: "#8ea2ff" }, heading: "archivo", body: "archivo", radius: 0, mode: "auto" },
  jornal: { bg: "#ffffff", ink: "#1b1b1d", accent: "#9b1c31", dark: { bg: "#19191c", ink: "#efeff1", accent: "#ff8fa0" }, heading: "newsreader", body: "newsreader", radius: 0, mode: "auto" },
  arcada: { bg: "#eceaff", ink: "#211a4d", accent: "#5a2fd6", dark: { bg: "#1a1640", ink: "#f0edff", accent: "#ffd23f" }, heading: "pixelify", body: "figtree", radius: 4, mode: "dark" },
  jardim: { bg: "#e9f2dc", ink: "#1d3322", accent: "#a8325e", dark: { bg: "#16241a", ink: "#e6f2dd", accent: "#ff9dbd" }, heading: "bricolage", body: "figtree", radius: 22, mode: "auto" },
  festa: { bg: "#ffd84d", ink: "#2b1760", accent: "#2b1760", dark: { bg: "#2b1760", ink: "#fff1b8", accent: "#ffd84d" }, heading: "bricolage", body: "bricolage", radius: 14, mode: "light" }
};
const FONTS = {
  figtree: { name: "Figtree", family: "Figtree", weights: "300 900" }, archivo: { name: "Archivo", family: "Archivo", weights: "100 900", stretch: "62% 125%" }, newsreader: { name: "Newsreader", family: "Newsreader", weights: "200 800", serif: true },
  bricolage: { name: "Bricolage Grotesque", family: "Bricolage Grotesque", weights: "200 800" }, pixelify: { name: "Pixelify Sans", family: "Pixelify Sans", weights: "400 700" }, system: { name: "", family: "system-ui" }
};
/** As poucas palavras que o site diz por si. */
const WORDS = {
  pt: { name: "Português", skip: "Saltar para o conteúdo", theme: "Mudar entre claro e escuro", language: "Língua", visit: "{n} visita", visits: "{n} visitas" },
  en: { name: "English", skip: "Skip to content", theme: "Switch between light and dark", language: "Language", visit: "{n} visit", visits: "{n} visits" },
  es: { name: "Español", skip: "Saltar al contenido", theme: "Cambiar entre claro y oscuro", language: "Idioma", visit: "{n} visita", visits: "{n} visitas" },
  fr: { name: "Français", skip: "Aller au contenu", theme: "Passer du clair au sombre", language: "Langue", visit: "{n} visite", visits: "{n} visites" },
  de: { name: "Deutsch", skip: "Zum Inhalt springen", theme: "Zwischen hell und dunkel wechseln", language: "Sprache", visit: "{n} Besuch", visits: "{n} Besuche" },
  it: { name: "Italiano", skip: "Vai al contenuto", theme: "Passa da chiaro a scuro", language: "Lingua", visit: "{n} visita", visits: "{n} visite" },
  nl: { name: "Nederlands", skip: "Naar de inhoud", theme: "Wisselen tussen licht en donker", language: "Taal", visit: "{n} bezoek", visits: "{n} bezoeken" },
  pl: { name: "Polski", skip: "Przejdź do treści", theme: "Przełącz jasny i ciemny motyw", language: "Język", visit: "{n} wizyta", visits: "Wizyty: {n}" }
};
const escape = text => String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ---------- cores ----------
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, part) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * part).toString(16).padStart(2, "0")).join("");
const light = hex => { const [r, g, b] = rgb(hex).map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [light(a), light(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** A mesma cor, puxada para a do texto só até se ler bem em cima do fundo. */
const readable = (color, bg, ink, least = 4.5) => { let part = 0; while (part < 1 && contrast(mix(color, ink, part), bg) < least) part += 0.05; return mix(color, ink, Math.min(1, part)); };
const best = (bg, ...colors) => colors.reduce((a, b) => contrast(b, bg) > contrast(a, bg) ? b : a);

const styleOf = site => { const look = LOOKS[site.look] ?? LOOKS.estudio; return { ...look, ...site.style, dark: { ...look.dark, ...(site.style?.bg && { bg: mix(site.style.bg, "#0b0d12", 0.88) }), ...(site.style?.ink && { ink: mix(site.style.ink, "#ffffff", 0.9) }), ...(site.style?.accent && { accent: site.style.accent }) } }; };
/** As cores todas, a partir de três. Acerta-as para os textos se lerem sempre. */
function colors({ bg, ink, accent }) {
  const text = contrast(ink, bg) >= 7 ? ink : best(bg, "#000000", "#ffffff"), soften = part => light(bg) < 0.2 ? mix(bg, text, part * 0.8) : mix(bg, accent, part), tint = [0.1, 0.06, 0.03].map(soften).find(c => contrast(text, c) >= 4.5) ?? bg, both = color => readable(readable(color, tint, text), bg, text), strong = contrast(accent, bg) < 1.3 ? text : accent, onStrong = best(strong, bg, text, "#ffffff", "#000000");
  return { bg, ink: text, soft: both(mix(text, bg, 0.3)), line: mix(bg, text, 0.2), tint, link: both(accent), strong, "on-strong": onStrong, "strong-line": mix(strong, onStrong, 0.35) };
}
/** O CSS das cores e das letras. fonts é a pasta das letras. */
function theme(site, fonts = "fonts/") {
  const s = styleOf(site), vars = c => Object.entries(colors(c)).map(([k, v]) => `--${k}: ${v};`).join(" "), used = [...new Set([s.heading, s.body])].filter(f => FONTS[f] && f !== "system");
  const family = f => { const font = FONTS[f] ?? FONTS.system; return (f === "system" ? "" : `"${font.family}", `) + (font.serif ? "Georgia, serif" : "system-ui, sans-serif"); };
  const LATIN = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD", MORE = "U+0100-0130, U+0132-0151, U+0154-02BA, U+1E00-1E9F, U+1EF2-1EFF, U+20A0-20AB, U+20AD-20C0";
  const faces = used.flatMap(f => [["latin", LATIN], ["latin-ext", MORE]].map(([part, range]) => `@font-face { font-family: "${FONTS[f].family}"; font-weight: ${FONTS[f].weights};${FONTS[f].stretch ? ` font-stretch: ${FONTS[f].stretch};` : ""} font-display: swap; src: url("${fonts}${f}-${part}.woff2") format("woff2"); unicode-range: ${range}; }`));
  const day = `color-scheme: light; ${vars(s)}`, night = `color-scheme: dark; ${vars(s.dark)}`;
  return [...faces, `:root { --heading: ${family(s.heading)}; --body: ${family(s.body)}; --radius: ${s.radius}px; }`,
    s.mode === "dark" ? `:root { ${night} }` : `:root { ${day} }`, ...(s.mode === "auto" ? [`@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ${night} } }`, `:root[data-theme="dark"] { ${night} }`] : [])].join("\n") + "\n";
}
const fontFiles = site => { const s = styleOf(site); return [...new Set([s.heading, s.body])].filter(f => FONTS[f] && f !== "system").flatMap(f => [`${f}-latin.woff2`, `${f}-latin-ext.woff2`]); };

// ---------- textos ----------
const safe = url => /^(https?:|mailto:|tel:|#|\.{0,2}\/|[\w-]+[/.][^:]*$)/i.test(url) ? url : "#";
/** Texto simples com **negrito**, [ligações](endereço) e listas começadas por "- ". Devolve HTML já seguro. */
function richText(text, href) {
  const inline = s => escape(s).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => `<a href="${escape(href(url.replace(/&amp;/g, "&").replace(/&quot;/g, '"')))}">${label}</a>`).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  return String(text).replace(/\r/g, "").trim().split(/\n\s*\n/).filter(Boolean).map(part => {
    const lines = part.split("\n");
    return lines.every(l => /^\s*- /.test(l)) ? `<ul>${lines.map(l => `<li>${inline(l.replace(/^\s*- /, ""))}</li>`).join("")}</ul>` : `<p>${lines.map(inline).join("<br>")}</p>`;
  }).join("");
}

// ---------- uma página numa língua ----------
const fileOf = (site, page, lang) => `${lang === site.languages[0] ? "" : `${lang}/`}${page === site.pages[0] ? "index" : page.id}.html`;
/** Todas as páginas: [{ page, lang, file }]. A primeira língua fica na raiz e as outras cada uma na sua pasta. */
const allPages = site => site.languages.flatMap(lang => site.pages.map(page => ({ page, lang, file: fileOf(site, page, lang) })));
/** O que cada bloco usa para se desenhar. */
function view(site, page, lang) {
  if (typeof page === "string") page = site.pages.find(p => p.id === page) ?? site.pages[0];
  const main = site.languages[0], root = lang === main ? "" : "../", words = WORDS[lang] ?? WORDS.en;
  const t = value => value === undefined || value === null ? "" : typeof value === "object" ? value[lang] || value[main] || "" : String(value);
  const to = file => root + file;
  const href = url => {
    url = String(url ?? "").trim();
    const inside = /^page:([\w-]+)(#[\w-]+)?$/.exec(url), target = inside && site.pages.find(p => p.id === inside[1]);
    if (inside) return target ? to(fileOf(site, target, lang)) + (inside[2] ?? "") : "#";
    if (/^[^\s@/:]+@[^\s@/]+\.[^\s@/]+$/.test(url)) return `mailto:${url}`;
    if (/^(www\.|[\w-]+(\.[\w-]+)*\.(com|org|net|io|dev|app|pt|eu|br|es|fr|de|it|nl|pl|uk|me|gg|tv|co)(\/|$))/i.test(url)) return `https://${url}`;
    return /^(images|videos|files)\//.test(url) ? to(url) : safe(url);
  };
  const rich = text => richText(t(text), href), src = file => /^(https?:|data:|blob:)/.test(file) ? file : to(file);
  const size = file => { const [width, height] = site.sizes?.[file] ?? []; return width ? { width, height } : {}; };
  const link = b => ({ text: t(b.text) || String(b.url ?? "").replace(/^(https?:\/\/|mailto:)/, ""), href: href(b.url) });
  const links = list => (list ?? []).filter(b => b.url || t(b.text)).map(link);
  const menu = (site.pages.length > 1 ? site.pages.map(p => ({ text: t(p.title), href: to(fileOf(site, p, lang)), current: p === page })) : page.blocks.filter(b => b.menu && b.id).map(b => ({ text: t(b.menu) || t(b.title), href: `#${b.id}`, current: false }))).filter(m => m.text);
  const languages = site.languages.length > 1 ? site.languages.map(code => ({ code, name: WORDS[code]?.name ?? code, href: to(fileOf(site, page, code)), current: code === lang })) : [];
  return { site, page, lang, root, words, t, href, rich, src, size, link, links, menu, languages, home: to(fileOf(site, site.pages[0], lang)), look: LOOKS[site.look] ? site.look : "estudio", toggle: styleOf(site).mode === "auto" };
}
/** A classe de um bloco. */
const blockClass = (b, i) => ["block", b.type, `tone-${b.tone ?? "plain"}`, ...(b.layout ? [`${b.type}-${b.layout}`] : []), ...(i === 0 ? ["first"] : [])].join(" ");
/** De onde vem um vídeo: { frame } para o YouTube e o Vimeo, ou { file }. */
function videoOf(url) {
  const y = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/.exec(url ?? ""), v = /vimeo\.com\/(?:video\/)?(\d+)/.exec(url ?? "");
  return y ? { frame: `https://www.youtube-nocookie.com/embed/${y[1]}` } : v ? { frame: `https://player.vimeo.com/video/${v[1]}` } : url ? { file: url } : {};
}

// ---------- <head> ----------
function icon(site) {
  const c = colors(styleOf(site)), letter = (/^[\p{L}\p{N}]/u.exec(String(typeof site.name === "object" ? site.name[site.languages[0]] : site.name).trim())?.[0] ?? "•").toUpperCase();
  return "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${Math.min(20, styleOf(site).radius * 1.2)}" fill="${c.strong}"/><text x="32" y="46" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="40" fill="${c["on-strong"]}">${letter}</text></svg>`);
}
/** Corre antes de se ver a página: usa o tema escolhido, e abre na língua de quem visita se a página estiver na principal. */
function boot(v) {
  const theme = v.toggle ? `const t = localStorage.getItem("theme"); if (t) document.documentElement.dataset.theme = t;` : "";
  const others = v.lang === v.site.languages[0] ? Object.fromEntries(v.languages.filter(l => !l.current).map(l => [l.code, l.href])) : {};
  const language = Object.keys(others).length ? `const pages = ${JSON.stringify(others)}, main = ${JSON.stringify(v.lang)}, saved = localStorage.getItem("site-language"), want = [saved, ...(navigator.languages ?? [])].filter(Boolean).map(l => l.toLowerCase().split("-")[0]).find(l => l === main || Object.hasOwn(pages, l)); if (want && want !== main) location.replace(pages[want] + location.hash);` : "";
  return theme || language ? `try { ${[theme, language].filter(Boolean).join(" ")} } catch { /* sem memória, fica como está */ }` : "";
}
function head(v) {
  const { site, page, lang, t } = v, first = page === site.pages[0], name = t(site.name), title = first ? name : `${t(page.title)} | ${name}`, description = t(page.description) || t(site.description), address = String(site.address ?? "").replace(/\/+$/, ""), script = boot(v), c = colors(styleOf(site).mode === "dark" ? styleOf(site).dark : styleOf(site));
  const at = file => `${address}/${file.replace(/(^|\/)index\.html$/, "$1")}`;
  return [`<meta charset="utf-8">`, `<meta name="viewport" content="width=device-width, initial-scale=1">`, `<title>${escape(title)}</title>`, description && `<meta name="description" content="${escape(description)}">`,
    `<meta property="og:title" content="${escape(title)}">`, description && `<meta property="og:description" content="${escape(description)}">`, `<meta property="og:type" content="website">`, address && site.cover && `<meta property="og:image" content="${escape(`${address}/${site.cover}`)}">`,
    address && `<link rel="canonical" href="${escape(at(fileOf(site, page, lang)))}">`, ...(address && site.languages.length > 1 ? site.languages.map(l => `<link rel="alternate" hreflang="${l}" href="${escape(at(fileOf(site, page, l)))}">`) : []),
    `<meta name="theme-color" content="${c.bg}">`, `<link rel="icon" href="${icon(site)}">`, script && `<script>${script}</script>`].filter(Boolean);
}
//>>>
  return { LOOKS, FONTS, WORDS, escape, contrast, colors, styleOf, theme, fontFiles, richText, fileOf, allPages, view, blockClass, videoOf, icon, boot, head };
})();
