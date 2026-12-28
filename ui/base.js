"use strict";
// O que toda a interface usa: textos em várias línguas, estado, desfazer e campos.
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) if (value !== undefined && value !== false) key in node && key !== "list" ? node[key] = value : node.setAttribute(key, value);
  node.append(...children.flat(3).filter(c => c !== null && c !== undefined && c !== false && c !== ""));
  return node;
};
let lang = "pt";
/** Um texto da interface. As outras línguas estão em lang.js. */
const L = (pt, en, vars) => textIn(lang, pt, en, vars);
const button = (text, onclick, className = "", props = {}) => el("button", { type: "button", onclick, className, ...props }, text);

/** site é o que se está a fazer; files diz onde está cada imagem da pessoa: { "images/foto.png": ficheiro }. */
const App = { site: null, files: {}, themes: [], tab: "content", page: 0, block: null, shape: null, lang: "pt", phone: false, past: [], future: [], last: "" };
const Site = () => App.site;
const pageNow = () => Site().pages[App.page = Math.min(App.page, Site().pages.length - 1)];
const mainLang = () => Site().languages[0];
/** O texto numa língua, ou na principal se faltar. */
const read = (value, code = App.lang) => value === undefined || value === null ? "" : typeof value === "object" ? value[code] || value[mainLang()] || "" : String(value);
const languageName = code => Core.WORDS[code].name;

// ---------- desfazer ----------
const snapshot = () => JSON.stringify({ site: Site(), files: App.files });
let settling = 0, saving = 0;
/** Chama-se depois de qualquer mudança. Mudanças seguidas, como escrever, contam como uma. */
function touch() { clearTimeout(settling); settling = setTimeout(settle, 400); Preview.draw(); buttons(); drawBar(); }
function settle() {
  clearTimeout(settling);
  const now = snapshot();
  if (now === App.last) return;
  App.past.push(App.last); App.past.splice(0, App.past.length - 100);
  App.future = []; App.last = now;
  buttons(); save();
}
function restore(text) { Object.assign(App, JSON.parse(text)); App.last = text; if (!Site().languages.includes(App.lang)) App.lang = mainLang(); if (App.block !== null && App.block >= pageNow().blocks.length) App.block = null; App.shape = null; save(); refresh(); }
function undo() { settle(); if (App.past.length) { App.future.push(App.last); restore(App.past.pop()); } }
function redo() { settle(); if (App.future.length) { App.past.push(App.last); restore(App.future.pop()); } }
const draftOf = () => JSON.stringify({ site: Site(), files: App.files, themes: App.themes, seen: Tutorial.seen });
function save() { clearTimeout(saving); saving = setTimeout(() => easytp.save(draftOf()), 1000); }
const buttons = () => { $("undo").disabled = !App.past.length && snapshot() === App.last; $("redo").disabled = !App.future.length; };
const notice = (text, time = 6000) => { $("notice").textContent = text; clearTimeout(notice.timer); notice.timer = setTimeout(() => { $("notice").textContent = ""; }, time); };

