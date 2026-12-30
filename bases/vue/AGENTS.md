# Guia para quem mexe neste site com uma IA

O conteúdo está todo em `src/site.json`: páginas, blocos, textos em cada língua, cores e letras. **Quase tudo se faz só aí.** O formato está no `GUIDE.md` de https://github.com/goncalo-floro/easytp-sites.

```bash
npx -y github:goncalo-floro/easytp-sites check src/site.json   # diz o que está mal e o que falta traduzir
npx -y github:goncalo-floro/easytp-sites style . --font Letra.ttf --shuffle   # letra, logótipo, cores e temas: ver help style
npm run build                                                 # tem de acabar sem erros
```

| Para mudar | Abre só |
|---|---|
| Textos, páginas, línguas, cores | `src/site.json` |
| Um bloco | `src/blocks/Nome.vue`. Um tipo novo junta-se em `src/blocks/index.js` |
| Cabeçalho e rodapé | `src/Page.vue` |
| Aspeto | `src/styles.css`, com as variáveis do tema: `--bg`, `--ink`, `--soft`, `--line`, `--tint`, `--link`, `--strong`, `--on-strong` |
| Imagens e letras | `public/images/` e `public/fonts/` |

Cada bloco recebe `v` (textos e ligações: `v.t(texto)`, `v.rich(texto)`, `v.href(url)`, `v.src(imagem)`), `b` (o bloco em `site.json`) e `i` (a posição). Não costuma ser preciso ler `src/lib.js`. As páginas `.html` da raiz e o `src/theme.css` são escritos pelo `pages.js`: não os mudes.

Depois de uma mudança, `node web-tests/run.mjs` diz em poucas linhas o que ficou mal em qualquer página: não é preciso abrir o site nem escrever testes para isso. Se o site tiver regras próprias, escrevem-se em `web-tests/tests.json`, como diz o `web-tests/AGENTS.md`.
