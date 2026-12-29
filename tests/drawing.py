"""Faz sites a partir de desenhos, com o comando e com a interface. Uso: python tests/drawing.py [chromium firefox webkit]"""
import http.server
import json
import os
import subprocess
import sys
import tempfile
import threading

from playwright.sync_api import expect, sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAMPLES = os.path.join(ROOT, "tests", "samples")
SHOTS = os.environ.get("SHOTS")


def site(*args, ok=True):
    result = subprocess.run(["node", os.path.join(ROOT, "site.mjs"), *args], capture_output=True, text=True, encoding="utf-8", env={**os.environ, "LC_ALL": "pt_PT.UTF-8"})
    assert (result.returncode == 0) == ok, result.stdout + result.stderr
    return result.stdout + result.stderr


def command():
    with tempfile.TemporaryDirectory() as temp:
        out = site("new", os.path.join(SAMPLES, "padaria.jpg"), temp)
        assert "cards (3): pão + bolos + café" in out and "split: sobre nós + imagem" in out and "contact" in out, out
        with open(os.path.join(temp, "Pão da vila", "site.json"), encoding="utf-8") as file:
            made = json.load(file)
        blocks = made["pages"][0]["blocks"]
        assert [b["type"] for b in blocks] == ["hero", "cards", "split", "contact"] and blocks[2]["layout"] == "left", blocks
        assert blocks[0]["buttons"][0]["url"] == f"page:inicio#{blocks[3]['id']}" and made["style"]["accent"].startswith("#") and made["footer"], made
        assert os.path.isfile(os.path.join(temp, "Pão da vila", "web-tests", "run.mjs"))
        file = os.path.join(temp, "site.json")
        out = site("draw", os.path.join(SAMPLES, "site.png"), file, "--names", "cartão=perguntas", "--name", "Outro")
        assert "faq" in out and "gallery (3): galeria" in out, out
        with open(file, encoding="utf-8") as made:
            assert json.load(made)["name"] == "Outro"
        assert "OK: 1 páginas, pt" in site("check", file)
        assert "depois do =" in site("draw", os.path.join(SAMPLES, "site.png"), file, "--names", "cartão=dragão", ok=False)
        assert "Não consigo ler" in site("draw", os.path.join(ROOT, "tool.json"), file, ok=False)
    print("OK comando")


def editor(playwright, name):
    with tempfile.TemporaryDirectory() as ready:
        subprocess.run(["node", os.path.join(ROOT, "making", "site.mjs"), ready], check=True, capture_output=True)

        class Files(http.server.SimpleHTTPRequestHandler):
            def __init__(self, *args):
                super().__init__(*args, directory=ready)

            def log_message(self, *args):
                pass
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Files)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        path = os.environ.get("CHROMIUM") if name == "chromium" else None
        browser = getattr(playwright, name).launch(executable_path=path)
        page = browser.new_page(viewport={"width": 1280, "height": 860}, locale="pt-PT")
        page.set_default_timeout(20000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script("delete window.showOpenFilePicker;")
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        shot = lambda n: SHOTS and page.screenshot(path=os.path.join(SHOTS, f"{name}-desenho-{n}.png"))  # noqa: E731
        expect(page.locator("dialog .kinds")).to_be_visible()
        shot("comecar")
        with page.expect_file_chooser() as chooser:
            page.get_by_role("button", name="A partir de um desenho").click()
            if page.get_by_role("button", name="Escolher ficheiro").count():
                page.get_by_role("button", name="Escolher ficheiro").click()
        chooser.value.set_files(os.path.join(SAMPLES, "padaria.jpg"))
        expect(page.get_by_role("heading", name="Foi isto que percebi")).to_be_visible(timeout=60000)
        assert page.locator(".sketch-row").count() == 10, page.locator(".sketch-row").all_inner_texts()
        shot("percebi")
        page.get_by_label("bolos", exact=True).select_option(label="Não conta")
        page.get_by_role("button", name="Fazer o site").click()
        shown = page.frame_locator("#preview")
        expect(shown.locator("h1")).to_have_text("Pão da vila")
        expect(shown.locator(".cards h3")).to_have_text(["Pão", "Café"])
        page.keyboard.press("Escape")
        shot("site")
        assert not errors, errors
        browser.close()
        server.shutdown()
    print("OK interface em", name)


if __name__ == "__main__":
    command()
    with sync_playwright() as playwright:
        for browser in sys.argv[1:] or ["chromium", "firefox", "webkit"]:
            editor(playwright, browser)