// ---------- campos ----------
const Field = {
  /** Um texto na língua que se está a ver. Com várias línguas, guarda um por cada. */
  words(label, target, key, { long = false, tall = false, hint, after } = {}) {
    const code = App.lang, main = mainLang(), many = Site().languages.length > 1, own = typeof target[key] === "object" && target[key] ? target[key][code] ?? "" : code === main || !target[key] ? target[key] ?? "" : "";
    const input = el(long || tall ? "textarea" : "input", { ...(tall ? { rows: 2 } : long ? { rows: Math.min(9, Math.max(3, String(own || read(target[key])).split("\n").length + 1)) } : { type: "text" }), value: own, placeholder: own ? "" : read(target[key]), lang: code });
    input.addEventListener("input", () => {
      if (tall) input.value = input.value.replace(/\n/g, " ");
      if (!many) target[key] = input.value;
      else { const before = typeof target[key] === "object" && target[key] ? target[key] : target[key] ? { [main]: target[key] } : {}; target[key] = { ...before, [code]: input.value }; }
      wrap.classList.toggle("missing", lacks()); touch(); after?.();
    });
    const lacks = () => many && code !== main && typeof target[key] === "object" && Boolean(target[key]?.[main]?.trim()) && !target[key]?.[code]?.trim();
    const wrap = el("label", { className: `field${lacks() ? " missing" : ""}` }, el("span", {}, label, many && el("em", { title: languageName(code) }, code.toUpperCase())), input, hint && el("small", {}, hint));
    return wrap;
  },
  text(label, target, key, { placeholder = "", type = "text", hint, after } = {}) {
    const input = el("input", { type, value: target[key] ?? "", placeholder, spellcheck: false });
    input.addEventListener("input", () => { target[key] = input.value.trim(); touch(); after?.(); });
    return el("label", { className: "field" }, el("span", {}, label), input, hint && el("small", {}, hint));
  },
  /** options: [[valor, texto]] */
  select(label, value, options, change) {
    const input = el("select", {}, options.map(([v, text]) => el("option", { value: v }, text)));
    input.value = value; input.addEventListener("input", () => change(input.value));
    return el("label", { className: "field" }, el("span", {}, label), input);
  },
  check(label, value, change, hint) {
    const input = el("input", { type: "checkbox", checked: Boolean(value) });
    input.addEventListener("input", () => change(input.checked));
    return el("label", { className: "check" }, input, el("span", {}, label, hint && el("small", {}, hint)));
  },
  chips(label, value, options, change) { // poucas escolhas, todas à vista
    return el("fieldset", { className: "chips" }, el("legend", {}, label), options.map(([v, text]) => button(text, () => change(v), "", { "aria-pressed": String(v === value) })));
  }
};

// ---------- imagens da pessoa ----------
const PICTURES = [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"];
/** O endereço de uma imagem para a mostrar aqui. */
const urlOf = name => App.files[name] ? new URL(easytp.url(App.files[name]), document.baseURI).href : Object.hasOwn(Model.SIZES, name) ? new URL(name, document.baseURI).href : name;
const sizeOf = url => new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve([img.naturalWidth, img.naturalHeight]); img.onerror = reject; img.src = url; });
/** Pede um vídeo. Vai inteiro no projeto, e o GitHub não aceita ficheiros com mais de 100 MB. */
async function askVideo() {
  const out = [];
  for (const { file, name } of await easytp.pick([".mp4", ".webm"])) {
    const dot = name.lastIndexOf("."), id = Object.keys(App.files).find(k => App.files[k] === file) ?? `videos/${Model.slug(name.slice(0, dot), Object.keys(App.files).map(n => n.replace(/^videos\/|\.\w+$/g, "")))}${name.slice(dot).toLowerCase()}`;
    App.files[id] = file; out.push(id);
    notice(L("O vídeo vai dentro do site. Se tiver mais de 100 MB, o GitHub não o aceita: põe-no antes no YouTube.", "The video ships inside the site. If it's over 100 MB, GitHub won't take it: put it on YouTube instead."));
  }
  return out;
}
/** Pede imagens e devolve os nomes que ficam no site. */
async function askPictures(multiple = false) {
  const out = [];
  for (const { file, name } of await easytp.pick(PICTURES, multiple)) {
    let id = Object.keys(App.files).find(k => App.files[k] === file);
    if (!id) {
      const dot = name.lastIndexOf("."), taken = [...Object.keys(App.files), ...Object.keys(Model.SIZES)].map(n => n.replace(/^images\/|\.\w+$/g, ""));
      id = `images/${Model.slug(name.slice(0, dot), taken)}${name.slice(dot).toLowerCase()}`;
    }
    try {
      const size = await sizeOf(new URL(easytp.url(file), document.baseURI).href);
      App.files[id] = file; if (size[0]) Site().sizes[id] = size; out.push(id);
      if (size[0] * size[1] > 12e6) notice(L("{name} é muito grande e vai demorar a abrir. Experimenta uma com 2000 pontos de largura.", "{name} is very large and will be slow to open. Try one that is 2000 pixels wide.", { name }));
    } catch { notice(L("Não consegui abrir {name}. Usa PNG, JPG, WebP, GIF ou SVG.", "I couldn't open {name}. Use PNG, JPG, WebP, GIF or SVG.", { name })); }
  }
  return out;
}
