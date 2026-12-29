"use strict";
// Transforma as caixas de um desenho em blocos de um site. Quem lê a imagem é o Rabisco (ui/drawing/). É igual na interface e no comando.
globalThis.Drawn = (() => {
  const TEXTS = { // o que fica escrito onde o desenho só diz o que lá vai
    pt: { site: "O meu site", home: "Início", hero: "O teu título aqui", say: "Escreve aqui uma ou duas frases.", button: "Botão", more: "Mais", cards: "O que há", card: "Cartão {n}", gallery: "Galeria", text: "Um título", contact: "Fala comigo", faq: "Perguntas", ask: "Pergunta {n}", video: "Vídeo", numbers: "Em números", label: "o que é", quote: "Uma frase de alguém.", timeline: "Programa", step: "Momento {n}", footer: "Escreve aqui o rodapé.", alt: "Imagem de exemplo" },
    en: { site: "My site", home: "Home", hero: "Your title here", say: "Write one or two sentences here.", button: "Button", more: "More", cards: "What's here", card: "Card {n}", gallery: "Gallery", text: "A title", contact: "Get in touch", faq: "Questions", ask: "Question {n}", video: "Video", numbers: "In numbers", label: "what it is", quote: "Something someone said.", timeline: "Schedule", step: "Moment {n}", footer: "Write the footer here.", alt: "Example picture" },
    es: { site: "Mi sitio", home: "Inicio", hero: "Tu título aquí", say: "Escribe aquí una o dos frases.", button: "Botón", more: "Más", cards: "Qué hay", card: "Tarjeta {n}", gallery: "Galería", text: "Un título", contact: "Escríbeme", faq: "Preguntas", ask: "Pregunta {n}", video: "Vídeo", numbers: "En números", label: "qué es", quote: "Una frase de alguien.", timeline: "Programa", step: "Momento {n}", footer: "Escribe aquí el pie.", alt: "Imagen de ejemplo" },
    fr: { site: "Mon site", home: "Accueil", hero: "Ton titre ici", say: "Écris ici une ou deux phrases.", button: "Bouton", more: "Et aussi", cards: "À découvrir", card: "Carte {n}", gallery: "Galerie", text: "Un titre", contact: "Écris-moi", faq: "Questions", ask: "Question {n}", video: "Vidéo", numbers: "En chiffres", label: "ce que c'est", quote: "Une phrase de quelqu'un.", timeline: "Programme", step: "Moment {n}", footer: "Écris ici le pied de page.", alt: "Image d'exemple" },
    de: { site: "Meine Seite", home: "Start", hero: "Dein Titel hier", say: "Schreib hier ein oder zwei Sätze.", button: "Knopf", more: "Mehr", cards: "Was es gibt", card: "Karte {n}", gallery: "Galerie", text: "Ein Titel", contact: "Schreib mir", faq: "Fragen", ask: "Frage {n}", video: "Video", numbers: "In Zahlen", label: "was es ist", quote: "Ein Satz von jemandem.", timeline: "Programm", step: "Moment {n}", footer: "Schreib hier die Fußzeile.", alt: "Beispielbild" }
  };
  const SPOKEN = { pt: "titulo imagem botao cartao cartoes galeria rodape perguntas servicos sobre", en: "title image picture button card cards gallery footer questions services about", es: "titulo imagen boton tarjeta tarjetas galeria pie preguntas sobre", fr: "titre image bouton carte cartes galerie pied", de: "titel bild knopf karte karten galerie fragen" };
  const EXAMPLES = ["images/trabalho-1.svg", "images/trabalho-2.svg", "images/trabalho-3.svg"];
  /** A língua em que estão escritos os nomes. */
  function language(result, other) {
    const said = result.texts.map(t => Words.plain(t.text ?? "")).join(" ").split(" "), votes = Object.entries(SPOKEN).map(([l, words]) => [l, said.filter(w => words.split(" ").includes(w)).length]).sort((a, b) => b[1] - a[1]);
    return votes[0][1] > votes[1][1] || votes[0][1] && votes.find(v => v[0] === other)?.[1] < votes[0][1] ? votes[0][0] : other;
  }
  /** O que é cada nome: uma das chaves de Words.SITE, "say" quando é um texto da pessoa, ou "box" quando não tem nome. */
  const SIZED = /^(\d+|grande|pequen[oa]|big|small|gran|chica|grosse?|klein|principal|main|um|uma|[a-z])$/;
  function kindOf(name) { if (!name) return "box"; const parts = Words.plain(name).split(" "), key = parts.filter(p => !SIZED.test(p)); return key.length === 1 && Words.meaning(key[0], Words.SITE) || "say"; } // "imagem grande" é uma imagem, "ver o menu" é um texto
  const inside = (a, b) => { const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); return a !== b && w > 0 && h > 0 && w * h > a.w * a.h * .85 && a.w * a.h < b.w * b.h * .8; };
  /** { site, rows, doubts }. as troca o que uma coisa é: { nome: chave }, e "" tira-a. rows diz o que saiu de cada linha do desenho. */
  function build(result, { lang = "pt", as = {}, name } = {}) {
    const own = language(result, lang), T = TEXTS[own], page = result.width, boxes = [];
    for (const e of result.elements) { if (e.shape === "line" || e.w * e.h < page * result.height * .0006) continue; if (as[e.name] !== "") boxes.push({ ...e, kids: [] }); }
    // Uma caixa pode ter várias palavras lá dentro: juntam-se todas, pela ordem em que se leem
    const words = new Map(); for (const t of result.texts) { const home = boxes.filter(b => t.x + t.w / 2 > b.x && t.x + t.w / 2 < b.x + b.w && t.y + t.h / 2 > b.y && t.y + t.h / 2 < b.y + b.h).sort((a, b) => a.w * a.h - b.w * b.h)[0]; if (home && t.text) words.set(home, [...words.get(home) ?? [], t]); }
    for (const b of boxes) { const all = (words.get(b) ?? []).sort((x, y) => Math.abs(x.y - y.y) > Math.min(x.h, y.h) * .7 ? x.y - y.y : x.x - y.x); b.label = all.length > 1 ? all.map(t => t.text).join(" ") : b.name || ""; b.kind = as[b.name] ?? as[b.label] ?? kindOf(b.label); }
    // Uma caixa pequena com um texto da pessoa lá dentro é um botão. Uma maior é o título do que lá está
    for (const b of boxes) if (b.kind === "say" && !(b.name in as) && b.w < page * .34 && b.h < b.w * .6 && b.h < page * .1) b.kind = "button";
    const names = [...new Set(boxes.map(b => b.name || ""))].map(name => { const same = boxes.filter(b => (b.name || "") === name); return { name, label: same[0].label, kind: same[0].kind, at: same.map(b => [b.x, b.y, b.w, b.h]) }; }); // para se poder corrigir
    // As que estão dentro de outra
    for (const b of boxes) { const parent = boxes.filter(o => inside(b, o)).sort((x, y) => x.w * x.h - y.w * y.h)[0]; if (parent) { parent.kids.push(b); b.parent = parent; } }
    const GROUP = ["cards", "gallery", "faq", "numbers", "timeline"], LEAF = ["button", "image", "say", "hero", "text"], top = [];
    const spread = b => { // uma caixa sem nome só com coisas dentro é a moldura delas: conta o que lá está
      if (GROUP.includes(b.kind) || !b.kids.length) return [b];
      const rest = b.kids.flatMap(spread); return b.kind === "box" ? rest : [b, ...rest];
    };
    for (const b of boxes) if (!b.parent) top.push(b.kind === "box" && b.kids.length && b.w > page * .8 || b.kind !== "box" ? spread(b) : [b]);
    // Linhas: o que está à mesma altura fica junto
    const items = top.map(list => ({ list, y: list[0].y, h: list[0].h, x: list[0].x })).sort((a, b) => a.y - b.y), rows = [];
    for (const item of items) {
      const row = rows.find(r => r.some(o => Math.min(o.y + o.h, item.y + item.h) - Math.max(o.y, item.y) > Math.min(o.h, item.h) * .5));
      row ? row.push(item) : rows.push([item]);
    }
    const blocks = [], shown = [], word = (text, n) => text.replace("{n}", n), textOf = (b, other) => b && b.kind === "say" ? tidy(b.label) : b && b.kind === "button" && kindOf(b.label) === "say" ? tidy(b.label) : other;
    const tidy = t => t ? t[0].toUpperCase() + t.slice(1) : t; let footer = "", menu = null, brand = "";
    const picture = n => ({ image: EXAMPLES[n % 3], alt: T.alt }), across = list => list.sort((a, b) => a.x - b.x || a.y - b.y);
    const group = (b, wide = 3) => { // quantas coisas se desenharam lá dentro
      const n = b.kids.filter(k => k.kind !== "button").length || (b.w > page * .55 ? wide : 1), names = across(b.kids.filter(k => k.kind !== "button"));
      if (b.kind === "cards") return { type: "cards", title: T.cards, items: Array.from({ length: Math.min(12, n) }, (_, i) => ({ title: textOf(names[i], word(T.card, i + 1)), text: T.say })) };
      if (b.kind === "gallery") return { type: "gallery", title: T.gallery, items: Array.from({ length: Math.min(12, b.kids.length || 3) }, (_, i) => picture(i)) };
      if (b.kind === "faq") return { type: "faq", title: T.faq, items: Array.from({ length: Math.max(2, Math.min(12, n)) }, (_, i) => ({ question: textOf(names[i], word(T.ask, i + 1)), answer: T.say })) };
      if (b.kind === "numbers") return { type: "numbers", items: Array.from({ length: Math.max(2, Math.min(6, n)) }, (_, i) => ({ value: String(i + 1), label: textOf(names[i], T.label) })) };
      return { type: "timeline", title: T.timeline, items: Array.from({ length: Math.max(2, Math.min(12, n)) }, (_, i) => ({ when: "", title: textOf(names[i], word(T.step, i + 1)), text: T.say })) };
    };
    for (const row of rows) {
      const all = row.flatMap(r => r.list), of = kind => all.filter(b => b.kind === kind), made = [];
      const add = (block, from) => { made.push(from.length ? from.map(b => b.label || "□").join(" + ") : "□"); blocks.push(block); shown.push([block.type, block.items?.length, made.at(-1)]); };
      if (of("menu").length) { menu = of("menu")[0]; brand = across(all.filter(b => b.kind === "say"))[0]?.label ?? ""; continue; }
      if (of("footer").length) { footer = textOf(all.find(b => b.kind === "say"), T.footer); continue; }
      const row3 = of("image").length || of("button").length || of("hero").length ? [] : across(of("say")), alike = row3.length > 1 && row3.every(b => Math.abs(b.h - row3[0].h) < row3[0].h * .4) ? row3 : [], cards = across([...of("cards"), ...alike, ...all.filter(b => b.kind === "box")]),
        titles = across([...of("hero"), ...of("say").filter(b => !cards.includes(b))]), texts = of("text"), pics = across(of("image")), buttons = across(of("button")), first = !blocks.length;
      const press = buttons.map((b, i) => ({ text: textOf(b, buttons.length > 1 ? `${T.button} ${i + 1}` : T.button), url: "" })), write = titles[0] ?? texts[0];
      if (pics.length && (write || buttons.length) || of("hero").length && first || first && write) {
        const pic = pics[0], start = first || !blocks.some(b => b.type === "hero") && of("hero").length > 0, over = pic && (inside(write ?? buttons[0] ?? pic, pic) || pic.w > page * .75);
        const block = start ? { type: "hero", layout: over ? "cover" : pic ? "side" : "center", title: textOf(titles[0], T.hero), text: T.say } : { type: "split", layout: pic && write && pic.x < write.x ? "left" : "right", title: textOf(titles[0] ?? texts[0], T.text), text: T.say };
        if (press.length) block.buttons = press; if (pic) Object.assign(block, picture(blocks.length));
        add(block, [...titles, ...texts, ...pics.slice(0, 1), ...buttons]);
        if (pics.length > 1) add({ type: "gallery", title: "", items: pics.slice(1).map((_, i) => picture(i + 1)) }, pics.slice(1));
      } else {
        for (const t of [...titles, ...texts]) add({ type: "text", title: textOf(t, T.text), text: T.say }, [t]);
        if (pics.length) add({ type: "gallery", title: "", items: pics.map((_, i) => picture(i)) }, pics);
        if (buttons.length) { const last = blocks.findLast(b => ["hero", "split"].includes(b.type)); if (last && blocks.at(-1) === last) { last.buttons = [...last.buttons ?? [], ...press]; shown.at(-1)[2] += ` + ${buttons.map(b => b.label).join(" + ")}`; } else add({ type: "split", layout: "right", title: T.text, text: T.say, buttons: press, art: "shapes" }, buttons); }
      }
      for (const b of across(all.filter(b => ["gallery", "faq", "numbers", "timeline", "video", "quote", "contact"].includes(b.kind)).concat(cards.slice(0, 1)))) {
        if (b === cards[0] && cards.length === 1 && !b.kids.length && b.w < page * .55 && blocks.at(-1)?.type !== "cards") add({ type: "text", title: T.text, text: T.say }, [b]); // um cartão sozinho não é uma fila
        else if (b === cards[0]) {
          const many = cards.length > 1 ? { type: "cards", title: T.cards, items: cards.map((c, i) => { const head = c.kind === "say" ? c : c.kids.find(k => k.kind === "say"), look = c.kids.some(k => k.kind === "image"); return { title: textOf(head, word(T.card, i + 1)), text: T.say, ...(look && picture(i)) }; }) } : group({ ...b, kind: "cards" }), last = blocks.at(-1);
          if (last?.type === "cards" && !made.length) { for (const item of many.items) last.items.push({ ...item, title: /\d+$/.test(item.title) ? word(T.card, last.items.length + 1) : item.title }); shown.at(-1)[1] = last.items.length; shown.at(-1)[2] += ` + ${cards.map(c => c.label || "□").join(" + ")}`; } else add(many, cards); // mais uma fila dos mesmos cartões
        } else if (GROUP.includes(b.kind)) add(group(b), [b]);
        else if (b.kind === "video") add({ type: "video", title: T.video, url: "", text: "" }, [b]);
        else if (b.kind === "quote") add({ type: "quote", text: T.quote, author: "" }, [b]);
        else add({ type: "contact", title: T.contact, text: T.say, email: "" }, [b]);
      }
    }
    // O menu do desenho leva aos blocos, e os botões ao contacto
    const seen = []; for (const b of blocks) if (b.type === "cards") { if (seen.includes(b.title)) b.title = T.more; seen.push(b.title); }
    const taken = [], title = result.texts.find(t => t.use === "title")?.text;
    for (const b of blocks) if (["cards", "gallery", "faq", "timeline", "contact"].includes(b.type) && b.title) { taken.push(b.id = Model.slug(b.title, taken).replace(/^(\d)/, "b$1")); if (menu && !blocks.some(o => o !== b && o.menu === b.title)) b.menu = b.title; }
    const contact = blocks.find(b => b.type === "contact"); if (contact) for (const b of blocks) for (const x of b.buttons ?? []) x.url = `page:inicio#${contact.id}`;
    if (!blocks.length) return null;
    const head = blocks.find(b => b.type === "hero"), says = head && head.title !== T.hero ? head.title : "", filled = boxes.find(b => b.kind === "button" && !b.hollow && b.rgb && !["black", "gray", "grey", "white"].includes(b.color));
    const site = { name: name || tidy(brand || title || "") || (says && says.split(" ").length < 6 ? says : "") || T.site, description: "", languages: [own], look: "estudio", ...(filled && { style: { accent: filled.rgb } }), motion: "rise", footer, pages: [{ id: "inicio", title: T.home, blocks }] };
    return { site, names, rows: shown, doubts: result.texts.filter(t => t.sure < .7).map(t => t.text) };
  }
  return { build, kindOf, TEXTS };
})();
