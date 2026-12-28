"""Cria o mesmo site em HTML, React, Vue e Astro e confirma que as páginas são iguais. Uso: python tests/bases.py [pasta para capturas]"""
import http.server
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = sys.argv[1] if len(sys.argv) > 1 else ""
both = lambda pt, en: {"pt": pt, "en": en}  # noqa: E731
rich = both('**Forte** & <b>não</b> "aspas"\ncom [ligação](page:mais#fim) e [má](javascript:alert(1))\n\n- um\n- dois', "**Strong**\n\n- one")
FULL = {
    "name": 'Tudo & "mais"', "description": both("Descrição <com> sinais", "Description"), "languages": ["pt", "en", "de"], "look": "jardim", "logo": "images/foto.png", "fonts": [{"id": "minha", "name": "Minha", "file": "fonts/own-minha.woff2"}], "style": {"accent": "#ffe600", "spark": "#0088ff", "tint": "#ddeeff", "dark": {"bg": "#101020", "accent": "#ffcc00"}, "heading": "newsreader", "body": "minha"}, "footer": rich, "counter": "teste-123", "motion": "rise", "address": "https://exemplo.pt/site/", "cover": "images/foto.png",
    "pages": [{"id": "inicio", "title": both("Início", "Home"), "blocks": [
        {"type": "hero", "title": both("Olá", "Hi"), "text": rich, "buttons": [{"text": "A", "url": "exemplo.pt"}, {"url": "ola@exemplo.pt"}, {}], "image": "images/foto.png", "alt": 'uma "foto"', "layout": layout} for layout in ("side", "center", "cover")] + [
        {"type": "split", "title": "Lado", "text": rich, "image": "images/foto.png", "layout": side, "tone": "strong"} for side in ("left", "right")] + [
        {"type": "hero", "art": "cafe"}, {"type": "split", "art": "home", "tone": "strong"}, {"type": "split", "art": "nature", "image": "images/foto.png"}, {"type": "text"}, {"type": "text", "id": "texto", "title": "Só título", "tone": "tint", "motion": "pop", "shapes": ["star", "ring"]}, {"type": "text", "title": "Formas", "motion": "none", "shapes": [{"kind": "circle", "x": 80, "y": 50, "size": 12, "color": "#ff0000", "motion": "none", "turn": 20, "grab": True, "front": True}, {"image": "images/foto.png", "x": 20.5, "y": 10, "motion": "scroll"}]}]},
        {"id": "mais", "title": both("Mais", "More"), "description": "Outra", "blocks": [
            {"type": "cards", "title": "Cartões", "text": "x", "items": [{"title": "Um", "text": rich, "image": "images/foto.png", "tags": "a, b,,", "url": "page:inicio", "link": "ver"}, {"title": "Dois", "url": "https://exemplo.pt/x", "icon": "bread"}, {"icon": ""}]},
            {"type": "gallery", "items": [{"image": "images/foto.png", "caption": both("Legenda", "Caption")}, {"image": "images/desenho.svg"}, {}]}, {"type": "video", "title": "YouTube", "url": "https://www.youtube.com/watch?v=aqz-KE-bpKQ"}, {"type": "video", "url": "https://vimeo.com/76979871", "text": "nota"}, {"type": "video"},
            {"type": "timeline", "title": "Datas", "items": [{"when": "2020", "title": "A", "text": rich}, {"title": "B"}]}, {"type": "numbers", "items": [{"value": "12", "label": both("doze", "twelve")}]},
            {"type": "quote", "text": "Citação", "author": "Eu"}, {"type": "quote", "text": "Sem autor"}, {"type": "faq", "items": [{"question": "Q?", "answer": rich}]}, {"type": "contact", "id": "fim", "title": "Fim", "email": "ola@exemplo.pt", "links": [{"text": "GitHub", "url": "https://github.com"}]}, {"type": "contact"}]}]}
# O que se vê, sem o que cada ferramenta acrescenta: comentários, espaços à volta e a ordem dos atributos.
READ = """() => { const walk = n => { if (n.nodeType === 3) return n.data.replace(/\\s+/g, " "); if (n.nodeType !== 1 || n.matches("script")) return "";
  if (n.id === "root") return [...n.childNodes].map(walk).join("");
  const attributes = [...n.attributes].filter(a => a.name !== "data-v-app").map(a => `${a.name}=${JSON.stringify(a.name === "style" ? n.style.cssText : a.value)}`).sort().join(" ");
  return `<${n.localName}${attributes ? " " + attributes : ""}>` + [...n.childNodes].map(walk).join("") + `</${n.localName}>`; };
  return walk(document.body).replace(/> +/g, ">").replace(/ +</g, "<"); }"""


