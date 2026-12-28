"use strict";
// O painel da esquerda: páginas e blocos, estilo, e o que é do site todo.
const NAMES = () => ({
  hero: [L("Abertura", "Opening"), L("Título grande, uma frase e botões", "Big title, a sentence and buttons")], text: [L("Texto", "Text"), L("Um título e parágrafos", "A title and paragraphs")], split: [L("Texto e imagem", "Text and image"), L("Lado a lado", "Side by side")],
  cards: [L("Cartões", "Cards"), L("Trabalhos, funções ou pessoas", "Work, features or people")], gallery: [L("Galeria", "Gallery"), L("Várias imagens", "Several images")], video: [L("Vídeo", "Video"), L("Do YouTube ou do Vimeo", "From YouTube or Vimeo")],
  timeline: [L("Datas", "Dates"), L("Percurso ou programa", "Experience or programme")], numbers: [L("Números e factos", "Numbers and facts"), L("Também dia, hora e sítio", "Also date, time and place")], quote: [L("Citação", "Quote"), L("Uma frase em destaque", "A highlighted sentence")],
  faq: [L("Perguntas", "Questions"), L("Abrem-se com um clique", "They open with a click")], contact: [L("Contacto", "Contact"), L("Email e redes", "Email and social links")]
});
const LABELS = () => ({ title: L("Título", "Title"), text: L("Texto", "Text"), author: L("Quem o disse", "Who said it"), url: L("Vai para", "Goes to"), link: L("Texto da ligação", "Link text"), tags: L("Etiquetas, separadas por vírgulas", "Tags, separated by commas"), caption: L("Legenda", "Caption"), when: L("Quando", "When"), value: L("Em grande", "In large"), label: L("Por baixo", "Below"), question: L("Pergunta", "Question"), answer: L("Resposta", "Answer"), email: L("Email", "Email"), buttons: L("Botões", "Buttons"), links: L("Ligações", "Links"), items: L("O que tem", "Items") });
const LAYOUTS = () => ({ side: L("Ao lado", "Beside"), center: L("Ao centro", "Centered"), cover: L("Por trás", "Behind"), right: L("À direita", "Right"), left: L("À esquerda", "Left") });
const LOOKS = () => ({ estudio: L("Estúdio", "Studio"), cartaz: L("Cartaz", "Poster"), jornal: L("Jornal", "Newspaper"), arcada: L("Arcada", "Arcade"), jardim: L("Jardim", "Garden"), festa: L("Festa", "Party") });

function setLanguage(code) { App.lang = code; refresh(); }
function openPage(i) { App.page = i; App.block = App.shape = null; App.tab = "content"; refresh(); }
function openBlock(i, scroll = false) { App.block = i; App.shape = null; App.tab = "content"; refresh(); $("panel").scrollTop = 0; if (scroll) Preview.draw(true); }
const blockName = b => read(b.title).split("\n")[0].slice(0, 40) || read(b.text).replace(/[*[\]]|\([^)]*\)/g, "").split("\n")[0].slice(0, 40);
const move = (list, from, to) => { if (to >= 0 && to < list.length) list.splice(to, 0, ...list.splice(from, 1)); };
/** Pede confirmação no próprio botão. */
const danger = (text, act, props) => button(text, event => { const b = event.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = L("Apagar mesmo?", "Really delete?"); setTimeout(() => { delete b.dataset.sure; b.textContent = text; }, 3000); return; } act(); }, "danger", props);

