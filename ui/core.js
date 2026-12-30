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

// ---------- desenhos: seguem as cores do site ----------
/** Ícones em linha, para os cartões. */
const ICONS = {
  coffee: '<path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 11h2a2.5 2.5 0 0 1 0 5h-2.2M8 6V3.5M12 6V3.5"/>',
  bread: '<path d="M5 20v-8.5A4 4 0 0 1 7 4h10a4 4 0 0 1 2 7.5V20zM9.5 9v3M14.5 9v3"/>',
  food: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-8M17 13c-2.5 0-3.5-2-3.5-5s1.5-5 3.5-5z"/>',
  cake: '<path d="M4 20v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7zM4 15.5c2 1.6 3.3 1.6 5.3 0s3.4 1.6 5.4 0 3.3 1.6 5.3 0M12 11V8M12 5.5V5"/>',
  drink: '<path d="M5 4h14l-7 8zM12 12v8M8 20h8"/>',
  leaf: '<path d="M5 19C4 10 9 4 20 4c.5 11-5 16-12 14M5 21c1-5 4-9 9-11"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  umbrella: '<path d="M3 11a9 7 0 0 1 18 0zM12 11v9M9 20h6M12 4V3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  place: '<path d="M12 21c-4.5-5-6.5-8-6.5-11a6.5 6.5 0 0 1 13 0c0 3-2 6-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  home: '<path d="M4 11.5 12 4l8 7.5M6 10v10h12V10M10 20v-5h4v5"/>',
  shop: '<path d="M4 9l1.5-5h13L20 9M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M5.5 12v8h13v-8"/>',
  bag: '<path d="M5.5 8h13l1 12h-15zM9 10.5V7a3 3 0 0 1 6 0v3.5"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  money: '<circle cx="12" cy="12" r="8.5"/><path d="M15 8.8a4.2 4.2 0 1 0 0 6.4M7.5 11h5M7.5 13.3h4.5"/>',
  gift: '<path d="M4 9h16v4H4zM5.5 13v7h13v-7M12 9v11M12 9C8 9 7 4 9.5 4S12 7 12 9c0-2 0-5 2.5-5S16 9 12 9z"/>',
  heart: '<path d="M12 20C5 15 3.5 12 3.5 9a4.3 4.3 0 0 1 8.5-1.3A4.3 4.3 0 0 1 20.5 9c0 3-1.5 6-8.5 11z"/>',
  star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"/>',
  spark: '<path d="M12 3c.7 6 3 8.3 9 9-6 .7-8.3 3-9 9-.7-6-3-8.3-9-9 6-.7 8.3-3 9-9z"/>',
  check: '<circle cx="12" cy="12" r="8.5"/><path d="m8 12.3 2.8 2.7L16 9.5"/>',
  shield: '<path d="M12 3.5 19 6v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2.2 2.2L15.3 10"/>',
  bolt: '<path d="M13 3 5.5 13.5H11L10 21l8-11h-5.5z"/>',
  people: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c0-3.5 2.3-5.5 5.5-5.5s5.5 2 5.5 5.5M15.5 6a3 3 0 0 1 0 5.2M17 14c2.2.600 3.5 2.3 3.5 5"/>',
  chat: '<path d="M4 5h16v11h-8l-4.5 4v-4H4zM8 9h8M8 12h5"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="m4 7 8 6 8-6"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 2.5 3.5 5 3.5 8.5s-.5 6-3.5 8.5c-3-2.5-3.5-5-3.5-8.5s.5-6 3.5-8.5z"/>',
  code: '<path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5M13.5 5l-3 14"/>',
  chart: '<path d="M4 20h16M7 16v-4M12 16V6M17 16V9"/>',
  tools: '<path d="M14.5 6.5a4 4 0 0 1 5-2.5L17 6.5 17.5 8l1.5.500L21.5 6a4 4 0 0 1-5.5 4.8L8 19a2.1 2.1 0 0 1-3-3l8.2-8a4 4 0 0 1 1.3-1.5z"/>',
  design: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.5 0 2-1 1.5-2.2-.6-1.5.300-2.8 2-2.8H18c1.7 0 2.5-1.3 2.5-3.5 0-4.7-3.8-8.5-8.5-8.5z"/><path d="M8 12h.01M10 8h.01M14.5 8h.01"/>',
  camera: '<path d="M4 7.5h4L9.5 5h5L16 7.5h4V19H4z"/><circle cx="12" cy="13" r="3.3"/>',
  music: '<path d="M9 17.5V5l10-1.5V16"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  game: '<path d="M7.5 7h9a5 5 0 0 1 4.8 6.5l-.8 2.7a2.3 2.3 0 0 1-4 .8L15 15H9l-1.5 2a2.3 2.3 0 0 1-4-.8l-.8-2.7A5 5 0 0 1 7.5 7zM8 9.5v3M6.5 11h3M16 11h.01"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/>',
  school: '<path d="m2.5 9.5 9.5-4.5 9.5 4.5-9.5 4.5zM6.5 11.5V16c3 2.5 8 2.5 11 0v-4.5M21.5 9.5V15"/>',
  health: '<path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z"/>',
  sport: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>',
  car: '<path d="M4 17v-4.5L6.5 7h11l2.5 5.5V17zM4 12.5h16M6 17v2M18 17v2M7.5 14.8h.01M16.5 14.8h.01"/>',
  paw: '<path d="M12 12c-3 0-5 2.8-5 5 0 1.8 1.5 2.5 2.8 2.2 1.5-.4 2.9-.4 4.4 0 1.3.300 2.8-.4 2.8-2.2 0-2.2-2-5-5-5z"/><path d="M6 10v.5M9.5 6v.8M14.5 6v.8M18 10v.5"/>',
  wifi: '<path d="M3 10c5.5-5 12.5-5 18 0M6 13.5c3.7-3.3 8.3-3.3 12 0M9 16.8c1.9-1.6 4.1-1.6 6 0M12 19.8h.01"/>'
};
/** Ilustrações, para a abertura e para os blocos com imagem ao lado. */
const ARTS = {
  cafe: '<circle cx="352" cy="92" r="58" style="fill:var(--spark)"/><path d="M196 60c-26 26 26 44 0 74M250 44c-26 26 26 44 0 74" style="fill:none;stroke:var(--link);stroke-width:13;stroke-linecap:round;stroke-linejoin:round"/><path d="M330 206h30a45 45 0 0 1 0 90h-44" style="fill:none;stroke:var(--link);stroke-width:17;stroke-linecap:round;stroke-linejoin:round"/><path d="M96 170h244v74a116 116 0 0 1-116 116h-12A116 116 0 0 1 96 244z" style="fill:var(--link)"/><path d="M118 192h200v18c-33 20-67-20-100 0s-67 20-100 0z" style="fill:var(--paper);opacity:.35"/><rect x="0" y="362" width="480" height="10" rx="5" style="fill:var(--link);opacity:.32"/>',
  food: '<circle cx="366" cy="86" r="50" style="fill:var(--spark)"/><path d="M80 250a160 140 0 0 1 320 0z" style="fill:var(--link)"/><path d="M130 226a112 96 0 0 1 70-76" style="fill:none;stroke:var(--paper);stroke-width:11;stroke-linecap:round;opacity:.5"/><circle cx="240" cy="98" r="15" style="fill:var(--link)"/><rect x="56" y="262" width="368" height="22" rx="11" style="fill:var(--link)"/><path d="M130 296h220l-26 66H156z" style="fill:var(--link);opacity:.32"/><rect x="0" y="362" width="480" height="10" rx="5" style="fill:var(--link);opacity:.32"/>',
  shop: '<circle cx="70" cy="92" r="42" style="fill:var(--spark)"/><path d="M96 180h288v182H96z" style="fill:var(--link);opacity:.32"/><path d="M118 74h244l46 92H72z" style="fill:var(--link)"/><path d="M72 166h84a42 34 0 0 1-84 0zM240 166h84a42 34 0 0 1-84 0z" style="fill:var(--link)"/><path d="M156 166h84a42 34 0 0 1-84 0zM324 166h84a42 34 0 0 1-84 0z" style="fill:var(--spark)"/><rect x="128" y="226" width="104" height="80" rx="6" style="fill:var(--paper)"/><rect x="268" y="226" width="84" height="136" rx="6" style="fill:var(--link)"/><circle cx="286" cy="298" r="6" style="fill:var(--paper)"/><rect x="0" y="362" width="480" height="10" rx="5" style="fill:var(--link);opacity:.32"/>',
  tech: '<circle cx="378" cy="82" r="46" style="fill:var(--spark)"/><rect x="92" y="96" width="296" height="206" rx="16" style="fill:var(--link)"/><rect x="110" y="114" width="260" height="170" rx="6" style="fill:var(--paper)"/><path d="m172 166-32 32 32 32M308 166l32 32-32 32" style="fill:none;stroke:var(--link);stroke-width:13;stroke-linecap:round;stroke-linejoin:round"/><path d="m258 152-36 92" style="fill:none;stroke:var(--spark);stroke-width:13;stroke-linecap:round"/><path d="M44 316h392l-22 46H66z" style="fill:var(--link);opacity:.32"/><rect x="196" y="316" width="88" height="14" rx="7" style="fill:var(--link)"/><rect x="0" y="362" width="480" height="10" rx="5" style="fill:var(--link);opacity:.32"/>',
  music: '<circle cx="376" cy="96" r="50" style="fill:var(--spark)"/><circle cx="206" cy="222" r="140" style="fill:var(--link)"/><circle cx="206" cy="222" r="104" style="fill:none;stroke:var(--paper);stroke-width:4;opacity:.45"/><circle cx="206" cy="222" r="76" style="fill:none;stroke:var(--paper);stroke-width:4;opacity:.45"/><circle cx="206" cy="222" r="42" style="fill:var(--spark)"/><circle cx="206" cy="222" r="9" style="fill:var(--paper)"/><path d="M414 168v112l-86 40" style="fill:none;stroke:var(--link);stroke-width:16;stroke-linecap:round;stroke-linejoin:round"/><rect x="0" y="362" width="480" height="10" rx="5" style="fill:var(--link);opacity:.32"/>',
  party: '<path d="M150 178v184M250 150v212M346 196v166" style="fill:none;stroke:var(--link);stroke-width:4;opacity:.5"/><ellipse cx="150" cy="122" rx="54" ry="64" style="fill:var(--link)"/><ellipse cx="250" cy="92" rx="54" ry="64" style="fill:var(--spark)"/><ellipse cx="346" cy="140" rx="54" ry="64" style="fill:var(--link);opacity:.32"/><path d="M150 182l-9 14h18zM250 152l-9 14h18zM346 200l-9 14h18z" style="fill:var(--link)"/><rect x="192" y="268" width="116" height="94" rx="6" style="fill:var(--link)"/><path d="M242 268h16v94h-16zM184 250h132v26H184z" style="fill:var(--spark)"/><path d="M58 70h16v16H58zM412 60h16v16h-16zM70 250h12v12H70zM420 258h12v12h-12z" style="fill:var(--link)"/><rect x="0" y="362" width="480" height="10" rx="5" style="fill:var(--link);opacity:.32"/>',
  nature: '<circle cx="366" cy="92" r="54" style="fill:var(--spark)"/><path d="M236 306V120" style="fill:none;stroke:var(--link);stroke-width:12;stroke-linecap:round;stroke-linejoin:round"/><path d="M236 170c-10-70 36-110 104-106 4 66-36 108-104 106zM236 240c10-66-34-106-110-104-2 66 40 106 110 104z" style="fill:var(--link)"/><path d="M236 282c10-48 54-74 118-66-6 52-52 78-118 66z" style="fill:var(--link);opacity:.32"/><path d="M158 296h156l-20 66H178z" style="fill:var(--link)"/><rect x="146" y="284" width="180" height="24" rx="8" style="fill:var(--spark)"/><rect x="0" y="362" width="480" height="10" rx="5" style="fill:var(--link);opacity:.32"/>',
  home: '<circle cx="396" cy="80" r="44" style="fill:var(--spark)"/><path d="M104 196h232v166H104z" style="fill:var(--link);opacity:.32"/><path d="M220 66 366 204H74z" style="fill:var(--link)"/><rect x="136" y="228" width="68" height="62" rx="5" style="fill:var(--spark)"/><path d="M170 228v62M136 259h68" style="fill:none;stroke:var(--paper);stroke-width:5"/><rect x="238" y="234" width="66" height="128" rx="5" style="fill:var(--link)"/><circle cx="291" cy="300" r="6" style="fill:var(--paper)"/><path d="M404 362V270" style="fill:none;stroke:var(--link);stroke-width:9;stroke-linecap:round;stroke-linejoin:round"/><circle cx="404" cy="244" r="44" style="fill:var(--link)"/><rect x="0" y="362" width="480" height="10" rx="5" style="fill:var(--link);opacity:.32"/>',
  travel: '<circle cx="342" cy="104" r="52" style="fill:var(--spark)"/><path d="M196 362 330 164l140 198z" style="fill:var(--link);opacity:.32"/><path d="M10 362 180 96l170 266z" style="fill:var(--link)"/><path d="m180 96 48 75-26 20-22-18-24 20-24-22z" style="fill:var(--paper);opacity:.85"/><path d="M52 92c22-16 40 0 40 0s22-12 36 2" style="fill:none;stroke:var(--link);stroke-width:8;stroke-linecap:round;stroke-linejoin:round"/><rect x="0" y="362" width="480" height="10" rx="5" style="fill:var(--link);opacity:.32"/>',
  photo: '<circle cx="82" cy="92" r="42" style="fill:var(--spark)"/><path d="M162 116 188 74h104l26 42" style="fill:var(--link)"/><rect x="66" y="112" width="348" height="230" rx="26" style="fill:var(--link)"/><circle cx="240" cy="228" r="86" style="fill:var(--paper)"/><circle cx="240" cy="228" r="64" style="fill:var(--link);opacity:.32"/><circle cx="240" cy="228" r="38" style="fill:var(--link)"/><circle cx="224" cy="212" r="11" style="fill:var(--paper)"/><rect x="338" y="142" width="46" height="24" rx="8" style="fill:var(--spark)"/><rect x="0" y="362" width="480" height="10" rx="5" style="fill:var(--link);opacity:.32"/>',
  book: '<circle cx="368" cy="82" r="48" style="fill:var(--spark)"/><path d="M240 142C196 106 130 98 62 110v220c68-12 134-4 178 32 44-36 110-44 178-32V110c-68-12-134-4-178 32z" style="fill:var(--link)"/><path d="M226 162c-38-24-86-30-140-26v164c54-4 102 4 140 24zM254 162c38-24 86-30 140-26v164c-54-4-102 4-140 24z" style="fill:var(--paper)"/><path d="M116 176c28 0 54 4 80 14M116 214c28 0 54 4 80 14M284 190c26-10 52-14 80-14M284 228c26-10 52-14 80-14" style="fill:none;stroke:var(--link);stroke-width:8;stroke-linecap:round;stroke-linejoin:round;opacity:.45"/><rect x="0" y="362" width="480" height="10" rx="5" style="fill:var(--link);opacity:.32"/>',
  sport: '<circle cx="372" cy="90" r="46" style="fill:var(--spark)"/><rect x="118" y="206" width="244" height="22" rx="11" style="fill:var(--link);opacity:.32"/><rect x="84" y="130" width="46" height="174" rx="16" style="fill:var(--link)"/><rect x="350" y="130" width="46" height="174" rx="16" style="fill:var(--link)"/><rect x="48" y="162" width="30" height="110" rx="12" style="fill:var(--spark)"/><rect x="402" y="162" width="30" height="110" rx="12" style="fill:var(--spark)"/><path d="M160 336h160" style="fill:none;stroke:var(--link);stroke-width:10;stroke-linecap:round;stroke-linejoin:round;opacity:.4"/><rect x="0" y="362" width="480" height="10" rx="5" style="fill:var(--link);opacity:.32"/>',
  tools: '<circle cx="96" cy="96" r="46" style="fill:var(--spark)"/><path d="M186 170v-26a26 26 0 0 1 26-26h56a26 26 0 0 1 26 26v26" style="fill:none;stroke:var(--link);stroke-width:17;stroke-linecap:round;stroke-linejoin:round"/><rect x="82" y="166" width="316" height="196" rx="18" style="fill:var(--link)"/><path d="M82 236h316" style="fill:none;stroke:var(--paper);stroke-width:8;opacity:.6"/><rect x="212" y="214" width="56" height="48" rx="8" style="fill:var(--spark)"/><rect x="0" y="362" width="480" height="10" rx="5" style="fill:var(--link);opacity:.32"/>',
  shapes: '<circle cx="166" cy="146" r="96" style="fill:var(--link)"/><rect x="232" y="176" width="186" height="186" rx="18" style="fill:var(--link);opacity:.32"/><path d="M62 362 164 214l102 148z" style="fill:var(--spark)"/><circle cx="372" cy="98" r="40" style="fill:var(--spark)"/><path d="M282 268h88M282 304h56" style="fill:none;stroke:var(--link);stroke-width:12;stroke-linecap:round;stroke-linejoin:round"/><rect x="0" y="362" width="480" height="10" rx="5" style="fill:var(--link);opacity:.32"/>',
  game: '<circle cx="388" cy="84" r="46" style="fill:var(--spark)"/><path d="M146 128h188a96 96 0 0 1 94 114l-12 62a42 42 0 0 1-76 14l-34-46H174l-34 46a42 42 0 0 1-76-14l-12-62a96 96 0 0 1 94-114z" style="fill:var(--link)"/><path d="M146 168v64M114 200h64" style="fill:none;stroke:var(--paper);stroke-width:18;stroke-linecap:round"/><circle cx="318" cy="220" r="15" style="fill:var(--spark)"/><circle cx="352" cy="180" r="15" style="fill:var(--spark)"/><rect x="0" y="362" width="480" height="10" rx="5" style="fill:var(--link);opacity:.32"/>'
};
const drawIcon = name => Object.hasOwn(ICONS, name ?? "") ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>` : "";
const drawArt = name => Object.hasOwn(ARTS, name ?? "") ? `<svg viewBox="0 0 480 400">${ARTS[name]}</svg>` : "";

// ---------- cores ----------
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, part) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * part).toString(16).padStart(2, "0")).join("");
const light = hex => { const [r, g, b] = rgb(hex).map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [light(a), light(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** A mesma cor, puxada para a do texto só até se ler bem em cima do fundo. */
const readable = (color, bg, ink, least = 4.5) => { let part = 0; while (part < 1 && contrast(mix(color, ink, part), bg) < least) part += 0.05; return mix(color, ink, Math.min(1, part)); };
const best = (bg, ...colors) => colors.reduce((a, b) => contrast(b, bg) > contrast(a, bg) ? b : a);

const styleOf = site => { const look = LOOKS[site.look] ?? LOOKS.estudio; return { ...look, ...site.style, dark: { ...look.dark, ...(site.style?.spark && { spark: site.style.spark }), ...(site.style?.bg && { bg: mix(site.style.bg, "#0b0d12", 0.88) }), ...(site.style?.ink && { ink: mix(site.style.ink, "#ffffff", 0.9) }), ...(site.style?.accent && { accent: site.style.accent }), ...site.style?.dark } }; };
/** As cores todas. Chegam três; spark é a segunda cor, e tint o fundo suave. Acerta-as para os textos se lerem sempre. */
function colors({ bg, ink, accent, spark: second, tint: soft }) {
  const text = contrast(ink, bg) >= 7 ? ink : best(bg, "#000000", "#ffffff"), soften = part => light(bg) < 0.2 ? mix(bg, text, part * 0.8) : mix(bg, accent, part), tint = (soft ? [0, 0.3, 0.6, 0.8].map(part => mix(soft, bg, part)) : [0.1, 0.06, 0.03].map(soften)).find(c => contrast(text, c) >= 4.5) ?? bg, both = color => { for (let part = 0; part < 1; part += 0.05) { const c = mix(color, text, part); if (contrast(c, bg) >= 4.5 && contrast(c, tint) >= 4.5) return c; } return text; }, strong = contrast(accent, bg) < 1.3 ? text : accent, onStrong = best(strong, bg, text, "#ffffff", "#000000");
  const far = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])), spark = second ?? ["#f2b544", "#2f9e8f", "#e4572e", "#3d6fd6"].find(c => far(c, bg) > 110 && far(c, both(accent)) > 110) ?? text; // a segunda cor dos desenhos
  return { bg, paper: bg, spark, ink: text, soft: both(mix(text, bg, 0.3)), line: mix(bg, text, 0.2), tint, link: both(accent), strong, "on-strong": onStrong, "strong-line": mix(strong, onStrong, 0.35) };
}
/** O CSS das cores e das letras. fonts é a pasta das letras. */
function theme(site, fonts = "fonts/", at = file => fonts + file.slice(6)) {
  const s = styleOf(site), vars = c => Object.entries(colors(c)).map(([k, v]) => `--${k}: ${v};`).join(" "), used = [...new Set([s.heading, s.body])].filter(f => FONTS[f] && f !== "system"), own = (site.fonts ?? []).filter(f => f.id === s.heading || f.id === s.body);
  const family = f => { const mine = own.find(o => o.id === f), font = FONTS[f] ?? FONTS.system; if (mine) return `"own-${mine.id}", system-ui, sans-serif`; return (f === "system" ? "" : `"${font.family}", `) + (font.serif ? "Georgia, serif" : "system-ui, sans-serif"); };
  const LATIN = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD", MORE = "U+0100-0130, U+0132-0151, U+0154-02BA, U+1E00-1E9F, U+1EF2-1EFF, U+20A0-20AB, U+20AD-20C0";
  const faces = used.flatMap(f => [["latin", LATIN], ["latin-ext", MORE]].map(([part, range]) => `@font-face { font-family: "${FONTS[f].family}"; font-weight: ${FONTS[f].weights};${FONTS[f].stretch ? ` font-stretch: ${FONTS[f].stretch};` : ""} font-display: swap; src: url("${fonts}${f}-${part}.woff2") format("woff2"); unicode-range: ${range}; }`));
  const FORMATS = { woff2: "woff2", woff: "woff", ttf: "truetype", otf: "opentype" };
  faces.push(...own.map(f => `@font-face { font-family: "own-${f.id}"; font-weight: 100 900; font-display: swap; src: url("${at(f.file)}") format("${FORMATS[f.file.split(".").pop().toLowerCase()] ?? "woff2"}"); }`)); // as letras da pessoa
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

// ---------- movimento e formas ----------
/** Como os blocos aparecem ao chegar a eles. */
const MOTIONS = ["none", "fade", "rise", "slide", "zoom", "pop"];
const motionOf = (site, b) => { const m = b.motion ?? site.motion; return MOTIONS.includes(m) && m !== "none" ? m : undefined; };
/** Formas soltas, num quadrado de 100 por 100. Usam a cor que lhes derem. */
const SHAPES = {
  circle: '<circle cx="50" cy="50" r="48"/>', ring: '<circle cx="50" cy="50" r="39" fill="none" stroke="currentColor" stroke-width="18"/>', square: '<rect x="6" y="6" width="88" height="88" rx="14"/>', triangle: '<path d="M50 9 95 88H5z" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/>',
  half: '<path d="M2 74a48 48 0 0 1 96 0z"/>', blob: '<path d="M52 3c22-3 42 12 45 35s-7 32-18 45-32 19-52 10S0 63 4 43 28 6 52 3z"/>', star: '<path d="m50 3 13.5 31 33.5 3-25.5 22 8 33L50 74.5 20.5 92l8-33L3 37l33.5-3z" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>', spark: '<path d="M50 0c5 33 17 45 50 50-33 5-45 17-50 50-5-33-17-45-50-50 33-5 45-17 50-50z"/>',
  flower: '<circle cx="50" cy="24" r="22"/><circle cx="75" cy="42" r="22"/><circle cx="65" cy="72" r="22"/><circle cx="35" cy="72" r="22"/><circle cx="25" cy="42" r="22"/><circle cx="50" cy="51" r="20"/>', heart: '<path d="M50 92C16 66 3 49 3 30 3 14 15 5 28 5c9 0 17 5 22 13C55 10 63 5 72 5c13 0 25 9 25 25 0 19-13 36-47 62z"/>', cross: '<path d="M36 5h28v31h31v28H64v31H36V64H5V36h31z"/>',
  dots: Array.from({ length: 16 }, (_, i) => `<circle cx="${11 + i % 4 * 26}" cy="${11 + (i >> 2) * 26}" r="7"/>`).join(""), wave: '<path d="M5 58c15-34 30-34 45 0s30 34 45 0" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"/>', zigzag: '<path d="m6 64 18-28 18 28 18-28 18 28 16-26" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>', rainbow: '<g fill="none" stroke="currentColor" stroke-width="10"><path d="M7 78a43 43 0 0 1 86 0"/><path d="M25 78a25 25 0 0 1 50 0" opacity=".6"/></g><path d="M41 78a9 9 0 0 1 18 0z"/>'
};
const SHAPE_MOVES = ["none", "float", "sway", "spin", "pulse", "bounce", "drift", "follow", "scroll"], SHAPE_COLORS = { accent: "var(--link)", spark: "var(--spark)", soft: "color-mix(in srgb, var(--link) 26%, var(--paper))", ink: "var(--ink)" };
const PLACES = [[91, 20, 15], [1, 97, 11], [80, 92, 8], [9, 5, 6], [57, 7, 6], [97, 60, 9], [34, 92, 7], [47, 96, 4]], NEXT = ["float", "sway", "pulse", "spin", "drift"], TINTS = ["spark", "soft", "accent"];
/** As formas de um bloco, com tudo preenchido. Pode-se escrever só o nome de cada uma. */
const shapesOf = b => (Array.isArray(b.shapes) ? b.shapes : []).map((s, i) => { const [x, y, size] = PLACES[i % PLACES.length]; return { x, y, size, color: TINTS[i % 3], motion: NEXT[i % 5], turn: 0, ...(typeof s === "string" ? { kind: s } : s) }; }).filter(s => s.image || Object.hasOwn(SHAPES, s.kind ?? ""));
/** O que cada uma leva na página. */
const drawShapes = (v, b) => shapesOf(b).map((s, i) => ({ class: `shape ${SHAPE_MOVES.includes(s.motion) && s.motion !== "none" ? s.motion : "still"}${s.front ? " front" : ""}`, grab: s.grab ? "" : undefined,
  style: { left: `${+s.x}%`, top: `${+s.y}%`, color: SHAPE_COLORS[s.color] ?? (/^#[0-9a-f]{6}$/i.test(s.color) ? s.color : SHAPE_COLORS.accent), "--s": `${+s.size}`, "--turn": `${+s.turn}deg`, "--n": `${i}` }, html: s.image ? `<img src="${escape(v.src(s.image))}" alt="" draggable="false">` : `<svg viewBox="0 0 100 100" fill="currentColor">${SHAPES[s.kind]}</svg>` }));
const styleText = style => Object.entries(style).map(([k, x]) => `${k}: ${x};`).join(" ");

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
    if (inside && !target) return "#";
    if (inside) { const place = inside[2] && target.blocks?.some(b => b.id === inside[2]?.slice(1)) ? inside[2] : ""; return place && target === page ? place : to(fileOf(site, target, lang)) + place; } // na mesma página desliza, sem a abrir outra vez
    if (/^[^\s@/:]+@[^\s@/]+\.[^\s@/]+$/.test(url)) return `mailto:${url}`;
    if (/^(www\.|[\w-]+(\.[\w-]+)*\.(com|org|net|io|dev|app|pt|eu|br|es|fr|de|it|nl|pl|uk|me|gg|tv|co)(\/|$))/i.test(url)) return `https://${url}`;
    return /^(?!\.\.?\/)[\w.-]+(\/[^\s:]*|\.html?([?#]\S*)?)$/.test(url) ? to(url) : safe(url); // um ficheiro ou uma pasta do próprio projeto: na versão noutra língua fica um degrau acima
  };
  const rich = text => richText(t(text), href), src = file => /^(https?:|data:|blob:)/.test(file) ? file : to(file);
  const size = file => { const [width, height] = site.sizes?.[file] ?? []; return width ? { width, height } : {}; };
  const link = b => ({ text: t(b.text) || String(b.url ?? "").replace(/^(https?:\/\/|mailto:)/, ""), href: href(b.url) });
  const links = list => (list ?? []).filter(b => b.url || t(b.text)).map(link);
  const menu = (site.pages.length > 1 ? site.pages.map(p => ({ text: t(p.title), href: to(fileOf(site, p, lang)), current: p === page })) : page.blocks.filter(b => b.menu && b.id).map(b => ({ text: t(b.menu) || t(b.title), href: `#${b.id}`, current: false }))).filter(m => m.text);
  const languages = site.languages.length > 1 ? site.languages.map(code => ({ code, name: WORDS[code]?.name ?? code, href: to(fileOf(site, page, code)), current: code === lang })) : [];
  return { site, page, lang, root, words, t, href, rich, src, size, link, links, menu, languages, home: to(fileOf(site, site.pages[0], lang)), logo: site.logo ? src(site.logo) : "", look: LOOKS[site.look] ? site.look : "estudio", toggle: styleOf(site).mode === "auto" };
}
/** A classe de um bloco. */
const blockClass = (b, i) => ["block", b.type, `tone-${b.tone ?? "plain"}`, ...(b.layout ? [`${b.type}-${b.layout}`] : []), ...(i === 0 ? ["first"] : []), ...(Array.isArray(b.shapes) && b.shapes.length ? ["shaped"] : [])].join(" ");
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
  return { LOOKS, FONTS, WORDS, ICONS, ARTS, drawIcon, drawArt, escape, MOTIONS, motionOf, SHAPES, SHAPE_MOVES, SHAPE_COLORS, shapesOf, drawShapes, styleText, contrast, colors, styleOf, theme, fontFiles, richText, fileOf, allPages, view, blockClass, videoOf, icon, boot, head };
})();
