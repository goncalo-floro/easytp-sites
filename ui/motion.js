"use strict";
// O movimento do site: como os blocos aparecem, e as formas soltas que se põem e arrastam em cada um.
const Motion = (() => {
  const NAMES = () => ({ none: L("Parado", "Still"), fade: L("Aparecer", "Fade in"), rise: L("Subir", "Rise"), slide: L("Dos lados", "From the sides"), zoom: L("Crescer", "Grow"), pop: L("Saltar", "Pop") });
  const KINDS = () => ({ circle: L("Círculo", "Circle"), ring: L("Anel", "Ring"), square: L("Quadrado", "Square"), triangle: L("Triângulo", "Triangle"), half: L("Meia-lua", "Half circle"), blob: L("Mancha", "Blob"), star: L("Estrela", "Star"), spark: L("Brilho", "Sparkle"), flower: L("Flor", "Flower"), heart: L("Coração", "Heart"), cross: L("Cruz", "Cross"), dots: L("Pontos", "Dots"), wave: L("Onda", "Wave"), zigzag: L("Ziguezague", "Zigzag"), rainbow: L("Arco-íris", "Rainbow") });
  const MOVES = () => ({ none: L("Parada", "Still"), float: L("Flutua", "Floats"), sway: L("Baloiça", "Sways"), spin: L("Roda", "Spins"), pulse: L("Pulsa", "Pulses"), bounce: L("Salta", "Bounces"), drift: L("Passeia", "Wanders"), follow: L("Segue o rato", "Follows the mouse"), scroll: L("Mexe com a página", "Moves as you scroll") });
  const COLORS = () => ({ accent: L("Principal", "Main"), spark: L("Segunda", "Second"), soft: L("Suave", "Soft"), ink: L("Texto", "Text") });
  const again = () => { touch(); refreshPanel(); }, pick = list => list[Math.floor(Math.random() * list.length)], between = (a, b) => Math.round((a + Math.random() * (b - a)) * 10) / 10;

  /** No estilo: vale para o site todo. */
  const panel = () => { const site = Site(); return el("section", { className: "stack motion" }, el("h2", {}, L("Movimento", "Motion")), Field.chips(L("Os blocos aparecem a", "Blocks come in with"), site.motion ?? "none", Object.entries(NAMES()), v => { site.motion = v; again(); Preview.play(); }), site.motion && site.motion !== "none" && button(L("Ver outra vez", "Play again"), Preview.play), el("p", { className: "hint" }, L("Quem pediu menos movimento no computador ou no telemóvel vê tudo parado.", "People who asked their device for less motion see everything still."))); };

  // ---------- as formas de um bloco ----------
  /** As que foram escritas só com o nome passam a ter tudo, para se poderem mudar. */
  const own = b => b.shapes = Core.shapesOf(b).map(({ ...s }) => s);
  function add(b, values) { const list = own(b); list.push({ ...Core.shapesOf({ shapes: Array(list.length + 1).fill("circle") }).at(-1), ...values }); App.shape = list.length - 1; again(); }
  /** Espalha umas quantas pelas bordas, longe do meio, onde está o texto. */
  function scatter(b) {
    const kinds = Object.keys(KINDS()), some = [pick(kinds), pick(kinds), pick(kinds)], moves = ["float", "sway", "spin", "pulse", "drift"], places = [[between(86, 98), between(8, 30)], [between(-1, 4), between(88, 99)], [between(66, 84), between(84, 98)], [between(4, 22), between(2, 7)], [between(44, 62), between(3, 9)], [between(28, 46), between(92, 98)]];
    b.shapes = places.slice(0, 4 + Math.floor(Math.random() * 3)).map(([x, y], i) => ({ kind: some[i % 3], x, y, size: i < 2 ? between(9, 17) : between(3, 8), color: ["spark", "soft", "accent"][i % 3], motion: pick(moves), turn: Math.round(between(-30, 30)), grab: true }));
    App.shape = null; again();
  }
  function fields(b) {
    const list = Core.shapesOf(b), colors = Core.colors(Core.styleOf(Site())), kinds = KINDS(), names = NAMES(), s = App.shape !== null && App.shape !== undefined ? own(b)[App.shape] : null, set = (key, value) => { s[key] = value; again(); };
    const drawing = kind => `<svg viewBox="0 0 100 100" fill="currentColor">${Core.SHAPES[kind]}</svg>`;
    const shapeButton = (kind, label, act, props = {}) => { const node = button("", act, "", { "aria-label": label, title: label, ...props }); node.innerHTML = drawing(kind); return node; };
    const range = (label, key, min, max) => { const input = el("input", { type: "range", min, max, step: 1, value: s[key] }); input.addEventListener("input", () => { s[key] = input.valueAsNumber; touch(); }); return el("label", { className: "field" }, el("span", {}, label), input); };
    return [
      Field.select(L("Como aparece", "How it comes in"), b.motion ?? "", [["", L("Como o resto do site", "Like the rest of the site")], ...Object.entries(names)], v => { if (v) b.motion = v; else delete b.motion; again(); Preview.play(); }),
      el("section", { className: "stack shapes-panel" }, el("h2", {}, L("Formas", "Shapes")),
        list.length > 0 && el("div", { className: "drawings", role: "group", "aria-label": L("As que já cá estão", "The ones already here") }, list.map((x, i) => { const act = () => { App.shape = App.shape === i ? null : i; refreshPanel(); Preview.draw(); }, label = `${x.image ? L("Imagem", "Image") : kinds[x.kind]} ${i + 1}`; const node = x.image ? button("", act, "", { "aria-label": label, title: label, "aria-pressed": String(App.shape === i) }) : shapeButton(x.kind, label, act, { "aria-pressed": String(App.shape === i) }); if (x.image) node.append(el("img", { src: urlOf(x.image), alt: "" })); return node; })),
        s && el("div", { className: "stack shape-now" }, el("p", { className: "hint" }, L("Arrasta-a no site. O ponto no canto muda o tamanho.", "Drag it on the site. The dot in the corner changes its size.")),
          Field.select(L("O que faz", "What it does"), s.motion, Object.entries(MOVES()), v => set("motion", v)), !s.image && Field.chips(L("Cor", "Color"), s.color, Object.entries(COLORS()), v => set("color", v)), range(L("Tamanho", "Size"), "size", 2, 60), range(L("Inclinação", "Tilt"), "turn", -180, 180),
          Field.check(L("Quem visita pode agarrá-la e atirá-la", "Visitors can grab it and throw it"), s.grab, on => set("grab", on)), Field.check(L("À frente do texto", "In front of the text"), s.front, on => set("front", on)),
          el("div", { className: "bar" }, button(L("Duplicar", "Duplicate"), () => { const { x, y, ...rest } = s; add(b, { ...rest, x: Math.min(96, x + 6), y: Math.min(96, y + 6) }); }), button(L("Tirar", "Remove"), () => { b.shapes.splice(App.shape, 1); if (!b.shapes.length) delete b.shapes; App.shape = null; again(); }, "danger"))),
        el("details", { className: "drawing", open: fields.open ?? !list.length, ontoggle: e => { fields.open = e.target.open; } }, el("summary", {}, L("Juntar uma forma", "Add a shape")), (() => { const grid = el("div", { className: "drawings" }, Object.entries(kinds).map(([kind, name]) => shapeButton(kind, name, () => add(b, { kind })))); grid.style.setProperty("--link", colors.link); return grid; })()),
        el("div", { className: "bar" }, button(L("Espalhar formas ao acaso", "Scatter random shapes"), () => scatter(b), "", { id: "scatter" }), button(L("Usar uma imagem", "Use an image"), async () => { const [image] = await askPictures(); if (image) add(b, { image, size: 14 }); })))
    ];
  }
  /** Mudou de sítio ou de tamanho, arrastada no site. */
  function moved({ block, index, x, y, size }) {
    const b = pageNow().blocks[block]; if (!b) return;
    if (App.tab !== "content" || App.block !== block) { App.block = block; App.tab = "content"; }
    App.shape = index; const s = own(b)[index]; if (!s) return;
    if (x !== undefined) Object.assign(s, { x, y }); if (size !== undefined) s.size = size;
    touch(); refresh();
  }
  return { panel, fields, moved };
})();
