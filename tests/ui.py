"""Usa a interface como uma pessoa, na app e no site. Uso: python tests/ui.py [chromium firefox webkit] (precisa do Playwright e do Pillow)"""
import http.server
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import zipfile

from easy_templates.server import make_server
from PIL import Image
from playwright.sync_api import expect, sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = os.environ.get("SHOTS")


def still(page, item):
    """O sítio de uma coisa, depois de a página acabar de deslizar e a coisa parar."""
    page.wait_for_timeout(400)
    before = None
    for _ in range(40):
        now = item.bounding_box()
        if now == before:
            return now
        before = now
        page.wait_for_timeout(150)
    raise AssertionError("não pára quieta")


BROKEN = [
    ("[1, 2]", "não é de um site"), ('{"dependencies": {"react": "19"}}', "não é de um site"), ('{"name": "x", "languages": ["pt"], "pages": [null]}', "pages"),
    ('{"name": "x", "languages": "pt", "pages": [{"id": "inicio", "title": "x", "blocks": [{"type": "hero", "buttons": "não"}]}]}', "buttons|languages"),
    ('{"name": "x", "languages": ["pt"], "pages": [{"id": "inicio", "title": "x", "blocks": [{"type": "cards", "items": [null]}]}], "sizes": 3}', "items|sizes"),
]


def full_screen(page, ui, shot):
    """O site como se já estivesse publicado: os botões deslizam, o menu muda de página, e volta-se ao editor."""
    ui.locator("#full-screen").click()
    site = ui.frame_locator(".full iframe")
    leave = ui.locator(".full").get_by_role("button", name="Voltar ao editor")
    expect(site.locator("h1")).to_be_visible()
    shot("full")
    top = lambda place: site.locator(place).evaluate("e => e.getBoundingClientRect().top")  # noqa: E731
    before = top("#trabalhos")
    site.locator(".hero a.button").first.click()
    for _ in range(150):  # num computador carregado, deslizar demora mais
        page.wait_for_timeout(100)
        end = site.locator("html").evaluate("e => scrollY > 50 && (scrollY + innerHeight >= e.scrollHeight - 2 || Math.abs(document.querySelector('#trabalhos').getBoundingClientRect().top) < 60)")
        if end:
            break
    assert end and before - top("#trabalhos") > 100, (before, top("#trabalhos"))
    expect(site.locator("#trabalhos")).to_have_class(re.compile("here"))
    site.locator(".menu a").nth(1).click()
    expect(site.locator(".menu a").nth(1)).to_have_attribute("aria-current", "page")
    ui.get_by_role("button", name="Página anterior").click()
    expect(site.locator("#trabalhos")).to_be_visible()
    site.locator(".menu a").nth(2).click()
    site.locator("a", has_text="GitHub").first.click()
    expect(ui.locator(".full .where")).to_contain_text("github.com")
    leave.click()
    expect(ui.locator(".full")).to_have_count(0)