/** Dá um nome a um bloco, para os botões poderem ir para lá. */
const anchorOf = (page, b) => b.id ??= Model.slug(blockName(b) || b.type, page.blocks.map(x => x.id).filter(Boolean)).replace(/^(?=\d)/, "b");
/** Todos os botões e ligações do site, e os que ainda não vão para lado nenhum. */
const allButtons = () => Site().pages.flatMap(p => p.blocks.flatMap(b => [...(b.buttons ?? []), ...(b.links ?? []), ...(b.items ?? []).filter(i => i.url)]));
const goesNowhere = url => { const [, page, place] = /^page:([\w-]+)(?:#([\w-]+))?$/.exec(url ?? "") ?? []; if (page) { const p = Site().pages.find(x => x.id === page); return !p || Boolean(place) && !p.blocks.some(b => b.id === place); } return !/[^\s:/]/.test(String(url ?? "").replace(/^(https?|mailto|tel):/, "")); };
const lostButtons = () => allButtons().filter(x => goesNowhere(x.url));
/** O destino de um botão: outra página, um bloco, ou um endereço. */
function linkField(target) {
  const pages = Site().pages, places = pages.flatMap(p => [[`page:${p.id}`, read(p.title)], ...p.blocks.map((b, i) => [b.id ? `page:${p.id}#${b.id}` : `new:${p.id}:${i}`, `${read(p.title)} › ${blockName(b) || NAMES()[b.type][0]}`])]), url = target.url ?? "", inside = places.some(([v]) => v === url);
  const field = el("div", { className: "stack" });
  const draw = own => field.replaceChildren(Field.select(LABELS().url, own ? "" : url, [["", L("Um endereço ou email", "An address or email")], ...places], v => { const [, page, i] = /^new:([\w-]+):(\d+)$/.exec(v) ?? []; if (page) { const p = pages.find(x => x.id === page); v = `page:${page}#${anchorOf(p, p.blocks[i])}`; } target.url = v; touch(); refreshPanel(); }), own && Field.text(L("Endereço", "Address"), target, "url", { placeholder: "https://" }));
  draw(!inside);
  return field;
}
function pictureField(target, { label = L("Imagem", "Image"), alt = true } = {}) {
  const name = target.image, pick = async () => { const [file] = await askPictures(); if (file) { target.image = file; touch(); refreshPanel(); } };
  return el("div", { className: "picture-field" }, el("span", { className: "label" }, label), name && el("img", { src: urlOf(name), alt: "", onerror: e => { if (/^https:/.test(name)) e.target.replaceWith(el("p", { className: "hint" }, L("Daqui não se vê, mas no site aparece se o endereço estiver certo.", "It can't be seen from here, but it will show on the site if the address is right."))); } }), el("div", { className: "bar" }, button(name ? L("Trocar imagem", "Replace image") : L("Escolher imagem ou GIF", "Choose an image or GIF"), pick), button(L("Por endereço", "By address"), e => { const field = Field.text(L("Endereço da imagem", "Image address"), { get v() { return /^https:/.test(name ?? "") ? name : ""; }, set v(x) { if (/^https:\/\/\S+\.\S+$/.test(x)) { target.image = x; } } }, "v", { type: "url", placeholder: "https://", hint: L("Se o tirarem de lá, desaparece do teu site. O mais seguro é escolher um ficheiro.", "If it gets removed there, it disappears from your site. Choosing a file is safer.") }); field.querySelector("input").addEventListener("change", refreshPanel); e.currentTarget.closest(".picture-field").append(field); e.currentTarget.remove(); field.querySelector("input").focus(); }, "plain"), name && button(L("Tirar", "Remove"), () => { target.image = undefined; delete target.image; delete target.alt; touch(); refreshPanel(); }, "plain")),
    alt && name && Field.words(L("O que se vê nela, para quem não a vê", "What it shows, for people who can't see it"), target, "alt"));
}
const ICON_NAMES = () => ({ coffee: L("Café", "Coffee"), bread: L("Pão", "Bread"), food: L("Comida", "Food"), cake: L("Bolo", "Cake"), drink: L("Bebida", "Drink"), leaf: L("Folha", "Leaf"), sun: L("Sol", "Sun"), umbrella: L("Guarda-sol", "Umbrella"), clock: L("Relógio", "Clock"), calendar: L("Calendário", "Calendar"), place: L("Sítio", "Place"), home: L("Casa", "Home"), shop: L("Loja", "Shop"), bag: L("Saco de compras", "Shopping bag"), truck: L("Entregas", "Delivery"), money: L("Dinheiro", "Money"), gift: L("Presente", "Gift"), heart: L("Coração", "Heart"), star: L("Estrela", "Star"), spark: L("Brilho", "Sparkle"), check: L("Certo", "Check"), shield: L("Escudo", "Shield"), bolt: L("Raio", "Lightning"), people: L("Pessoas", "People"), chat: L("Conversa", "Chat"), mail: L("Carta", "Letter"), phone: L("Telemóvel", "Phone"), globe: L("Mundo", "Globe"), code: L("Código", "Code"), chart: L("Gráfico", "Chart"), tools: L("Ferramentas", "Tools"), design: L("Paleta", "Palette"), camera: L("Câmara", "Camera"), music: L("Música", "Music"), game: L("Jogo", "Game"), book: L("Livro", "Book"), school: L("Escola", "School"), health: L("Saúde", "Health"), sport: L("Desporto", "Sport"), car: L("Carro", "Car"), paw: L("Pata", "Paw"), wifi: "Wi-Fi" });
const ART_NAMES = () => ({ cafe: L("Café", "Coffee"), food: L("Comida", "Food"), shop: L("Loja", "Shop"), tech: L("Computador", "Computer"), music: L("Música", "Music"), party: L("Festa", "Party"), nature: L("Planta", "Plant"), home: L("Casa", "Home"), travel: L("Montanhas", "Mountains"), photo: L("Câmara", "Camera"), book: L("Livro", "Book"), sport: L("Desporto", "Sport"), tools: L("Ferramentas", "Tools"), shapes: L("Formas", "Shapes"), game: L("Jogo", "Game") });
/** Um dos desenhos que já vêm, nas cores do site. Uma imagem da pessoa ganha sempre. */
function drawingField(target, key) {
  const icon = key === "icon", draw = icon ? Core.drawIcon : Core.drawArt, names = icon ? ICON_NAMES() : ART_NAMES(), colors = Core.colors(Core.styleOf(Site())), pick = name => { target[key] = name; touch(); refreshPanel(); };
  const grid = el("div", { className: `drawings ${key}s` }, button("–", () => pick(""), "", { "aria-label": L("Nenhum", "None"), title: L("Nenhum", "None"), "aria-pressed": String(!target[key]) }), Object.entries(names).map(([name, text]) => { const b = button("", () => pick(name), "", { "aria-label": text, title: text, "aria-pressed": String(target[key] === name) }); b.innerHTML = draw(name); return b; }));
  for (const name of ["link", "spark", "paper"]) grid.style.setProperty(`--${name}`, colors[name]);
  return el("details", { className: "drawing", open: drawingField.open === target, ontoggle: e => { if (e.target.open) drawingField.open = target; else if (drawingField.open === target) drawingField.open = null; } }, el("summary", {}, icon ? L("Ícone", "Icon") : L("Ou um desenho pronto", "Or a ready-made drawing"), target[key] && names[target[key]] ? `: ${names[target[key]]}` : ""), grid);
}
function listField(label, target, key, kind) {
  const list = target[key] ??= [], pictures = key === "items" && "image" in kind.fields && Object.keys(kind.fields).length === 2;
  const title = item => Object.entries(kind.fields).filter(([, k]) => k === "line" || k === "rich").map(([k]) => read(item[k])).find(Boolean)?.slice(0, 36);
  return el("fieldset", { className: "items" }, el("legend", {}, label), list.map((item, i) => el("details", { open: listField.open === item }, el("summary", { onclick: () => { listField.open = listField.open === item ? null : item; } }, el("b", {}, title(item) || `${i + 1}`)),
    fieldsOf(item, kind.fields), el("div", { className: "bar" }, button("↑", () => { move(list, i, i - 1); touch(); refreshPanel(); }, "small", { disabled: i === 0, "aria-label": L("Mover para cima", "Move up") }), button("↓", () => { move(list, i, i + 1); touch(); refreshPanel(); }, "small", { disabled: i === list.length - 1, "aria-label": L("Mover para baixo", "Move down") }), el("span", { className: "space" }), danger(L("Apagar", "Delete"), () => { list.splice(i, 1); touch(); refreshPanel(); })))),
    button(pictures ? L("Juntar imagens", "Add images") : L("Juntar", "Add"), async () => {
      if (pictures) for (const image of await askPictures(true)) list.push({ image });
      else { const fresh = key === "buttons" || key === "links" ? { text: "", url: "" } : Model.makeItem(kind); list.push(fresh); listField.open = fresh; }
      touch(); refreshPanel();
    }));
}
function fieldsOf(target, shape) {
  const names = LABELS();
  return Object.entries(shape).map(([key, kind]) => {
    if (kind === "line" || kind === "rich") return Field.words(names[key], target, key, { long: kind === "rich", tall: shape === Model.BLOCKS.hero && key === "title", after: drawTitles });
    if (kind === "image") return pictureField(target);
    if (kind === "icon" || kind === "art") return target.image || (kind === "art" && target.layout === "cover") ? null : drawingField(target, key);
    if (kind === "url") return linkField(target);
    if (kind === "email") return Field.text(names.email, target, key, { type: "email", placeholder: "ola@exemplo.pt" });
    if (kind === "video") return el("div", { className: "stack" }, Field.text(L("Endereço do vídeo", "Video address"), target, key, { placeholder: "https://www.youtube.com/watch?v=..." }), button(L("Ou escolher um vídeo teu", "Or choose your own video"), async () => { const [file] = await askVideo(); if (file) { target[key] = file; touch(); refreshPanel(); } }));
    if (Array.isArray(kind)) return Field.chips(L("Imagem", "Image"), target[key] ?? kind[0], kind.map(v => [v, LAYOUTS()[v]]), v => { target[key] = v; touch(); refreshPanel(); });
    return listField(names[key], target, key, kind);
  });
}
const drawTitles = () => { const title = $("panel").querySelector("[data-title]"); if (title && App.block !== null) title.textContent = blockName(pageNow().blocks[App.block]) || NAMES()[pageNow().blocks[App.block].type][0]; };

/** Acerta os botões que iam para uma página que mudou de nome ou desapareceu. */
const relink = (id, to, keep = true) => JSON.stringify(Site().pages, (_, v) => { if (v && typeof v === "object" && typeof v.url === "string" && (v.url === `page:${id}` || v.url.startsWith(`page:${id}#`))) v.url = to + (keep ? v.url.slice(5 + id.length) : ""); return v; });

// ---------- conteúdo ----------
function addBlock() {
  const names = NAMES(), dialog = el("dialog", { className: "wide" }, el("form", { method: "dialog" }, el("h2", {}, L("Juntar um bloco", "Add a block")), el("div", { className: "palette" }, Object.keys(Model.BLOCKS).map(type => button([el("b", {}, names[type][0]), el("small", {}, names[type][1])], () => {
    const at = App.block === null ? pageNow().blocks.length : App.block + 1, fresh = Model.make(type);
    fresh.title = "title" in Model.BLOCKS[type] ? { [mainLang()]: names[type][0] } : undefined; if (fresh.title === undefined) delete fresh.title;
    if (type === "quote") fresh.text = { [mainLang()]: L("Escreve aqui.", "Write here.") };
    settle(); pageNow().blocks.splice(at, 0, fresh); dialog.close(); touch(); openBlock(at, true);
  }))), el("div", { className: "bar" }, el("button", { value: "" }, L("Cancelar", "Cancel")))));
  dialog.addEventListener("close", () => dialog.remove());
  document.body.append(dialog); dialog.showModal();
}
function contentPanel() {
  const site = Site(), page = pageNow(), names = NAMES();
  if (App.block !== null && page.blocks[App.block]) {
    const b = page.blocks[App.block], shift = by => { move(page.blocks, App.block, App.block + by); App.block += by; touch(); refresh(); Preview.draw(true); };
    const used = b.id && allButtons().filter(x => x.url === `page:${page.id}#${b.id}`);
    return [button(`‹ ${read(page.title)}`, () => { App.block = App.shape = null; refresh(); }, "plain back"), el("h2", { "data-title": "" }, blockName(b) || names[b.type][0]), el("p", { className: "hint" }, names[b.type][0]), fieldsOf(b, Model.BLOCKS[b.type]),
      Field.chips(L("Fundo", "Background"), b.tone ?? "plain", [["plain", L("Normal", "Normal")], ["tint", L("Suave", "Soft")], ["strong", L("Forte", "Strong")]], v => { b.tone = v; touch(); refreshPanel(); }),
      Motion.fields(b),
      site.pages.length === 1 && Field.check(L("Aparece no menu", "Show in the menu"), b.menu, on => { if (on) { anchorOf(page, b); b.menu = b.title ?? names[b.type][0]; } else { delete b.menu; if (!used?.length) delete b.id; } touch(); refreshPanel(); }),
      site.pages.length === 1 && b.menu && Field.words(L("Nome no menu", "Name in the menu"), b, "menu"),
      el("div", { className: "bar" }, button("↑", () => shift(-1), "small", { disabled: App.block === 0, "aria-label": L("Mover para cima", "Move up") }), button("↓", () => shift(1), "small", { disabled: App.block === page.blocks.length - 1, "aria-label": L("Mover para baixo", "Move down") }),
        button(L("Duplicar", "Duplicate"), () => { const copy = structuredClone(b); delete copy.id; delete copy.menu; page.blocks.splice(App.block + 1, 0, copy); touch(); openBlock(App.block + 1, true); }), el("span", { className: "space" }), danger(L("Apagar", "Delete"), () => { if (used?.length) { for (const x of used) x.url = ""; notice(L("Havia botões que vinham para este bloco. Escolhe-lhes outro destino.", "Some buttons came to this block. Choose somewhere else for them."), 9000); } page.blocks.splice(App.block, 1); App.block = null; touch(); refresh(); }))];
  }
  let from = null;
  const row = (b, i) => {
    const node = el("div", { className: "row", draggable: true }, el("span", { className: "grip", "aria-hidden": "true" }, "⠿"), button([el("b", {}, blockName(b) || names[b.type][0]), el("small", {}, names[b.type][0])], () => openBlock(i, true)));
    const above = e => { const r = node.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; }; // na metade de cima, fica antes
    node.addEventListener("dragstart", e => { from = i; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", ""); node.classList.add("dragged"); });
    node.addEventListener("dragend", () => { from = null; refreshPanel(); });
    node.addEventListener("dragover", e => { if (from === null) return; e.preventDefault(); for (const n of node.parentElement.children) n.classList.remove("before", "after"); node.classList.add(above(e) ? "before" : "after"); });
    node.addEventListener("drop", e => { if (from === null) return; e.preventDefault(); let to = above(e) ? i : i + 1; if (to > from) to--; settle(); move(page.blocks, from, to); from = null; touch(); settle(); refreshPanel(); });
    return node;
  };
  return [el("section", { className: "pages" }, el("h2", {}, L("Páginas", "Pages")), el("div", { className: "bar" }, site.pages.map((p, i) => button(read(p.title), () => openPage(i), "", { "aria-pressed": String(i === App.page) })), button("+", () => {
      const id = Model.slug(lang === "pt" ? "pagina" : "page", [...site.pages.map(p => p.id), ...Model.LANGUAGES, "index"]);
      site.pages.push({ id, title: { [mainLang()]: L("Página nova", "New page") }, blocks: [{ ...Model.make("text"), title: { [mainLang()]: L("Página nova", "New page") }, text: { [mainLang()]: L("Escreve aqui.", "Write here.") } }] });
      touch(); openPage(site.pages.length - 1);
    }, "small", { "aria-label": L("Página nova", "New page"), title: L("Página nova", "New page") }))),
    el("section", { className: "blocks" }, el("h2", {}, L("Blocos", "Blocks")), el("div", { className: "rows" }, page.blocks.map(row)), button(L("Juntar um bloco", "Add a block"), addBlock, "main", { id: "add-block" })),
    el("section", { className: "stack" }, el("h2", {}, L("Esta página", "This page")), Field.words(L("Nome no menu", "Name in the menu"), page, "title", { after: () => { const b = $("panel").querySelector(".pages [aria-pressed=true]"); if (b) b.textContent = read(page.title); } }), App.page > 0 && Field.text(L("Nome do ficheiro", "File name"), { get id() { return page.id; }, set id(v) { const next = Model.slug(v, [...site.pages.filter(p => p !== page).map(p => p.id), ...Model.LANGUAGES, "index"]); relink(page.id, `page:${next}`); page.id = next; } }, "id"),
      Field.words(L("Descrição para o Google", "Description for Google"), page, "description", { long: true }),
      el("div", { className: "bar" }, button("←", () => { move(site.pages, App.page, App.page - 1); App.page--; touch(); refresh(); }, "small", { disabled: App.page === 0, "aria-label": L("Pôr antes", "Move earlier") }), button("→", () => { move(site.pages, App.page, App.page + 1); App.page++; touch(); refresh(); }, "small", { disabled: App.page === site.pages.length - 1, "aria-label": L("Pôr depois", "Move later") }), el("span", { className: "space" }),
        danger(L("Apagar página", "Delete page"), () => { const id = page.id; site.pages.splice(App.page, 1); relink(id, `page:${site.pages[0].id}`, false); touch(); openPage(0); }, { disabled: site.pages.length < 2 })))];
}
// ---------- estilo ----------
function stylePanel() {
  const site = Site(), style = Core.styleOf(site), own = site.style ??= {}, set = (key, value) => { if (value === undefined) delete own[key]; else own[key] = value; touch(); refreshPanel(); };
  const fonts = Themes.fontOptions(site), changed = Object.keys(own).length > 0;
  return [el("section", {}, el("h2", {}, L("Estilo", "Style")), el("div", { className: "looks" }, Object.entries(LOOKS()).map(([id, name]) => { const l = Core.LOOKS[id], c = l.mode === "dark" ? l.dark : l, sample = el("i", {}, "Aa"); sample.style.cssText = `background:${c.bg};color:${c.ink};border-bottom:.7rem solid ${c.accent};font-family:"${Core.FONTS[l.heading].family}"`; return button([sample, el("span", {}, name)], () => { site.look = id; site.style = {}; touch(); refreshPanel(); }, "", { "aria-pressed": String(site.look === id) }); }))),
    Themes.panel(),
    Motion.panel(),
    el("section", { className: "stack" }, el("h2", {}, L("Letra e forma", "Type and shape")), Field.select(L("Títulos", "Titles"), style.heading, fonts, v => set("heading", v)), Field.select(L("Texto", "Text"), style.body, fonts, v => set("body", v)), button(L("Juntar uma letra", "Add a font"), async () => { const [id] = await Themes.addFonts(site); if (id) set("heading", id); }, "", { id: "add-font" }), Themes.fontHint(),
      (() => { const input = el("input", { type: "range", min: 0, max: 32, value: style.radius }); input.addEventListener("input", () => { own.radius = input.valueAsNumber; touch(); }); return el("label", { className: "field" }, el("span", {}, L("Cantos redondos", "Round corners")), input); })()),
    changed && button(L("Voltar ao estilo original", "Back to the original style"), () => { site.style = {}; touch(); refreshPanel(); })];
}

// ---------- o site todo ----------
function sitePanel() {
  const site = Site();
  const language = code => { const on = site.languages.includes(code), first = code === mainLang(); return el("div", { className: "language" }, Field.check(languageName(code), on, now => { if (now) site.languages.push(code); else { site.languages = site.languages.filter(l => l !== code); if (App.lang === code) App.lang = mainLang(); } touch(); refresh(); }), first ? el("small", {}, L("Língua principal", "Main language")) : on && button(L("Tornar principal", "Make main"), () => { site.languages = [code, ...site.languages.filter(l => l !== code)]; touch(); refresh(); }, "plain small")); };
  const list = el("div", { className: "languages" }, Model.LANGUAGES.map(language)); list.querySelectorAll("input").forEach((input, i) => { input.disabled = Model.LANGUAGES[i] === mainLang(); });
  return [el("section", { className: "stack" }, el("h2", {}, L("O site", "The site")), Field.words(L("Nome", "Name"), site, "name"), Field.words(L("Uma frase sobre ele", "One sentence about it"), site, "description", { long: true, hint: L("Aparece no Google e quando alguém o partilha.", "Shown on Google and when someone shares it.") }), Field.words(L("Rodapé", "Footer"), site, "footer", { long: true })),
    el("section", { className: "stack" }, el("h2", {}, L("Logótipo", "Logo")), pictureField({ get image() { return site.logo; }, set image(v) { site.logo = v; } }, { label: L("Aparece em vez do nome", "Shown instead of the name"), alt: false })),
    el("section", { className: "stack", id: "languages" }, el("h2", {}, L("Línguas", "Languages")), list, el("p", { className: "hint" }, L("O site abre na língua de quem o visita. O que faltar traduzir aparece na principal.", "The site opens in the visitor's language. Anything not translated appears in the main one."))),
    el("section", { className: "stack" }, el("h2", {}, L("Visitas", "Visits")), Field.check(L("Mostrar quantas teve", "Show how many it had"), site.counter, on => { site.counter = on ? `${Model.slug(read(site.name, mainLang())).slice(0, 24)}-${[...crypto.getRandomValues(new Uint8Array(4))].map(b => (b % 36).toString(36)).join("")}` : ""; touch(); refreshPanel(); }, L("Conta cada pessoa uma vez por dia, com o Abacus, um serviço grátis e sem conta.", "Counts each person once a day, with Abacus, a free service with no account."))),
    el("section", { className: "stack" }, el("h2", {}, L("Quando o partilham", "When it's shared")), Field.text(L("Endereço final, se já o souberes", "Final address, if you know it"), site, "address", { type: "url", placeholder: "https://nome.github.io/site", hint: L("Ajuda o Google a juntar as várias línguas.", "Helps Google connect the languages.") }), pictureField({ get image() { return site.cover; }, set image(v) { site.cover = v; } }, { label: L("Imagem para as redes, em PNG ou JPG", "Image for social media, PNG or JPG"), alt: false }))];
}
const PANELS = { content: contentPanel, style: stylePanel, site: sitePanel };
const TABS = () => ({ content: L("Conteúdo", "Content"), style: L("Estilo", "Style"), site: L("Site", "Site") });
