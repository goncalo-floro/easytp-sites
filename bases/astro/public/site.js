// O que a página faz depois de abrir: mudar de tema, lembrar a língua escolhida e contar as visitas.
(() => {
  const root = document.documentElement, remember = (key, value) => { try { localStorage.setItem(key, value); } catch { /* sem memória */ } };
  document.addEventListener("click", event => {
    if (event.target.closest("[data-theme-button]")) {
      const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
      root.dataset.theme = dark ? "light" : "dark";
      remember("theme", root.dataset.theme);
    }
    const language = event.target.closest("[data-language]");
    if (language) remember("site-language", language.dataset.language);
  });

  // As visitas: cada pessoa conta uma vez por dia. No computador de quem o faz, não conta.
  async function count(place) {
    if (!/^https?:$/.test(location.protocol) || /^(localhost|127\.|\[::1\])/.test(location.hostname)) return;
    const key = place.dataset.visits, today = new Date().toDateString();
    let last = "";
    try { last = localStorage.getItem(`visit-${key}`); } catch { /* conta na mesma */ }
    const answer = await fetch(`https://abacus.jasoncameron.dev/${last === today ? "get" : "hit"}/easytp-sites/${encodeURIComponent(key)}`);
    if (!answer.ok) return;
    const { value } = await answer.json();
    remember(`visit-${key}`, today);
    place.textContent = (value === 1 ? place.dataset.one : place.dataset.many).replace("{n}", new Intl.NumberFormat(root.lang).format(value));
    place.hidden = false;
  }
  let tries = 0;
  (function look() { // com React e Vue, a página só aparece um instante depois
    const place = document.querySelector("[data-visits]");
    if (place) count(place).catch(() => {}); else if (tries++ < 50) setTimeout(look, 100);
  })();
})();