def edit(page, ui, home, choose, name):
    """Do princípio ao fim: começar, escrever, traduzir, trocar uma imagem, mudar a ordem e o estilo."""
    shown, panel = ui.frame_locator("#preview"), ui.locator("#panel")
    shot = lambda n: SHOTS and page.screenshot(path=os.path.join(SHOTS, f"{name}-{n}.png"))  # noqa: E731
    expect(ui.locator("dialog .kinds")).to_be_visible(timeout=20000)
    page.wait_for_timeout(400)
    shot("kinds")
    ui.locator("dialog input").fill("Rita Alves")
    ui.get_by_role("button", name="Portfólio ou CV").click()
    # O tutorial aparece, e um botão mantido salta-o
    expect(ui.locator("dialog.tutorial h2")).to_have_text("Vamos fazer um site")
    for _ in range(6):
        page.wait_for_timeout(700)
        ui.locator("dialog.tutorial .card").click()
    expect(ui.locator("dialog.tutorial")).to_have_count(0)
    ui.get_by_role("switch", name="Tutorial").click()
    full_screen(page, ui, shot)
    expect(shown.locator(".brand")).to_have_text("Rita Alves")

    shown.locator("h1").click()  # carregar no site abre o que lá está
    title = panel.get_by_label("Título")
    title.fill('Olá <b>mundo</b> & "tu"')
    expect(shown.locator("h1")).to_have_text('Olá <b>mundo</b> & "tu"')
    assert "false" not in ui.locator("#look-bar").inner_text()
    ui.locator("#look-bar").get_by_role("button", name="English").click()
    expect(shown.locator("h1")).to_have_text("I design things people get the first time")
    title.fill("")
    expect(shown.locator("h1")).to_have_text('Olá <b>mundo</b> & "tu"')  # o que falta aparece na principal
    page.wait_for_timeout(600)
    ui.locator("#look-bar").get_by_role("button", name="Português").click()
    ui.get_by_role("button", name="Falta 1 texto em English").click()
    title.fill("Hi")
    expect(shown.locator("h1")).to_have_text("Hi")
    expect(ui.locator(".todo")).to_have_count(0)
    ui.locator("#look-bar").get_by_role("button", name="Português").click()

    Image.new("RGB", (900, 600), "#c0392b").save(os.path.join(home, "Minha Foto.png"))
    panel.get_by_role("button", name="Trocar imagem").click()
    choose("Minha Foto.png")
    expect(shown.locator(".hero .picture")).to_have_attribute("width", "900")
    page.wait_for_timeout(400)
    assert shown.locator(".hero .picture").evaluate("i => i.complete && i.naturalWidth") == 900, "a imagem não se vê"
    panel.get_by_label("O que se vê nela").fill("Uma foto")
    # Formas: juntar, mudar e arrastar no próprio site
    panel.get_by_role("button", name="Estrela", exact=True).click()
    expect(shown.locator(".shape.chosen svg")).to_have_count(1)
    panel.get_by_label("O que faz").select_option("none")
    place = still(page, shown.locator(".shape"))
    middle = (place["x"] + place["width"] / 2, place["y"] + place["height"] / 2)
    page.mouse.move(*middle)
    page.mouse.down()
    page.mouse.move(middle[0] - 120, middle[1] + 60, steps=4)
    page.mouse.up()
    now = still(page, shown.locator(".shape"))
    assert abs(now["x"] - place["x"] + 120) < 4 and abs(now["y"] - place["y"] - 60) < 4, (place, now)
    expect(shown.locator(".shape.chosen")).to_have_count(1)
    panel.get_by_label("Quem visita pode agarrá-la e atirá-la").check()
    expect(shown.locator(".shape")).to_have_attribute("data-grab", "")
    shot("block")
    panel.get_by_role("button", name="Tirar", exact=True).last.click()
    expect(shown.locator(".shape")).to_have_count(0)

    panel.get_by_role("button", name="‹ Início").click()
    ui.locator("#add-block").click()
    shot("palette")
    ui.locator("dialog").get_by_role("button", name="Perguntas").click()
    expect(shown.locator(".faq h2")).to_have_text("Perguntas")
    panel.locator(".items summary").first.click()
    panel.get_by_label("Pergunta").fill("Funciona?")
    panel.get_by_label("Resposta").fill("**Sim**\n\n- um\n- dois")
    expect(shown.locator("summary")).to_have_text("Funciona?")
    expect(shown.locator(".faq li")).to_have_count(2)
    panel.get_by_role("button", name="‹ Início").click()
    kinds = lambda *order: [expect(shown.locator("main > section").nth(i)).to_have_class(re.compile(rf"\b{kind}\b")) for i, kind in enumerate(order)]  # noqa: E731
    kinds("hero", "cards", "faq")
    if name != "webkit":
        # como uma mão: agarra, passa por cima em vários passos, e só depois larga (o drag_to larga às vezes cedo demais)
        panel.locator(".row").nth(2).hover()
        page.mouse.down()
        place = panel.locator(".row").nth(1).bounding_box()
        for y in (30, 16, 8, 4, 4):
            page.mouse.move(place["x"] + 60, place["y"] + y, steps=3)
            page.wait_for_timeout(40)
        expect(panel.locator(".row").nth(1)).to_have_class(re.compile("before"))
        page.mouse.up()
        page.wait_for_timeout(300)
        kinds("hero", "faq", "cards")
        ui.get_by_role("button", name="Desfazer").click()
        page.wait_for_timeout(300)
        kinds("hero", "cards", "faq")

    panel.get_by_role("button", name="Página nova").click()
    panel.get_by_label("Nome no menu").fill("Blogue")
    panel.get_by_label("Nome do ficheiro").fill("Meu Blogue")
    expect(shown.locator(".menu a").nth(3)).to_have_text("Blogue")
    shown.locator(".menu a").first.click()  # o menu do site muda de página
    shown.locator("h1").click()
    panel.locator(".items summary").first.click()
    # Pode ir para qualquer bloco, mesmo que ainda não tenha nome próprio
    panel.get_by_label("Vai para").first.select_option(label="Início › Perguntas")
    expect(shown.locator(".hero a.button").first).to_have_attribute("href", "#perguntas")
    panel.get_by_label("Vai para").first.select_option("page:meu-blogue")

    ui.get_by_role("tab", name="Estilo").click()
    ui.get_by_role("button", name="Cartaz").click()
    expect(shown.locator("html")).to_have_attribute("data-look", "cartaz")
    ui.get_by_label("Principal", exact=True).fill("#0a7d32")
    page.wait_for_timeout(500)
    expect(shown.locator(".button").first).to_have_css("background-color", "rgb(10, 125, 50)")
    shot("style")
    ui.get_by_role("tab", name="Site").click()
    page.wait_for_timeout(500)  # a aba entra a deslizar
    ui.get_by_label("Deutsch").check()
    ui.get_by_label("Mostrar quantas teve").check()
    expect(shown.locator(".visits")).to_have_text("128 visitas")
    expect(ui.locator(".todo")).to_contain_text("em Deutsch")
    shot("site")
    ui.get_by_role("button", name="Telemóvel").click()
    page.wait_for_timeout(300)
    for _ in range(50):  # a janela encolhe até ao tamanho do telemóvel
        page.wait_for_timeout(200)
        if fits := shown.locator("html").evaluate("r => innerWidth <= 390 && r.scrollWidth <= innerWidth"):
            break
    assert fits, shown.locator("html").evaluate("r => [innerWidth, r.scrollWidth]")
    ui.get_by_role("button", name="Computador").click()
    page.wait_for_timeout(1600)  # guardar