def run(*args, cwd=None, ok=True, quiet=False):
    result = subprocess.run(args, cwd=cwd, capture_output=True, text=True, encoding="utf-8", shell=os.name == "nt", env={**os.environ, "LC_ALL": "pt_PT.UTF-8", "ASTRO_TELEMETRY_DISABLED": "1"})
    assert (result.returncode == 0) == ok, result.stdout[-3000:] + result.stderr[-3000:]
    return result.stdout if quiet else result.stdout + result.stderr


def main():
    from PIL import Image
    with tempfile.TemporaryDirectory() as temp:
        temp = os.path.realpath(temp)
        os.mkdir(os.path.join(temp, "images"))
        Image.new("RGB", (640, 400), "#c0392b").save(os.path.join(temp, "images", "foto.png"))
        os.mkdir(os.path.join(temp, "fonts"))
        shutil.copy(os.path.join(ROOT, "ui", "fonts", "pixelify-latin.woff2"), os.path.join(temp, "fonts", "own-minha.woff2"))
        with open(os.path.join(temp, "images", "desenho.svg"), "w") as file:
            file.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><rect width="300" height="200" fill="teal"/></svg>')
        with open(os.path.join(temp, "site.json"), "w", encoding="utf-8") as file:
            json.dump(FULL, file)
        folders = {}
        for base in ("html", "react", "vue", "astro"):
            project = run("node", os.path.join(ROOT, "site.mjs"), "new", os.path.join(temp, "site.json"), temp, "--base", base, "--name", f"Site {base}", quiet=True).strip().splitlines()[-1]
            if base != "html":
                run("npm", "ci", "--no-audit", "--no-fund", cwd=project)
                run("npm", "run", "build", cwd=project)
                assert "OK" in run("node", os.path.join(ROOT, "site.mjs"), "check", "src/site.json", cwd=project)
            # Numa subpasta, como no GitHub Pages.
            shutil.copytree(project if base == "html" else os.path.join(project, "dist"), os.path.join(temp, "www", base, "repo"))
            folders[base] = project
        handler = lambda *a: type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *_: None})(*a, directory=os.path.join(temp, "www"))  # noqa: E731
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch()
            context = browser.new_context(locale="pt-PT", viewport={"width": 1280, "height": 900}, reduced_motion="reduce")
            context.route(re.compile(r"^https://"), lambda route: route.abort())
            for file in ("index.html", "mais.html", "en/index.html", "de/mais.html"):
                seen = {}
                for base in folders:
                    page = context.new_page()
                    lost, errors = [], []
                    page.on("response", lambda r: lost.append(r.url) if r.status >= 400 and "favicon" not in r.url else None)
                    page.on("pageerror", lambda e: errors.append(str(e)))
                    page.goto(f"http://127.0.0.1:{server.server_port}/{base}/repo/{file}")
                    page.wait_for_selector("footer", state="attached")
                    page.evaluate("document.fonts.ready")
                    assert not lost and not errors, (base, file, lost, errors)
                    head = page.evaluate("[document.title, document.documentElement.lang, document.documentElement.dataset.look, ...[...document.head.querySelectorAll('meta[content], link[rel=canonical], link[hreflang], link[rel=icon]')].map(e => e.outerHTML).filter(h => !h.includes('generator'))]")
                    look = page.evaluate("[...document.querySelectorAll('h1, h2, .button, .picture, .card, .top, .in')].map(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return [Math.round(r.width), Math.round(r.height), s.color, s.fontFamily, s.fontWeight].join() })")
                    assert page.evaluate("document.fonts.check('700 20px Newsreader') && getComputedStyle(document.querySelector('h1, h2')).fontFamily.includes('Newsreader')"), base
                    assert page.evaluate("[...document.fonts].some(f => f.family.includes('own-minha') && f.status === 'loaded') && getComputedStyle(document.body).fontFamily.includes('own-minha') && document.querySelector('.brand img').naturalWidth > 0"), base
                    assert page.locator("b").count() == 0, "um texto entrou como HTML"
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (base, file, "transborda")
                    seen[base] = (page.evaluate(READ), head, look)
                    if SHOTS:
                        page.screenshot(path=os.path.join(SHOTS, f"{base}-{file.replace('/', '-')}.png"), full_page=True)
                    page.close()
                for base, found in seen.items():
                    for mine, theirs in zip(seen["html"], found):
                        if mine != theirs:
                            i = next((i for i, (a, b) in enumerate(zip(mine, theirs)) if a != b), min(len(mine), len(theirs)))
                            raise AssertionError(f"{file} em {base}:\n{str(mine[max(0, i - 80):i + 160])}\n{str(theirs[max(0, i - 80):i + 160])}")
                assert "javascript:" not in seen["html"][0]
                print(f"OK {file}: igual nos quatro", flush=True)
            # O movimento: o que está em baixo só aparece ao lá chegar, e uma forma agarra-se e atira-se
            for base in folders:
                moving = browser.new_context(locale="pt-PT", viewport={"width": 1280, "height": 900})
                moving.route(re.compile(r"^https://"), lambda route: route.abort())
                page = moving.new_page()
                page.goto(f"http://127.0.0.1:{server.server_port}/{base}/repo/index.html")
                title = page.locator("#texto h2")
                page.wait_for_selector("#texto.wait", state="attached")
                assert page.locator(".block").first.evaluate("b => b.classList.contains('enter')") and title.evaluate("h => getComputedStyle(h).opacity") == "0", base
                title.scroll_into_view_if_needed()
                page.wait_for_selector("#texto.enter")
                page.wait_for_timeout(1500)
                assert title.evaluate("h => getComputedStyle(h).opacity") == "1", base
                page.evaluate("scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })")
                page.wait_for_timeout(400)
                shape = page.locator("[data-grab]")
                box = shape.bounding_box()
                page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
                page.mouse.down()
                page.mouse.move(box["x"] - 100, box["y"] + box["height"] / 2, steps=5)
                page.mouse.up()
                here = shape.bounding_box()["x"]
                page.wait_for_timeout(500)
                there = shape.bounding_box()["x"]
                assert here < box["x"] - 50 and there < here - 5, (base, box, here, there)  # continua a andar depois de largada
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), base
                moving.close()
            print("OK movimento e formas")
            # O que a página faz, em cada um
            for base in folders:
                english = browser.new_context(locale="en-US", color_scheme="light")
                english.route(re.compile(r"^https://"), lambda route: route.abort())
                page = english.new_page()
                address = f"http://127.0.0.1:{server.server_port}/{base}/repo/"
                page.goto(address + "mais.html")
                page.wait_for_url("**/en/mais.html")  # abre na língua de quem visita
                page.locator("[data-language=pt]").click()
                page.wait_for_url(address + "mais.html")
                page.reload()
                page.wait_for_selector("footer", state="attached")
                assert page.url == address + "mais.html", "a escolha da língua não ficou"
                before = page.evaluate("getComputedStyle(document.body).backgroundColor")
                page.locator("[data-theme-button]").click()
                after = page.evaluate("getComputedStyle(document.body).backgroundColor")
                page.reload()
                page.wait_for_selector("footer", state="attached")
                assert before != after == page.evaluate("getComputedStyle(document.body).backgroundColor"), "o tema não mudou ou não ficou"
                page.locator(".prose a").first.click()
                page.wait_for_timeout(200)
                assert page.url.endswith("mais.html#fim")
                english.close()
            print("OK língua, tema e ligações")
            # Contador: uma vez por dia, e só fora do computador de quem o faz
            context = browser.new_context(locale="pt-PT")
            asked = []
            context.route("https://abacus.jasoncameron.dev/**", lambda route: (asked.append(route.request.url), route.fulfill(json={"value": 1234}, headers={"access-control-allow-origin": "*"})))
            context.route("https://exemplo.test/**", lambda route: route.fulfill(path=os.path.join(folders["html"], route.request.url.split("exemplo.test/")[1].split("?")[0] or "index.html")))
            page = context.new_page()
            page.goto("https://exemplo.test/")
            page.wait_for_selector(".visits:not([hidden])")
            assert page.locator(".visits").inner_text().replace("\u00a0", " ").replace(".", " ") in ("1234 visitas", "1 234 visitas"), page.locator(".visits").inner_text()
            page.reload()
            page.wait_for_selector(".visits:not([hidden])")
            assert [u.split("/")[3] for u in asked] == ["hit", "get"], asked
            page.goto(f"http://127.0.0.1:{server.server_port}/html/repo/")
            page.wait_for_timeout(400)
            assert len(asked) == 2, "contou no computador de quem o faz"
            print("OK contador")
            browser.close()


if __name__ == "__main__":
    main()
