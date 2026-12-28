"use strict";
// Desenha as páginas em HTML. Os projetos em React, Vue e Astro têm os mesmos blocos, um por ficheiro, e dão a mesma página.
globalThis.Html = (() => {
  const { escape: e, view, head, blockClass, videoOf } = Core;
  const attributes = values => Object.entries(values).filter(([, v]) => v !== undefined && v !== null && v !== false && v !== "").map(([k, v]) => v === true ? ` ${k}` : ` ${k}="${e(v)}"`).join("");
  const picture = (v, file, alt, className = "picture", eager = false) => file ? `<img${attributes({ class: className, src: v.src(file) })} alt="${e(v.t(alt))}"${attributes({ ...v.size(file), loading: eager ? undefined : "lazy" })}>` : "";
  const text = (v, value) => v.t(value) ? `<div class="prose">${v.rich(value)}</div>` : "";
  const heading = (v, b, i) => { const tag = i === 0 ? "h1" : "h2"; return v.t(b.title) ? `<${tag}>${e(v.t(b.title))}</${tag}>` : ""; };
  const buttons = (v, list) => { const all = v.links(list); return all.length ? `<p class="buttons">${all.map(l => `<a class="button" href="${e(l.href)}">${e(l.text)}</a>`).join("")}</p>` : ""; };
  const icon = name => Core.drawIcon(name) && `<div class="icon" aria-hidden="true">${Core.drawIcon(name)}</div>`, art = b => !b.image && Core.drawArt(b.art) ? `<div class="picture art" aria-hidden="true">${Core.drawArt(b.art)}</div>` : "";
  const list = value => value ?? [];

  const BLOCKS = {
    hero: (v, b, i) => `<div class="words">${heading(v, b, i)}${text(v, b.text)}${buttons(v, b.buttons)}</div>${picture(v, b.image, b.alt, "picture", i === 0)}${art(b)}`,
    text: (v, b, i) => `${heading(v, b, i)}${text(v, b.text)}`,
    split: (v, b, i) => `<div class="words">${heading(v, b, i)}${text(v, b.text)}${buttons(v, b.buttons)}</div>${picture(v, b.image, b.alt)}${art(b)}`,
    cards: (v, b, i) => `${heading(v, b, i)}${text(v, b.text)}<ul class="cards-list">${list(b.items).map(c => { const [link] = c.url ? v.links([{ text: c.link, url: c.url }]) : [], tags = v.t(c.tags).split(",").map(s => s.trim()).filter(Boolean); return `<li class="card">${picture(v, c.image, c.alt)}${c.image ? "" : icon(c.icon)}<h3>${e(v.t(c.title))}</h3>${text(v, c.text)}${tags.length ? `<p class="tags">${tags.map(tag => `<span>${e(tag)}</span>`).join("")}</p>` : ""}${link ? `<p class="more"><a href="${e(link.href)}">${e(link.text)}</a></p>` : ""}</li>`; }).join("")}</ul>`,
    gallery: (v, b, i) => `${heading(v, b, i)}<ul class="gallery-list">${list(b.items).filter(p => p.image).map(p => `<li><figure><a href="${e(v.src(p.image))}">${picture(v, p.image, p.alt)}</a>${v.t(p.caption) ? `<figcaption>${e(v.t(p.caption))}</figcaption>` : ""}</figure></li>`).join("")}</ul>`,
    video: (v, b, i) => { const { frame, file } = videoOf(b.url); return `${heading(v, b, i)}${frame ? `<iframe class="player" src="${e(frame)}" title="${e(v.t(b.title) || "Video")}" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>` : file ? `<video class="player" src="${e(v.src(file))}" controls preload="metadata"></video>` : ""}${text(v, b.text)}`; },
    timeline: (v, b, i) => `${heading(v, b, i)}<ol class="timeline-list">${list(b.items).map(x => `<li><p class="when">${e(v.t(x.when))}</p><div><h3>${e(v.t(x.title))}</h3>${text(v, x.text)}</div></li>`).join("")}</ol>`,
    numbers: (v, b, i) => `${heading(v, b, i)}<dl class="numbers-list">${list(b.items).map(x => `<div><dt>${e(v.t(x.label))}</dt><dd>${e(v.t(x.value))}</dd></div>`).join("")}</dl>`,
    quote: (v, b) => `<blockquote>${text(v, b.text)}</blockquote>${v.t(b.author) ? `<p class="by">${e(v.t(b.author))}</p>` : ""}`,
    faq: (v, b, i) => `${heading(v, b, i)}<div class="faq-list">${list(b.items).map(x => `<details><summary>${e(v.t(x.question))}</summary>${text(v, x.answer)}</details>`).join("")}</div>`,
    contact: (v, b, i) => { const links = v.links(b.links); return `${heading(v, b, i)}${text(v, b.text)}${b.email ? `<p class="email"><a href="${e(v.href(b.email))}">${e(b.email)}</a></p>` : ""}${links.length ? `<ul class="links">${links.map(l => `<li><a href="${e(l.href)}">${e(l.text)}</a></li>`).join("")}</ul>` : ""}`; }
  };
  const shapes = (v, b) => { const all = Core.drawShapes(v, b); return all.length ? `<div class="shapes" aria-hidden="true">${all.map(s => `<span class="${s.class}" style="${e(Core.styleText(s.style))}"${s.grab === undefined ? "" : ' data-grab=""'}>${s.html}</span>`).join("")}</div>` : ""; };
  const block = (v, b, i) => `<section${attributes({ class: blockClass(b, i), id: b.id, "data-motion": Core.motionOf(v.site, b) })}>${shapes(v, b)}<div class="in">${BLOCKS[b.type]?.(v, b, i) ?? ""}</div></section>`;
  const top = v => `<header class="top"><a class="brand" href="${e(v.home)}">${v.logo ? `<img src="${e(v.logo)}" alt="${e(v.t(v.site.name))}">` : e(v.t(v.site.name))}</a>${v.menu.length ? `<nav class="menu">${v.menu.map(m => `<a${attributes({ href: m.href, "aria-current": m.current ? "page" : undefined })}>${e(m.text)}</a>`).join("")}</nav>` : ""}${v.languages.length || v.toggle ? `<div class="tools">${v.languages.length ? `<nav class="languages" aria-label="${e(v.words.language)}">${v.languages.map(l => `<a${attributes({ href: l.href, lang: l.code, title: l.name, "data-language": l.code, "aria-current": l.current ? "true" : undefined })}>${l.code.toUpperCase()}</a>`).join("")}</nav>` : ""}${v.toggle ? `<button type="button" class="theme" data-theme-button aria-label="${e(v.words.theme)}"></button>` : ""}</div>` : ""}</header>`;
  const end = v => `<footer class="end">${text(v, v.site.footer)}${v.site.counter ? `<p class="visits"${attributes({ "data-visits": v.site.counter, "data-one": v.words.visit, "data-many": v.words.visits })} hidden></p>` : ""}</footer>`;
  const body = v => `<a class="skip" href="#content">${e(v.words.skip)}</a>${top(v)}<main id="content">${v.page.blocks.map((b, i) => block(v, b, i)).join("\n")}</main>${end(v)}`;
  const page = (site, which, lang) => { const v = view(site, which, lang); return `<!DOCTYPE html>\n<html lang="${v.lang}" data-look="${v.look}">\n<head>\n  ${[...head(v), `<link rel="stylesheet" href="${v.root}styles.css">`].join("\n  ")}\n</head>\n<body>\n${body(v)}\n<script src="${v.root}site.js"></script>\n</body>\n</html>\n`; };
  return { page, body, block, BLOCKS };
})();