def themes(page, ui, home, choose, name):
    """Baralhar, prender, paletas, um tema guardado e uma letra da pessoa. Deixa o site com o tema e a letra."""
    shown, css = ui.frame_locator("#preview"), lambda: ui.frame_locator("#preview").locator("body").evaluate("b => [getComputedStyle(b).backgroundColor, getComputedStyle(document.documentElement).getPropertyValue('--accent'), getComputedStyle(b).fontFamily].join()")
    shutil.copy(os.path.join(ROOT, "ui", "fonts", "pixelify-latin.woff2"), os.path.join(home, "Letra-Nova.woff2"))
    ui.get_by_role("tab", name="Estilo").click()
    color = lambda key: ui.get_by_label(key, exact=True).input_value()  # noqa: E731
    main, back = color("Principal"), color("Fundo")
    ui.get_by_role("button", name="Prender esta cor: Principal").click()
    for _ in range(3):
        ui.locator("#shuffle").click()
    assert color("Principal") == main and color("Fundo") != back, "a cor presa mudou, ou as outras não"
    ui.get_by_role("button", name="Prender esta cor: Principal").click()
    ui.get_by_role("button", name="Paleta 3", exact=True).click()
    assert color("Principal") == "#be185d"
    page.wait_for_timeout(300)
    before = css()
    ui.get_by_role("tab", name="Estilo").press("Control+z")
    page.wait_for_timeout(300)
    assert css() != before and color("Principal") == main
    ui.locator("#picture-colors").click()
    choose("Minha Foto.png")
    expect(ui.locator("dialog .from-picture")).to_have_count(5)
    ui.get_by_role("button", name="Texto: Manter").click()
    text = color("Texto")
    if SHOTS:
        page.screenshot(path=os.path.join(SHOTS, f"{name}-imagem.png"))
    ui.get_by_role("button", name="Usar estas cores").click()
    page.wait_for_timeout(300)
    assert color("Principal") != main and color("Texto") == text
    ui.get_by_role("button", name="Desfazer").click()
    page.wait_for_timeout(300)
    before = css()
    ui.locator("#new-theme").click()
    dialog = ui.locator(".theme-dialog")
    dialog.get_by_label("Nome do tema").fill("Verão")
    dialog.get_by_label("Principal, código", exact=True).fill("#c2410c")
    dialog.get_by_label("Fundo, código", exact=True).fill("#fff7ed")
    dialog.get_by_role("button", name="Juntar uma letra").click()
    choose("Letra-Nova.woff2")
    expect(dialog.get_by_label("Títulos")).to_have_value("letra-nova")
    page.wait_for_timeout(400)
    if SHOTS:
        page.screenshot(path=os.path.join(SHOTS, f"{name}-tema.png"))
    assert css() == before, "o site mudou antes de se aplicar"
    dialog.get_by_role("button", name="Guardar e aplicar").click()
    expect(shown.locator("body")).to_have_css("background-color", "rgb(255, 247, 237)")
    assert "own-letra-nova" in shown.locator("h1, h2").first.evaluate("h => getComputedStyle(h).fontFamily")
    shown.locator("body").evaluate("() => document.fonts.ready.then(() => { if (![...document.fonts].some(f => f.family.includes('own-letra-nova') && f.status === 'loaded')) throw new Error('a letra não abriu'); })")
    ui.get_by_role("button", name="Paleta 1", exact=True).click()
    ui.get_by_title("Aplicar").click()  # o tema ficou guardado
    expect(shown.locator("body")).to_have_css("background-color", "rgb(255, 247, 237)")
    if SHOTS:
        page.screenshot(path=os.path.join(SHOTS, f"{name}-estilo.png"))
    page.wait_for_timeout(1700)


