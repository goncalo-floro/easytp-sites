"use strict";
// O que um site pode ter, os exemplos com que se começa, e o que confirma se está tudo bem.
globalThis.Model = (() => {
  // ---------- campos de cada bloco. É daqui que saem os formulários, a verificação e o guia ----------
  // line e rich são textos em várias línguas; image traz também alt; items é uma lista com os seus próprios campos.
  const TONE = ["plain", "tint", "strong"], BUTTONS = { kind: "items", fields: { text: "line", url: "url" } };
  const BLOCKS = {
    hero: { title: "line", text: "rich", buttons: BUTTONS, image: "image", art: "art", layout: ["side", "center", "cover"] },
    text: { title: "line", text: "rich" },
    split: { title: "line", text: "rich", buttons: BUTTONS, image: "image", art: "art", layout: ["right", "left"] },
    cards: { title: "line", text: "rich", items: { kind: "items", fields: { title: "line", text: "rich", image: "image", icon: "icon", tags: "line", url: "url", link: "line" } } },
    gallery: { title: "line", items: { kind: "items", fields: { image: "image", caption: "line" } } },
    video: { title: "line", url: "video", text: "rich" },
    timeline: { title: "line", items: { kind: "items", fields: { when: "line", title: "line", text: "rich" } } },
    numbers: { title: "line", items: { kind: "items", fields: { value: "line", label: "line" } } },
    quote: { text: "rich", author: "line" },
    faq: { title: "line", items: { kind: "items", fields: { question: "line", answer: "rich" } } },
    contact: { title: "line", text: "rich", email: "email", links: BUTTONS }
  };
  const COLORS = ["accent", "spark", "bg", "tint", "ink"], STYLE = { ...Object.fromEntries(COLORS.map(c => [c, "color"])), dark: "colors", heading: Object.keys(Core.FONTS), body: Object.keys(Core.FONTS), radius: "number", mode: ["auto", "light", "dark"] };
  const LANGUAGES = Object.keys(Core.WORDS), KINDS = ["portfolio", "project", "game", "event", "blank"];
  const slug = (text, taken = []) => { const base = String(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "pagina"; let id = base; for (let n = 2; taken.includes(id); n++) id = `${base}-${n}`; return id; };

  // ---------- exemplos: cada texto é [português, inglês] ----------
  const T = (pt, en) => ({ pt, en });
  const SIZES = { "images/trabalho-1.svg": [1200, 900], "images/trabalho-2.svg": [1200, 900], "images/trabalho-3.svg": [1200, 900], "images/app.svg": [1200, 900], "images/jogo.svg": [1280, 720], "images/festa.svg": [1200, 1200] };
  const EXAMPLES = {
    portfolio: name => ({ name, look: "estudio", description: T("O meu trabalho e como falar comigo.", "My work and how to reach me."), footer: T("Feito por mim.", "Made by me."), pages: [
      { id: "inicio", title: T("Início", "Home"), blocks: [
        { type: "hero", layout: "side", title: T("Desenho coisas que as pessoas percebem à primeira", "I design things people get the first time"), text: T("Diz aqui quem és, o que fazes e para quem. Duas frases chegam.", "Say who you are, what you do and who it's for. Two sentences are enough."), buttons: [{ text: T("Ver trabalhos", "See my work"), url: "page:inicio#trabalhos" }, { text: T("Falar comigo", "Get in touch"), url: "page:contacto" }], image: "images/trabalho-1.svg", alt: T("Um cartaz com formas simples", "A poster with simple shapes") },
        { type: "cards", id: "trabalhos", title: T("Trabalhos", "Work"), items: [
          { title: T("Primeiro projeto", "First project"), text: T("O que era o problema e o que mudou.", "What the problem was and what changed."), image: "images/trabalho-1.svg", alt: T("Imagem do primeiro projeto", "Image of the first project"), tags: T("identidade, impresso", "identity, print") },
          { title: T("Segundo projeto", "Second project"), text: T("Troca estas imagens pelas tuas.", "Replace these images with yours."), image: "images/trabalho-2.svg", alt: T("Imagem do segundo projeto", "Image of the second project"), tags: T("site", "website") },
          { title: T("Terceiro projeto", "Third project"), text: T("Escolhe poucos, mas os melhores.", "Choose a few, but your best."), image: "images/trabalho-3.svg", alt: T("Imagem do terceiro projeto", "Image of the third project"), tags: T("app", "app") }] }] },
      { id: "sobre", title: T("Sobre", "About"), blocks: [
        { type: "text", title: T("Sobre mim", "About me"), text: T("Conta o teu percurso com as tuas palavras. O que te trouxe aqui, e o que gostas mais de fazer.\n\nPodes usar **negrito**, listas e [ligações](https://github.com).", "Tell your story in your own words. What brought you here, and what you enjoy most.\n\nYou can use **bold**, lists and [links](https://github.com).") },
        { type: "timeline", title: T("Percurso", "Experience"), items: [{ when: T("2024 até hoje", "2024 to now"), title: T("O que fazes agora", "What you do now"), text: T("Uma ou duas frases sobre o que fizeste.", "One or two sentences about what you did.") }, { when: T("2021 a 2024", "2021 to 2024"), title: T("O que fazias antes", "What you did before") }] }] },
      { id: "contacto", title: T("Contacto", "Contact"), blocks: [{ type: "contact", title: T("Fala comigo", "Get in touch"), text: T("Respondo em um ou dois dias.", "I reply within a day or two."), email: "ola@exemplo.pt", links: [{ text: "GitHub", url: "https://github.com" }, { text: "LinkedIn", url: "https://www.linkedin.com" }] }] }] }),
    project: name => ({ name, look: "cartaz", description: T("O que o projeto faz, numa frase.", "What the project does, in one sentence."), footer: T("", ""), pages: [{ id: "inicio", title: T("Início", "Home"), blocks: [
      { type: "hero", layout: "side", tone: "strong", title: T("Diz o que faz, sem rodeios", "Say what it does, plainly"), text: T("Para quem é, e o que passa a ser mais fácil.", "Who it's for, and what gets easier."), buttons: [{ text: T("Experimentar", "Try it"), url: "https://example.com" }, { text: T("Ver o código", "See the code"), url: "https://github.com" }], image: "images/app.svg", alt: T("A janela da app", "The app window") },
      { type: "cards", id: "como", menu: T("O que faz", "What it does"), title: T("O que faz", "What it does"), items: [{ title: T("Uma coisa bem feita", "One thing done well"), text: T("Explica-a como a um amigo.", "Explain it like you would to a friend.") }, { title: T("Outra que poupa tempo", "Another that saves time"), text: T("Diz o que a pessoa deixa de ter de fazer.", "Say what people no longer have to do.") }, { title: T("E a que ninguém espera", "And one nobody expects"), text: T("O pormenor de que mais gostas.", "The detail you like most.") }] },
      { type: "faq", id: "perguntas", tone: "tint", menu: T("Perguntas", "Questions"), title: T("Perguntas frequentes", "Common questions"), items: [{ question: T("É grátis?", "Is it free?"), answer: T("Responde logo na primeira palavra.", "Answer in the first word.") }, { question: T("Funciona no telemóvel?", "Does it work on phones?"), answer: T("Diz em quais, e o que falta.", "Say which ones, and what's missing.") }] },
      { type: "contact", id: "contacto", menu: T("Contacto", "Contact"), title: T("Encontraste um problema?", "Found a problem?"), email: "ola@exemplo.pt" }] }] }),
    game: name => ({ name, look: "arcada", description: T("Um jogo para jogar já no browser.", "A game to play right in your browser."), footer: T("", ""), pages: [{ id: "inicio", title: T("Início", "Home"), blocks: [
      { type: "hero", layout: "cover", title: name, text: T("Uma frase que dê vontade de jogar.", "One sentence that makes people want to play."), buttons: [{ text: T("Jogar", "Play"), url: "https://example.com" }], image: "images/jogo.svg", alt: T("Uma imagem do jogo", "A picture of the game") },
      { type: "numbers", items: [{ value: T("12", "12"), label: T("níveis", "levels") }, { value: T("1 a 2", "1 to 2"), label: T("jogadores", "players") }, { value: T("Grátis", "Free"), label: T("no browser", "in the browser") }] },
      { type: "split", id: "historia", menu: T("História", "Story"), layout: "right", title: T("A história", "The story"), text: T("Quem és, o que correu mal e o que tens de fazer.", "Who you are, what went wrong and what you have to do."), image: "images/jogo.svg", alt: T("O primeiro nível", "The first level") },
      { type: "text", id: "teclas", tone: "tint", menu: T("Controlos", "Controls"), title: T("Como se joga", "How to play"), text: T("- **Setas** para andar\n- **Espaço** para saltar\n- **J** para atacar", "- **Arrows** to move\n- **Space** to jump\n- **J** to attack") }] }] }),
    event: name => ({ name, look: "festa", description: T("Dia, sítio e tudo o que é preciso saber.", "Date, place and everything you need to know."), footer: T("", ""), pages: [{ id: "inicio", title: T("Início", "Home"), blocks: [
      { type: "hero", layout: "side", title: name, text: T("O que vai acontecer, e porque vale a pena vir.", "What will happen, and why it's worth coming."), buttons: [{ text: T("Quero ir", "I'm coming"), url: "page:inicio#contacto" }], image: "images/festa.svg", alt: T("Formas de festa", "Party shapes"), shapes: [{ kind: "spark", x: 52, y: 14, size: 5, color: "accent", motion: "pulse", grab: true }, { kind: "zigzag", x: 7, y: 90, size: 9, color: "spark", motion: "sway", grab: true }, { kind: "ring", x: 96, y: 88, size: 8, color: "accent", motion: "float", grab: true }] },
      { type: "numbers", items: [{ value: T("Sábado, 12", "Saturday 12"), label: T("Quando", "When") }, { value: T("Das 15h às 22h", "3pm to 10pm"), label: T("Horas", "Time") }, { value: T("Jardim da cidade", "City garden"), label: T("Onde", "Where") }, { value: T("Grátis", "Free"), label: T("Entrada", "Entry") }] },
      { type: "timeline", id: "programa", menu: T("Programa", "Programme"), title: T("Programa", "Programme"), items: [{ when: "15:00", title: T("Portas abertas", "Doors open") }, { when: "16:30", title: T("Primeira atuação", "First act"), text: T("Quem é, numa frase.", "Who it is, in one sentence.") }, { when: "20:00", title: T("Jantar para todos", "Dinner for everyone") }] },
      { type: "contact", id: "contacto", tone: "strong", menu: T("Contacto", "Contact"), title: T("Queres ajudar ou vir?", "Want to help or come?"), email: "ola@exemplo.pt" }] }] }),
    blank: name => ({ name, look: "estudio", description: T("", ""), footer: T("", ""), pages: [{ id: "inicio", title: T("Início", "Home"), blocks: [{ type: "hero", layout: "center", title: name, text: T("Escreve aqui.", "Write here.") }] }] })
  };
  /** Um site novo. Traz os textos em português e em inglês; first diz qual é a principal. */
  function create(kind = "portfolio", name = "O meu site", first = "pt") {
    const site = structuredClone(EXAMPLES[kind](name)), text = JSON.stringify(site), languages = first === "pt" ? ["pt", "en"] : ["en", "pt"];
    return { languages, ...site, ...(kind !== "blank" && { motion: "rise" }), style: {}, address: "", counter: "", sizes: Object.fromEntries(Object.entries(SIZES).filter(([f]) => text.includes(f))) };
  }
  const make = type => { const b = { type }; for (const [key, kind] of Object.entries(BLOCKS[type])) if (Array.isArray(kind)) b[key] = kind[0]; else if (kind.kind) b[key] = key === "buttons" || key === "links" ? [] : [makeItem(kind)]; return b; };
  const makeItem = kind => Object.fromEntries(Object.entries(kind.fields).filter(([, k]) => k === "line").slice(0, 1).map(([k]) => [k, ""]));

  /** Passa por todos os textos do site: visit(objeto, chave, { kind, page, block, where }). */
  function walk(site, visit) {
    visit(site, "description", { kind: "line", where: "description" }); visit(site, "footer", { kind: "rich", where: "footer" });
    const fields = (thing, shape, info) => { for (const [key, kind] of Object.entries(shape)) {
      const where = `${info.where}.${key}`;
      if (kind === "image") { if (thing[key]) visit(thing, "alt", { ...info, kind: "line", where: `${info.where}.alt` }); }
      else if (kind.kind) (Array.isArray(thing[key]) ? thing[key] : []).forEach((item, n) => fields(item, kind.fields, { ...info, where: `${where}[${n}]` }));
      else if (kind === "line" || kind === "rich") visit(thing, key, { ...info, kind, where });
    } };
    site.pages.forEach((page, p) => {
      visit(page, "title", { kind: "line", page: p, where: `pages[${p}].title` }); visit(page, "description", { kind: "line", page: p, where: `pages[${p}].description` });
      page.blocks.forEach((b, n) => { if (b.menu) visit(b, "menu", { kind: "line", page: p, block: n, where: `pages[${p}].blocks[${n}].menu` }); if (BLOCKS[b.type]) fields(b, BLOCKS[b.type], { page: p, block: n, where: `pages[${p}].blocks[${n}]` }); });
    });
  }
  /** O que falta traduzir: [{ lang, page, block, where }]. Um texto simples serve para todas as línguas. */
  function missing(site) {
    const out = [], [main, ...others] = site.languages;
    walk(site, (thing, key, info) => { const v = thing[key]; if (v && typeof v === "object" && v[main]?.trim()) for (const lang of others) if (!v[lang]?.trim()) out.push({ lang, ...info }); });
    return out;
  }
  /** As imagens e os vídeos do próprio site. */
  function media(site) { const out = new Set(); JSON.stringify(site.pages, (_, v) => { if (typeof v === "string" && /^(images|videos)\/[^\s"]+$/.test(v)) out.add(v); return v; }); return [...out]; }

  /** Tudo o que é da pessoa e vai no projeto: imagens, vídeos e letras. */
  const files = site => [...new Set([...media(site), ...[site.cover, site.logo].filter(f => /^images\//.test(f ?? "")), ...(site.fonts ?? []).map(f => f.file)])];
  /** O que está mal: [{ where, code, value, known }]. É igual para a interface e para o comando. */
  function problems(site) {
    const out = [], bad = (where, code, value, known) => out.push({ where, code, value, known }), isObject = v => v !== null && typeof v === "object" && !Array.isArray(v);
    const only = (where, value, known) => { if (!isObject(value)) { bad(where, "object"); return false; } for (const key of Object.keys(value)) if (!known.includes(key)) bad(`${where}.${key}`.replace(/^\./, ""), "unknown", key, known); return true; };
    if (!only("", site, ["name", "description", "languages", "look", "style", "pages", "footer", "address", "counter", "cover", "logo", "fonts", "sizes", "motion"])) return out;
    if (!Array.isArray(site.languages) || !site.languages.length) { bad("languages", "list"); return out; }
    for (const l of site.languages) if (!LANGUAGES.includes(l)) bad("languages", "one", l, LANGUAGES);
    const words = (where, v) => { if (v === undefined || typeof v === "string") return; if (!isObject(v)) return bad(where, "text"); for (const l of Object.keys(v)) if (!LANGUAGES.includes(l)) bad(`${where}.${l}`, "one", l, LANGUAGES); else if (typeof v[l] !== "string") bad(`${where}.${l}`, "text"); };
    if (!site.name || !(typeof site.name === "string" || isObject(site.name))) bad("name", "need");
    words("name", site.name); words("description", site.description); words("footer", site.footer);
    if (site.look !== undefined && !Object.hasOwn(Core.LOOKS, site.look)) bad("look", "one", site.look, Object.keys(Core.LOOKS));
    if (site.motion !== undefined && !Core.MOTIONS.includes(site.motion)) bad("motion", "one", site.motion, Core.MOTIONS);
    if (site.address && !/^https?:\/\/[^\s]+$/.test(site.address)) bad("address", "url", site.address);
    for (const key of ["cover", "logo"]) if (site[key] && !/^(images\/[^\s"]+|https:\/\/\S+)$/.test(site[key])) bad(key, "media", site[key]);
    const own = [];
    if (site.fonts !== undefined) { if (!Array.isArray(site.fonts)) bad("fonts", "list"); else site.fonts.forEach((f, i) => { if (!only(`fonts[${i}]`, f, ["id", "name", "file"])) return; if (!/^[a-z0-9][a-z0-9-]*$/.test(f.id ?? "") || Object.hasOwn(Core.FONTS, f.id) || own.includes(f.id)) bad(`fonts[${i}].id`, "twice", f.id); if (!/^fonts\/[^\s"/]+\.(woff2|woff|ttf|otf)$/i.test(f.file ?? "")) bad(`fonts[${i}].file`, "font", f.file); own.push(f.id); }); }
    if (site.style !== undefined && only("style", site.style, Object.keys(STYLE))) for (const [k, v] of Object.entries(site.style)) { const kind = STYLE[k] === "colors" || k === "mode" || !Array.isArray(STYLE[k]) ? STYLE[k] : [...STYLE[k], ...own]; if (kind === "colors") { if (only("style.dark", v, COLORS)) for (const [c, x] of Object.entries(v)) if (!/^#[0-9a-f]{6}$/i.test(x)) bad(`style.dark.${c}`, "color", x); } else if (Array.isArray(kind) ? !kind.includes(v) : false) bad(`style.${k}`, "one", v, kind); else if (kind === "color" && !/^#[0-9a-f]{6}$/i.test(v)) bad(`style.${k}`, "color", v); else if (kind === "number" && !(Number.isFinite(v) && v >= 0 && v <= 40)) bad(`style.${k}`, "number", v, ["0", "40"]); }
    if (!Array.isArray(site.pages) || !site.pages.length) { bad("pages", "list"); return out; }
    const ids = site.pages.map(p => p?.id), wrong = out.length;
    const check = (where, thing, shape, extra = []) => {
      if (!only(where, thing, [...Object.keys(shape), ...(Object.values(shape).includes("image") ? ["alt"] : []), ...extra])) return;
      for (const [key, kind] of Object.entries(shape)) {
        const v = thing[key], at = `${where}.${key}`;
        if (v === undefined) continue;
        if (Array.isArray(kind)) { if (!kind.includes(v)) bad(at, "one", v, kind); }
        else if (kind.kind) { if (!Array.isArray(v)) bad(at, "list"); else v.forEach((item, n) => check(`${at}[${n}]`, item, kind.fields)); }
        else if (kind === "line" || kind === "rich") words(at, v);
        else if (kind === "icon" || kind === "art") { const names = Object.keys(kind === "icon" ? Core.ICONS : Core.ARTS); if (v !== "" && !names.includes(v)) bad(at, "one", v, names); }
        else if (typeof v !== "string") bad(at, "text");
        else if (kind === "image") { if (v && !/^(images\/[^\s"]+|https:\/\/\S+)$/.test(v)) bad(at, "media", v); }
        else if (kind === "url") { const target = /^page:([\w-]+)/.exec(v); if (target && !ids.includes(target[1])) bad(at, "page", target[1], ids); }
      }
      words(`${where}.alt`, thing.alt);
    };
    const shapes = (where, list) => {
      if (!Array.isArray(list)) return bad(where, "list");
      list.forEach((s, i) => {
        const at = `${where}[${i}]`, kinds = Object.keys(Core.SHAPES), colors = Object.keys(Core.SHAPE_COLORS);
        if (typeof s === "string") { if (!kinds.includes(s)) bad(at, "one", s, kinds); return; }
        if (!only(at, s, ["kind", "image", "x", "y", "size", "color", "motion", "turn", "grab", "front"])) return;
        if (s.image !== undefined ? !/^(images\/[^\s"]+|https:\/\/\S+)$/.test(s.image) : !kinds.includes(s.kind)) s.image !== undefined ? bad(`${at}.image`, "media", s.image) : bad(`${at}.kind`, "one", s.kind, kinds);
        for (const [key, least, most] of [["x", -20, 120], ["y", -20, 120], ["size", 1, 100], ["turn", -360, 360]]) if (s[key] !== undefined && !(Number.isFinite(s[key]) && s[key] >= least && s[key] <= most)) bad(`${at}.${key}`, "number", s[key], [String(least), String(most)]);
        if (s.color !== undefined && !colors.includes(s.color) && !/^#[0-9a-f]{6}$/i.test(s.color)) bad(`${at}.color`, "one", s.color, [...colors, "#rrggbb"]);
        if (s.motion !== undefined && !Core.SHAPE_MOVES.includes(s.motion)) bad(`${at}.motion`, "one", s.motion, Core.SHAPE_MOVES);
      });
    };
    site.pages.forEach((p, i) => {
      const where = `pages[${i}]`;
      if (!only(where, p, ["id", "title", "description", "blocks"])) return;
      if (!/^[a-z0-9][a-z0-9-]*$/.test(p.id ?? "") || LANGUAGES.includes(p.id) || p.id === "index") bad(`${where}.id`, "id", p.id); else if (ids.indexOf(p.id) !== i) bad(`${where}.id`, "twice", p.id);
      words(`${where}.title`, p.title); words(`${where}.description`, p.description);
      if (!p.title) bad(`${where}.title`, "need");
      if (!Array.isArray(p.blocks)) return bad(`${where}.blocks`, "list");
      const seen = [];
      p.blocks.forEach((b, n) => {
        const at = `${where}.blocks[${n}]`;
        if (!isObject(b)) return bad(at, "object");
        if (!Object.hasOwn(BLOCKS, b.type ?? "")) return bad(`${at}.type`, "one", b.type, Object.keys(BLOCKS));
        check(at, b, { ...BLOCKS[b.type], tone: TONE, motion: Core.MOTIONS }, ["type", "id", "menu", "shapes"]); if (b.shapes !== undefined) shapes(`${at}.shapes`, b.shapes); words(`${at}.menu`, b.menu);
        if (b.id !== undefined) { if (!/^[a-z][a-z0-9-]*$/.test(b.id) || b.id === "content") bad(`${at}.id`, "id", b.id); else if (seen.includes(b.id)) bad(`${at}.id`, "twice", b.id); seen.push(b.id); }
      });
    });
    return out;
  }
  /** Um site.json escrito à mão pode saltar quase tudo. Isto preenche o resto. */
  function fill(site) {
    let out = structuredClone(site);
    if (typeof out !== "object" || !out || Array.isArray(out)) return out;
    if (Array.isArray(out.pages) && out.pages[0]?.id === "index" && out.pages[0].title) { // é o nome que uma IA dá à entrada: aceita-se, e acertam-se as ligações
      delete out.pages[0].id;
      const id = fill(out).pages[0].id;
      out = JSON.parse(JSON.stringify(out, (key, v) => typeof v === "string" ? v.replace(/^page:index(?=#|$)/, `page:${id}`).replace(/\]\(page:index(?=[#)])/g, `](page:${id}`) : v)); out.pages[0].id = id;
    }
    out.languages ??= ["pt"]; out.look ??= "estudio"; out.style ??= {}; out.address ??= ""; out.counter ??= ""; out.sizes ??= {};
    if (!out.pages && Array.isArray(out.blocks)) { out.pages = [{ id: "inicio", title: out.name, blocks: out.blocks }]; delete out.blocks; }
    if (Array.isArray(out.pages)) { const first = v => typeof v === "object" ? Object.values(v ?? {})[0] : v; const taken = out.pages.map(p => p?.id).filter(Boolean); for (const p of out.pages) if (p && typeof p === "object" && p.title && !p.id) taken.push(p.id = slug(first(p.title), [...taken, ...LANGUAGES, "index"])); for (const p of out.pages) if (Array.isArray(p?.blocks)) for (const b of p.blocks) if (b && BLOCKS[b.type]) for (const [k, kind] of Object.entries(BLOCKS[b.type])) if (Array.isArray(kind)) b[k] ??= kind[0]; for (const p of out.pages) if (Array.isArray(p?.blocks)) for (const b of p.blocks) if (b?.menu && !b.id) b.id = slug(first(b.menu), p.blocks.map(x => x.id).filter(Boolean)).replace(/^(?=\d)/, "b"); }
    return out;
  }
  // ---------- escolher desenhos pelas palavras, para um site escrito por uma IA não chegar só com texto ----------
  const HINTS = {
    icon: { bread: "pao paes pan pain brot bread bakery padaria toast tosta torrada sandwich sandes sanduiche croissant boulang panader", coffee: "cafe cafes coffee kaffee espresso expresso cappuccino latte tea cha te v60", cake: "bolo bolos cake cakes doce doces dessert sobremesa sobremesas pastel pasteis pastry pastries gateau torta kuchen", drink: "bebida bebidas drink drinks cocktail cocktails vinho vinhos wine bar cerveja beer vin wein", food: "comida food menu ementa prato pratos refeicao refeicoes almoco jantar lunch dinner meal meals dish dishes cozinha kitchen restaurante restaurant chef essen",
      umbrella: "esplanada terrace terraza terrasse terraco sombra shade praia beach patio", leaf: "natural naturais organic organico biologico bio vegan vegano vegetariano vegetarian sustentavel sustentabilidade sustainable eco nature natureza planta plantas plants plant garden jardim jardinagem green", sun: "sol sun verao summer solar", clock: "rapido rapida hora horas horario tempo time fast quick hours minutes minutos 24h pontual", calendar: "reserva reservas marcacao marcacoes booking bookings evento eventos event events agenda schedule appointment calendario data",
      wifi: "wifi internet", place: "local localizacao location morada address perto near onde where", truck: "entrega entregas delivery shipping envio envios transporte transport livraison lieferung mudancas", money: "preco precos price prices barato gratis free poupar save orcamento budget pagamento payment dinheiro", gift: "oferta ofertas gift gifts presente prenda", bag: "compra compras shopping bag encomenda encomendas order orders takeaway", shop: "loja shop store tienda laden boutique mercado market",
      shield: "seguro segura seguranca security safe garantia warranty privacidade privacy protecao confianca trust", bolt: "energia energy power eletrico eletrica electric eletricidade performance", people: "equipa equipe team pessoas people comunidade community familia family clientes grupo grupos group criancas kids", chat: "conversa chat suporte apoio support ajuda help atendimento conselho consultoria consulting", mail: "email correio newsletter", phone: "telemovel telefone phone app mobile aplicacao", globe: "site sites web website lingua linguas idiomas language languages mundo world online global traducao",
      code: "codigo code programacao software developer programador development api github", chart: "dados data analise analytics resultados results marketing crescimento growth estatisticas vendas sales", tools: "reparacao reparacoes repair repairs manutencao maintenance obras ferramentas tools canalizador montagem construcao instalacao oficina", design: "design marca branding logotipo logo arte art ilustracao illustration pintura painting criativo creative", camera: "foto fotos fotografia photo photos photography video videos film filme", music: "musica music concerto concert som sound dj banda band piano guitarra guitar",
      game: "jogo jogos game games gaming nivel niveis levels boss bosses", book: "livro livros book books leitura reading historia historias story stories blog escrita writing", school: "aula aulas curso cursos course courses class classes escola school ensino formacao training workshop workshops explicacoes lesson lessons", health: "saude health medico medica clinica clinic terapia therapy dentista bem-estar wellness", sport: "ginasio gym treino treinos fitness desporto sport sports yoga pilates", car: "carro carros car cars automovel estacionamento parking garagem", paw: "cao caes dog dogs gato gatos cat cats animal animais pet pets veterinario", home: "casa casas home homes house alojamento quarto quartos room rooms apartamento imobiliaria", heart: "amor love carinho artesanal handmade caseiro caseira homemade favoritos", star: "qualidade quality melhor best premium especial special destaque avaliacoes reviews" },
    art: { cafe: "cafe cafes coffee cafetaria cafeteria pastelaria padaria bakery pao bread expresso espresso cappuccino barista tea cha", food: "restaurante restaurant comida food pizza pizzaria sushi chef cozinha menu ementa catering burger tasca taberna", music: "musica music banda band dj concerto concert discos cantor cantora singer album", photo: "fotografia fotografo fotografa photography photographer camera videografo", game: "jogo game videojogo gaming", party: "festa party aniversario birthday casamento wedding evento event festival", sport: "ginasio gym fitness treino treinador desporto sport yoga pilates crossfit futebol", nature: "jardim jardinagem garden gardening plantas plants flores florista flowers horta quinta farm natureza biologico", travel: "viagem viagens travel turismo tourism guia tours caminhadas hiking montanha aventura", home: "alojamento casa home house imobiliaria apartamento arquitetura architecture interiores hostel hotel guesthouse", book: "livro livros book books escritor escritora writer autor autora author blog escola school biblioteca explicacoes curso cursos", tools: "canalizador plumber eletricista electrician reparacoes repairs obras construcao construction oficina carpinteiro carpintaria mecanico mechanic limpezas", shop: "loja shop store boutique mercado mercearia artesanato roupa handmade", tech: "programador programadora developer software app aplicacao website codigo code engenheiro engineer informatica tecnologia technology startup" }
  };
  for (const kind of Object.values(HINTS)) for (const key of Object.keys(kind)) kind[key] = kind[key].split(" ");
  const wordsOf = value => (typeof value === "object" && value ? Object.values(value) : [value ?? ""]).join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/wi-fi/g, "wifi").match(/[a-z0-9]+/g) ?? [];
  /** O desenho com mais a ver com estes textos. Os primeiros contam mais. Vazio se nenhum tiver. */
  function guess(kind, ...texts) {
    const score = {};
    texts.forEach((value, i) => { const words = wordsOf(value); for (const [name, list] of Object.entries(HINTS[kind])) { const hits = new Set(words.filter(w => list.includes(w))).size; if (hits) score[name] = (score[name] ?? 0) + hits * (i === 0 ? 3 : 1); } });
    return Object.entries(score).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
  }
  /** Só em sites sem imagens e sem desenhos já escolhidos. "icon": "" e "art": "" querem dizer que não se quer nenhum. */
  function decorate(site) {
    const [first] = site.pages[0].blocks;
    if (media(site).length || JSON.stringify(site.pages).match(/"(icon|art|image)":/)) return site;
    if (first?.type === "hero" && first.layout !== "cover") { const art = guess("art", site.name, first.title, first.text, site.description); if (art) { first.art = art; first.layout = "side"; } }
    for (const page of site.pages) for (const b of page.blocks) if (b.type === "cards" && b.items?.length > 1) {
      const icons = b.items.map(c => guess("icon", c.title, c.text)), found = icons.filter(Boolean);
      if (found.length * 2 > icons.length && new Set(found).size * 2 > icons.length) b.items.forEach((c, i) => { c.icon = icons[i] || "spark"; }); // iguais uns aos outros não ajudam
    }
    return site;
  }
  return { COLORS, files, decorate, guess, BLOCKS, TONE, STYLE, LANGUAGES, KINDS, SIZES, create, make, makeItem, walk, missing, media, problems, fill, slug };
})();
