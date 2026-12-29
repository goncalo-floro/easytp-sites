# {{nome}}

Um site feito com a ferramenta [Sites](https://github.com/goncalo-floro/easytp-sites), em HTML simples.

## Ver

Abre o `index.html` com dois cliques.

## Mudar

Volta a abrir o `site.json` na ferramenta **Sites**, em **Abrir ou recomeçar**, muda o que quiseres e exporta outra vez. Também podes mexer nos `.html` e no `styles.css` à mão, mas exportar de novo faz ficheiros novos.

## Publicar no GitHub Pages

1. Cria um repositório no GitHub e envia para lá esta pasta, no ramo `main`.
2. Nele, abre **Settings > Pages** e escolhe **GitHub Actions** em **Source**.
3. Abre **Actions > Publicar** e carrega em **Run workflow**. A partir daí, publica-se sozinho sempre que envias uma mudança.

Se o repositório se chamar `o-teu-nome.github.io`, o endereço é esse mesmo. Senão, é `o-teu-nome.github.io/repositorio`.

## Testes

A cada mudança que envias, o GitHub abre o site no Chrome, no Firefox e no motor do Safari, e diz em **Actions** se há ligações partidas, erros, textos que mal se leem ou coisas que não cabem num telemóvel. No computador é `node web-tests/run.mjs`. Se não os quiseres, apaga a pasta `web-tests` e o ficheiro `.github/workflows/web-tests.yml`.