def check_theme(project):
    with open(os.path.join(project, "site.json"), encoding="utf-8") as file:
        site = json.load(file)
    assert site["style"]["accent"] == "#c2410c" and site["fonts"] == [{"id": "letra-nova", "name": "Letra Nova", "file": "fonts/own-letra-nova.woff2"}], site
    with open(os.path.join(ROOT, "ui", "fonts", "pixelify-latin.woff2"), "rb") as mine, open(os.path.join(project, "fonts", "own-letra-nova.woff2"), "rb") as copy:
        assert mine.read() == copy.read()
    with open(os.path.join(project, "styles.css"), encoding="utf-8") as file:
        assert 'url("fonts/own-letra-nova.woff2")' in file.read()


def check_project(project, base):
    src, web = ("", "") if base == "html" else ("src/", "public/")
    with open(os.path.join(project, src, "site.json"), encoding="utf-8") as file:
        site = json.load(file)
    assert site["pages"][0]["blocks"][0]["image"] == "images/minha-foto.png" and site["sizes"]["images/minha-foto.png"] == [900, 600] and site["languages"] == ["pt", "en", "de"] and site["pages"][3]["id"] == "meu-blogue", site
    assert site["pages"][0]["blocks"][0]["buttons"][0]["url"] == "page:meu-blogue" and site["style"] == {"accent": "#0a7d32"} and "assets" not in site, (site["pages"][0]["blocks"][0]["buttons"], site["style"], list(site))
    for file in ("images/minha-foto.png", "images/trabalho-1.svg", "fonts/archivo-latin.woff2", "fonts/OFL.txt"):
        assert os.path.getsize(os.path.join(project, web, file)) > 100, file
    assert os.path.isfile(os.path.join(project, ".github", "workflows", "publicar.yml")) and os.path.isfile(os.path.join(project, "AGENTS.md"))
    with open(os.path.join(project, "web-tests", "tests.json"), encoding="utf-8") as file:  # leva os testes, e trocam de língua sozinhos
        tests = json.load(file)
    assert tests["speak"] == "pt" and [e["p"] for e in tests["tests"][0]["each"]] == ["/en/", "/de/"] and os.path.isfile(os.path.join(project, "web-tests", "run.mjs")), tests
    with open(os.path.join(project, "README.md"), encoding="utf-8") as file:
        assert file.read().startswith("# Rita Alves")
    out = subprocess.run(["node", os.path.join(ROOT, "site.mjs"), "check", os.path.join(project, src, "site.json")], capture_output=True, text=True, encoding="utf-8")
    assert "OK: 4" in out.stdout, out.stdout + out.stderr


