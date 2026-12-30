"use strict";
// Começa um site a partir de um desenho. Quem lê a imagem é o Rabisco (drawing/), que só se carrega quando faz falta, e quem faz os blocos é drawn.js.
const Sketch = (() => {
  const PARTS = ["weights-1", "weights-2", "letters", "words", "reader"], NS = "http://www.w3.org/2000/svg", PENS = ["#d8412f", "#1f77b4", "#2f8f4e", "#b8640a", "#7d4fb5", "#c43d84", "#14808a", "#6b6f12"];
  let ready = null;
  const load = () => ready ??= PARTS.reduce((before, name) => before.then(() => new Promise((ok, no) => document.head.append(el("script", { src: `drawing/${name}.js`, onload: ok, onerror: () => { ready = null; no(new Error(name)); } })))), Promise.resolve());
  const KINDS = () => ({ menu: L("Menu", "Menu"), hero: L("Título de abertura", "Opening title"), text: L("Texto", "Text"), image: L("Imagem", "Picture"), button: L("Botão", "Button"), cards: L("Cartões", "Cards"), gallery: L("Galeria", "Gallery"), video: L("Vídeo", "Video"), numbers: L("Números", "Numbers"), timeline: L("Programa", "Timeline"), quote: L("Citação", "Quote"), faq: L("Perguntas", "Questions"), contact: L("Contacto", "Contact"), footer: L("Rodapé", "Footer"), say: L("Um texto meu", "My own text"), box: L("Uma caixa", "A box") });
  async function see(url) {
    const img = new Image(); img.src = url; await img.decode(); const z = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight)), c = el("canvas", { width: Math.round(img.naturalWidth * z), height: Math.round(img.naturalHeight * z) }), g = c.getContext("2d", { willReadFrequently: true });
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); url = Reader.upright(c, url); return { ...Reader.read(g.getImageData(0, 0, c.width, c.height), { words: Words.all }), url };
  }
  /** Pede o desenho, mostra o que percebeu dele e abre o site. Devolve se ficou aberto. */
  async function open(name, given) { // given é um desenho já lido no Rabisco: { url, result }
    const [file] = given ? [{}] : await easytp.pick([".png", ".jpg", ".jpeg", ".webp"]); if (!file) return false;
    notice(L("A olhar para o desenho...", "Looking at the drawing..."), 30000); await new Promise(r => setTimeout(r, 60)); const url = given?.url ?? new URL(easytp.url(file.file), document.baseURI).href; let result;
    try { await load(); result = given ? { ...given.result, url } : await see(url); } catch { notice(L("Não consegui abrir esta imagem. Usa PNG, JPG ou WebP.", "I couldn't open this picture. Use PNG, JPG or WebP.")); return false; }
    const as = {}, make = () => Drawn.build(result, { lang, as, name }); let made = make();
    if (!made) { notice(L("Não encontrei nenhuma caixa neste desenho. Experimenta uma imagem com mais luz, ou com traços mais fortes.", "I found no boxes in this drawing. Try a picture with more light, or stronger lines."), 9000); return false; }
    notice(""); const names = made.names, pen = n => PENS[names.findIndex(x => x.name === n) % PENS.length], node = (tag, props) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(props)) n.setAttribute(k, v); return n; };
    const picture = node("svg", { viewBox: `0 0 ${result.width} ${result.height}`, role: "img", "aria-label": L("O desenho", "The drawing") }); picture.append(node("image", { width: result.width, height: result.height, href: result.url }));
    const draw = () => { picture.querySelectorAll("rect").forEach(r => r.remove()); for (const { name, kind, at } of names) for (const [x, y, w, h] of at) picture.append(node("rect", { x, y, width: w, height: h, rx: result.width / 150, fill: "none", stroke: pen(name), "stroke-width": as[name] === "" ? 1 : 4, "stroke-dasharray": as[name] === "" ? "5 5" : "none", "vector-effect": "non-scaling-stroke" })); };
    const rows = names.map(({ name, label, kind, at }) => { const own = L("Caixa sem nome", "Box with no name"), pick = el("select", { "aria-label": label || own, onchange: () => { as[name] = pick.value; draw(); } }, Object.entries(KINDS()).map(([k, text]) => el("option", { value: k }, text)), el("option", { value: "" }, L("Não conta", "Doesn't count"))), row = el("label", { className: "sketch-row" }, el("span", {}, `${label || own}${at.length > 1 ? ` × ${at.length}` : ""}`), pick); pick.value = kind; row.style.setProperty("--pen", pen(name)); return row; });
    return new Promise(resolve => {
      const dialog = el("dialog", { className: "wide sketch" }, el("form", { method: "dialog" }, el("h2", {}, L("Foi isto que percebi", "This is what I understood")), el("div", { className: "sketch-work" }, picture, el("div", { className: "sketch-side" }, el("p", { className: "hint" }, L("Muda o que não estiver certo. Os textos escrevem-se depois.", "Change whatever isn't right. You write the texts afterwards.")), rows)), el("div", { className: "bar" }, el("button", { value: "ok", className: "main" }, L("Fazer o site", "Make the site")), el("button", { value: "" }, L("Cancelar", "Cancel")))));
      dialog.addEventListener("close", () => { dialog.remove(); if (dialog.returnValue !== "ok") return resolve(false); made = make(); if (!made) { notice(L("Assim não sobra nada para pôr no site.", "That leaves nothing to put on the site.")); return resolve(false); } globalThis.open(Model.fill({ ...made.site, sizes: Object.fromEntries(Object.entries(Model.SIZES).filter(([f]) => JSON.stringify(made.site).includes(f))) })); save(); resolve(true); });
      draw(); document.body.append(dialog); dialog.showModal();
    });
  }
  return { open };
})();
