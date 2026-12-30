# Guia para quem mexe neste site com uma IA

O conteúdo está todo em `site.json`: páginas, blocos, textos em cada língua, cores e letras. **Quase tudo se faz só aí.** O formato está no `GUIDE.md` de https://github.com/goncalo-floro/easytp-sites.

```bash
npx -y github:goncalo-floro/easytp-sites check site.json   # diz o que está mal e o que falta traduzir
npx -y github:goncalo-floro/easytp-sites style . --font Letra.ttf --shuffle   # letra, logótipo, cores e temas: ver help style
npx -y github:goncalo-floro/easytp-sites update .            # volta a escrever as páginas a partir do site.json
```

Os `.html` e o `styles.css` são escritos pelo `update`: não os mudes à mão. As imagens ficam em `images/`.

Depois de uma mudança, `node web-tests/run.mjs` diz em poucas linhas o que ficou mal em qualquer página: não é preciso abrir o site nem escrever testes para isso. Se o site tiver regras próprias, escrevem-se em `web-tests/tests.json`, como diz o `web-tests/AGENTS.md`.