def app(playwright, name):
    with tempfile.TemporaryDirectory() as temp:
        home = os.path.realpath(temp)
        server = make_server(0, os.path.join(home, "mine"), os.path.join(home, "tools"))
        server.tools.install({"kind": "folder", "path": ROOT})
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = getattr(playwright, name).launch()
        page = browser.new_page(viewport={"width": 1366, "height": 860}, locale="pt-PT")
        page.set_default_timeout(15000)
        errors = []
        page.on("pageerror", lambda e: errors.append(f"{e} {e.stack}"))
        address = f"http://127.0.0.1:{server.server_port}/#ferramenta-sites"
        page.goto(address)
        page.evaluate("home => localStorage.setItem('files', home)", home)
        ui = page.frame_locator("iframe.tool")

        def choose(*names):
            for each in names:
                page.locator("#picker").get_by_role("button", name=each, exact=True).click()
            page.locator("#picker").get_by_role("button", name="Usar", exact=True).click()
        edit(page, ui, home, choose, f"app-{name}")
        for base in ("html", "react", "astro"):
            page.goto("about:blank")
            page.goto(address)  # ficou tudo guardado
            expect(ui.frame_locator("#preview").locator("h1")).to_have_text('Olá <b>mundo</b> & "tu"', timeout=20000)
            ui.locator("#create").click()
            ui.locator(f"dialog input[value={base}]").check()
            if SHOTS and base == "html":
                page.screenshot(path=os.path.join(SHOTS, f"{name}-export.png"))
            ui.locator("dialog").get_by_role("button", name="Exportar").click()
            page.get_by_label("Nome do projeto").fill(f"Site {base}")
            page.get_by_label("Criar em").fill(home)
            page.get_by_role("button", name="Criar projeto").click()
            expect(page.locator(".done")).to_contain_text("Projeto criado", timeout=60000)
            check_project(os.path.join(home, f"Site {base}"), base)
        # Voltar a abrir o que se exportou: as imagens ao lado encontram-se sozinhas
        page.goto("about:blank")
        page.goto(address)
        ui.get_by_role("button", name="Abrir ou recomeçar").click()
        ui.get_by_role("button", name="Fazer um site novo").click()
        ui.get_by_role("button", name="Página em branco").click()
        expect(ui.frame_locator("#preview").locator("h1")).to_have_text("O meu site")
        for folder, asks in (("Site html", False), ("Site react", True)):
            ui.get_by_role("button", name="Abrir ou recomeçar").click()
            page.evaluate("home => localStorage.setItem('files', home)", home)
            ui.get_by_role("button", name="Abrir um ficheiro").click()
            page.wait_for_timeout(500)
            for _ in range(6):
                if page.locator("#picker").get_by_role("button", name=folder, exact=True).count():
                    break
                page.locator("#picker").get_by_role("button", name="Subir um nível").click()
                page.wait_for_timeout(300)
            choose(folder, *(["src"] if asks else []), "site.json")
            if asks:  # num projeto em React estão noutra pasta
                ui.locator("dialog").get_by_role("button", name="Procurar").click()
                page.locator("#picker").get_by_role("button", name="Subir um nível").click()
                choose("public", "images", "minha-foto.png")
            page.wait_for_timeout(800)
            expect(ui.locator("dialog")).to_have_count(0)
            assert ui.frame_locator("#preview").locator(".hero .picture").evaluate("i => i.naturalWidth") == 900, folder
        page.evaluate("home => localStorage.setItem('files', home)", home)
        themes(page, ui, home, choose, f"app-{name}")
        page.goto("about:blank")
        page.goto(address)
        expect(ui.frame_locator("#preview").locator("body")).to_have_css("background-color", "rgb(255, 247, 237)", timeout=20000)
        expect(ui.locator("dialog")).to_have_count(0)
        ui.locator("#create").click()
        ui.locator("dialog input[value=html]").check()
        ui.locator("dialog").get_by_role("button", name="Exportar").click()
        page.get_by_label("Nome do projeto").fill("Com tema")
        page.get_by_label("Criar em").fill(home)
        page.get_by_role("button", name="Criar projeto").click()
        expect(page.locator(".done")).to_contain_text("Projeto criado", timeout=60000)
        check_theme(os.path.join(home, "Com tema"))
        page.goto("about:blank")
        page.goto(address)
        # O que uma IA escreve: com erros diz quais são, e certo abre logo
        def paste(text):
            ui.get_by_role("button", name="Abrir ou recomeçar").click()
            ui.get_by_label("O texto do site").fill(text)
            ui.get_by_role("button", name="Abrir o texto colado").click()
        for text, problem in (("{ name: x }", "não é um JSON certo"), ('{"name": "x", "blocks": [{"type": "heroi"}]}', "heroi")):
            paste(text)
            expect(ui.get_by_label("O que está mal")).to_have_value(re.compile(problem))
            ui.locator("dialog").get_by_role("button", name="Voltar ao meu projeto").click()
        # Ficheiros mexidos à mão: avisa, e o projeto que estava aberto fica como estava
        title = ui.frame_locator("#preview").locator("h1").inner_text()
        for text, problem in BROKEN:
            paste(text)
            expect(ui.locator("dialog")).to_contain_text("Este ficheiro não funciona aqui")
            expect(ui.locator("dialog")).to_contain_text("O teu projeto continua como estava")
            expect(ui.get_by_label("O que está mal")).to_have_value(re.compile(problem))
            ui.locator("dialog").get_by_role("button", name="Voltar ao meu projeto").click()
            expect(ui.locator("dialog")).to_have_count(0)
            expect(ui.frame_locator("#preview").locator("h1")).to_have_text(title)
        with open(os.path.join(ROOT, "FORMAT.md"), encoding="utf-8") as file:
            sample = re.search(r"```json\n.*?```", file.read(), re.S)[0]
        paste(f"Aqui está o site:\n\n{sample}\n\nBoa sorte!")
        expect(ui.frame_locator("#preview").locator("h1")).to_have_text("Pão acabado de fazer")
        expect(ui.frame_locator("#preview").locator(".hero .art svg")).to_be_visible()  # escolhido pelas palavras
        ui.frame_locator("#preview").locator("h1").click()
        ui.get_by_text("Ou um desenho pronto").click()
        ui.get_by_role("button", name="Loja", exact=True).click()
        expect(ui.get_by_text("Ou um desenho pronto: Loja")).to_be_visible()
        if SHOTS:
            page.screenshot(path=os.path.join(SHOTS, f"{name}-desenhos.png"))
        ui.get_by_role("button", name="Nenhum", exact=True).click()
        expect(ui.frame_locator("#preview").locator(".hero .art")).to_have_count(0)
        expect(ui.locator("dialog")).to_have_count(0)
        assert not errors, errors
        browser.close()
        server.shutdown()
        print(f"OK app em {name}", flush=True)


