"use strict";
// A mesa onde está o site veste-se com as cores dele. Quando mudam, a cor nova espalha-se a partir do sítio onde se carregou.
const Desk = (() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let now = "", at = null;
  addEventListener("pointerdown", event => { at = [event.clientX, event.clientY]; }, true);
  const address = name => String(name ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "site";
  function layer(a, b) { const box = el("div", { className: "desk", "aria-hidden": "true" }, el("i"), el("i"), el("i")); box.style.setProperty("--a", a); box.style.setProperty("--b", b); return box; }
  function draw() {
    if (!Site()) return;
    const look = Core.styleOf(Site()), c = Core.colors(look), next = `${c.strong},${c.spark}`, desk = $("look");
    desk.querySelector(".window").dataset.address = address(read(Site().name));
    if (next === now) return;
    const first = !now, fresh = layer(c.strong, c.spark), old = [...desk.querySelectorAll(".desk")];
    now = next; desk.prepend(fresh);
    if (old.length) old.at(-1).after(fresh); // por cima da anterior
    if (first || calm.matches) return old.forEach(o => o.remove());
    const r = desk.getBoundingClientRect(), [x, y] = at ?? [r.left + r.width / 2, r.top];
    fresh.animate([{ clipPath: `circle(0 at ${x - r.left}px ${y - r.top}px)` }, { clipPath: `circle(${Math.hypot(r.width, r.height) * 1.5}px at ${x - r.left}px ${y - r.top}px)` }], { duration: 750, easing: "cubic-bezier(.4, 0, .2, 1)" }).finished.then(() => old.forEach(o => o.remove()), () => {});
  }
  return { draw };
})();