def website(playwright, name):
    """O site da ferramenta: os ficheiros vêm num .zip, porque num teste não se controla a janela de pastas."""
    with tempfile.TemporaryDirectory() as temp:
        out = os.path.join(temp, "www")
        subprocess.run(["node", os.path.join(ROOT, "making", "site.mjs"), out], check=True, capture_output=True)
        handler = lambda *a: type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *_: None})(*a, directory=out)  # noqa: E731
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = getattr(playwright, name).launch()
        context = browser.new_context(viewport={"width": 1366, "height": 860}, locale="pt-PT")
        context.add_init_script("delete window.showOpenFilePicker; delete window.showDirectoryPicker;")
        page = context.new_page()
        page.set_default_timeout(15000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if "Content Security" in m.text or "Refused" in m.text else None)
        address = f"http://127.0.0.1:{server.server_port}/"
        page.goto(address)

        def choose(*names):
            with page.expect_file_chooser() as chooser:
                page.locator("dialog.host").get_by_role("button", name="Escolher ficheiro").click()
            chooser.value.set_files([os.path.join(temp, n) for n in names])
        edit(page, page, temp, choose, f"site-{name}")
        for base in ("html", "vue"):
            page.locator("#create").click()
            page.locator(f"dialog input[value={base}]").check()
            page.locator("dialog").get_by_role("button", name="Exportar").click()
            host = page.locator("dialog.host")
            expect(host.get_by_label("Nome do projeto")).to_have_value("Rita Alves")
            with page.expect_download() as download:
                host.get_by_role("button", name="Descarregar .zip").click()
            folder = os.path.join(temp, base)
            download.value.save_as(folder + ".zip")
            with zipfile.ZipFile(folder + ".zip") as file:
                file.extractall(folder)
            host.get_by_role("button", name="Fechar").click()
            check_project(os.path.join(folder, "Rita Alves"), base)
        page.reload()
        expect(page.frame_locator("#preview").locator("h1")).to_have_text('Olá <b>mundo</b> & "tu"', timeout=20000)
        # E abre com dois cliques
        mine = context.new_page()
        mine.goto(pathlib.Path(temp, "html", "Rita Alves", "index.html").as_uri())
        assert mine.evaluate("document.querySelector('.picture').naturalWidth") == 900 and mine.evaluate("document.fonts.ready.then(() => document.fonts.check('700 20px Archivo'))")
        mine.locator(".menu a").nth(3).click()
        assert mine.url.endswith("meu-blogue.html"), mine.url
        themes(page, page, temp, choose, f"site-{name}")
        page.reload()
        expect(page.frame_locator("#preview").locator("body")).to_have_css("background-color", "rgb(255, 247, 237)", timeout=20000)
        expect(page.locator("dialog")).to_have_count(0)
        page.locator("#create").click()
        page.locator("dialog input[value=html]").check()
        page.locator("dialog").get_by_role("button", name="Exportar").click()
        with page.expect_download() as download:
            page.locator("dialog.host").get_by_role("button", name="Descarregar .zip").click()
        download.value.save_as(os.path.join(temp, "tema.zip"))
        with zipfile.ZipFile(os.path.join(temp, "tema.zip")) as file:
            file.extractall(os.path.join(temp, "tema"))
        check_theme(os.path.join(temp, "tema", "Rita Alves"))
        for language, words in (("es-ES", "¿Qué vas a hacer?"), ("fr-FR", "Que vas-tu faire ?"), ("de-DE", "Was machst du?"), ("en-GB", "What are you making?")):
            other = browser.new_context(locale=language)
            tab = other.new_page()
            tab.goto(address)
            expect(tab.locator("dialog h2")).to_have_text(words, timeout=20000)
            other.close()
        assert not errors, errors
        browser.close()
        server.shutdown()
        print(f"OK site em {name}", flush=True)


if __name__ == "__main__":
    with sync_playwright() as p:
        for browser_name in sys.argv[1:] or ["chromium", "firefox", "webkit"]:
            app(p, browser_name)
            website(p, browser_name)
