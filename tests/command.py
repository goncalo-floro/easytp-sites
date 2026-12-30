"""O comando: exemplos, o guia, os erros e o update. Uso: python tests/command.py"""
import json
import os
import re
import shutil
import subprocess
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def site(*args, ok=True, cwd=None):
    result = subprocess.run(["node", os.path.join(ROOT, "site.mjs"), *args], capture_output=True, text=True, encoding="utf-8", cwd=cwd, env={**os.environ, "LC_ALL": "pt_PT.UTF-8"})
    assert (result.returncode == 0) == ok, result.stdout + result.stderr
    assert "at file" not in result.stderr, result.stderr
    return result.stdout if ok else result.stdout + result.stderr


def main():
    with tempfile.TemporaryDirectory() as temp:
        file = os.path.join(temp, "site.json")

        def save(value):
            with open(file, "w", encoding="utf-8") as out:
                out.write(value if isinstance(value, str) else json.dumps(value))
            return file
        for kind in ("portfolio", "project", "game", "event", "blank"):
            for base in ("html", "react", "vue", "astro"):
                project = site("new", save(site("example", kind, "--name", "Olá")), temp, "--base", base, "--name", f"{kind} {base}").strip()
                assert not [p for folder, _, names in os.walk(project) for p in names if p.endswith((".html", ".json", ".md")) and "{{" in open(os.path.join(folder, p), encoding="utf-8").read()], "ficou um {{nome}} por trocar"
                assert os.path.exists(os.path.join(project, "web-tests", "run.mjs")) and os.path.exists(os.path.join(project, ".github", "workflows", "web-tests.yml")), "faltam os testes"
        bare = site("new", save(site("example", "blank")), temp, "--name", "sem testes", "--no-tests").strip()
        assert not os.path.exists(os.path.join(bare, "web-tests")) and "web-tests" not in open(os.path.join(bare, "README.md"), encoding="utf-8").read()
        # Um botão para outra página não pode trazer lixo na ligação
        links = site("new", save({"name": "Ligações", "pages": [{"id": "inicio", "title": "Início", "blocks": [{"type": "hero", "title": "Olá", "buttons": [{"text": "Ir", "url": "page:outra"}]}]}, {"id": "outra", "title": "Outra", "blocks": [{"type": "text", "text": "Aqui"}]}]}), temp, "--name", "ligacoes").strip()
        with open(os.path.join(links, "index.html"), encoding="utf-8") as page:
            assert 'href="outra.html"' in (html := page.read()) and "undefined" not in html
        with open(os.path.join(ROOT, "GUIDE.md"), encoding="utf-8") as guide:
            text = guide.read()
        example = json.loads(re.search(r"```json\n(.*?)\n```", text, re.S)[1])
        assert "OK: 2 páginas, pt, en" in site("check", save(example))
        entrance = json.loads(json.dumps(example))  # uma IA chama "index" à entrada
        entrance["pages"][0]["id"], entrance["pages"][1]["blocks"][0]["text"] = "index", "[voltar](page:index)"
        assert "OK: 2 páginas" in site("check", save(entrance))
        save(example)
        project = site("new", file, temp).strip()
        assert sorted(f for f in os.listdir(project) if f.endswith(".html")) == ["contacto.html", "index.html"] and os.path.isfile(os.path.join(project, "en", "contacto.html"))
        # Mudar o site.json e escrever outra vez
        example["pages"][1]["id"], example["pages"][0]["blocks"][0]["buttons"][0]["url"] = "onde", "page:onde"
        example["languages"] = ["pt"]
        with open(os.path.join(project, "site.json"), "w", encoding="utf-8") as out:
            json.dump(example, out)
        with open(os.path.join(project, "minha.html"), "w", encoding="utf-8") as out:
            out.write("<p>feita à mão</p>")
        assert "3 apagadas" in site("update", project)
        assert sorted(f for f in os.listdir(project) if f.endswith(".html")) == ["index.html", "minha.html", "onde.html"]
        # Sem imagens nem desenhos, escolhem-se pelas palavras. Um texto vazio quer dizer que não se quer
        cards = {"type": "cards", "items": [{"title": "Pão fresco"}, {"title": "Entregas em casa"}, {"title": "Outra coisa"}]}
        for name, extra, art, icons in (("Padaria da Ana", {}, "cafe", ["bread", "truck", "spark"]), ("Ana", {"art": ""}, "", [None] * 3), ("Rui Dias", {}, None, ["bread", "truck", "spark"])):
            with open(os.path.join(site("new", save({"name": name, "blocks": [{"type": "hero", "title": "Olá", **extra}, cards]}), temp, "--name", f"d {name}").strip(), "site.json"), encoding="utf-8") as out:
                hero, drawn = json.load(out)["pages"][0]["blocks"]
            assert (hero.get("art"), [c.get("icon") for c in drawn["items"]]) == (art, icons), (name, hero, drawn)
        assert "coffee, bread" in site("check", save({"name": "x", "blocks": [{"type": "cards", "items": [{"icon": "nada"}]}]}), ok=False)
        # Mudar o aspeto por comando: copia os ficheiros, guarda o tema e aplica-o noutro site, também em React
        letter, logo, theme = os.path.join(temp, "Letra_Nova-Regular.ttf"), os.path.join(temp, "O Logo.svg"), os.path.join(temp, "temas", "verao.json")
        shutil.copy(os.path.join(ROOT, "ui", "fonts", "pixelify-latin.woff2"), letter)
        with open(logo, "w") as out:
            out.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"/>')
        look = lambda *path: json.load(open(os.path.join(*path), encoding="utf-8"))  # noqa: E731
        site("style", project, "--font", letter, "--logo", logo, "--accent", "#C2410C", "--dark-bg", "#101010", "--save-theme", theme)
        now = look(project, "site.json")
        assert now["fonts"] == [{"id": "letra-nova", "name": "Letra Nova", "file": "fonts/own-letra-nova.ttf"}] and now["logo"] == "images/o-logo.svg" and now["style"] == {"accent": "#c2410c", "dark": {"bg": "#101010"}, "heading": "letra-nova", "body": "letra-nova"}, now
        with open(os.path.join(project, "styles.css"), encoding="utf-8") as css, open(os.path.join(project, "index.html"), encoding="utf-8") as page:
            assert "own-letra-nova.ttf" in css.read() and "images/o-logo.svg" in page.read()
        site("style", project, "--shuffle", "--keep", "accent")
        assert look(project, "site.json")["style"]["accent"] == "#c2410c" and set(look(project, "site.json")["style"]) == {"accent", "spark", "bg", "tint", "ink", "dark", "heading", "body"}
        other = site("new", save(example), temp, "--base", "react", "--name", "outro").strip()
        site("style", other, "--theme", theme)
        assert look(other, "src", "site.json")["style"]["heading"] == "letra-nova" and os.path.isfile(os.path.join(other, "public", "fonts", "own-letra-nova.ttf"))
        site("style", other, "--heading", "archivo", "--body", "figtree", "--palette", "2")
        assert "fonts" not in look(other, "src", "site.json") and look(other, "src", "site.json")["style"]["accent"] == "#1d4ed8"
        # As cores de uma imagem, sem instalar nada: PNG e JPG, normal e progressivo
        from PIL import Image, ImageDraw
        picture = Image.new("RGB", (640, 480), "#f7f1e6")
        for i, color in enumerate(("#c0392b", "#1f6f8b", "#22303c")):
            ImageDraw.Draw(picture).rectangle((40 + i * 200, 100, 180 + i * 200, 360), fill=color)
        for kind, options in (("png", {}), ("jpg", {"quality": 90}), ("jpg", {"quality": 90, "progressive": True}), ("jpg", {"quality": 90, "subsampling": 0})):
            photo = os.path.join(temp, f"foto.{kind}")
            picture.save(photo, **options)
            found = [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in re.findall(r"^#\w{6}", site("colors", photo), re.M)]
            for wanted in ((0xf7, 0xf1, 0xe6), (0xc0, 0x39, 0x2b), (0x1f, 0x6f, 0x8b), (0x22, 0x30, 0x3c)):
                assert min(max(abs(a - b) for a, b in zip(wanted, c)) for c in found) < 8, (kind, options, found)
        site("style", project, "--colors-from", os.path.join(temp, "foto.png"))
        assert look(project, "site.json")["style"]["accent"] == "#c0392b" and look(project, "site.json")["style"]["bg"] == "#f7f1e6"
        assert "Dá um PNG ou um JPG" in site("colors", letter, ok=False)
        before = look(project, "site.json")
        for args, words in ((["--font", "nada.ttf"], "Não encontro"), (["--font", "Comic"], "Não conheço a letra"), (["--accent", "red"], "#2446ff"), (["--palette", "99"], "1 a 10"), (["--shuffle", "--keep", "x"], "--keep"), ([], "Diz o que queres mudar"), (["--logo", letter], "não é uma imagem")):
            assert words in site("style", project, *args, ok=False), args
        assert look(project, "site.json") == before  # um erro não muda nada
        # Tudo o que o guia diz que existe, existe mesmo
        script = "for (const n of ['core','model']) await import('./ui/' + n + '.js'); console.log(JSON.stringify([Object.entries(Model.BLOCKS).map(([t, f]) => [t, Object.entries(f).flatMap(([k, v]) => [k, ...Object.keys(v.fields ?? {})])]), Object.keys(Core.LOOKS), Object.keys(Core.FONTS), Model.LANGUAGES]))"
        blocks, looks, fonts, languages = json.loads(subprocess.run(["node", "--input-type=module", "-e", script], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
        for name, fields in blocks:
            row = re.search(rf"^\| `{name}` \| (.*)$", text, re.M)[1]
            assert all(f"`{field}`" in row for field in fields), (name, fields)
        assert all(f"`{word}`" in text for word in (*looks, *fonts, *languages))
        block = lambda **b: {"name": "x", "blocks": [b]}  # noqa: E731
        for wrong, words in (("{", "site.json"), ([], "objeto"), ({"name": "x"}, "pages"), ({"blocks": [{"type": "text"}]}, "name: faz falta"), (block(type="herо"), "hero, text"), (block(type="text", titel="x"), "titel: não existe. Podes usar: title"), (block(type="cards", items=[{"image": "foto.png"}]), "images/nome.png"), (block(type="cards", items={}), "lista"),
                             (block(type="hero", image="images/nada.png"), "Não encontro a imagem images/nada.png"), (block(type="hero", buttons=[{"url": "page:nada"}]), "não há a página “nada”"), ({**block(type="text"), "look": "feio"}, "estudio, cartaz"), ({**block(type="text"), "style": {"accent": "red"}}, "#2446ff"), ({**block(type="text"), "style": {"dark": {"bg": "x"}}}, "style.dark.bg"), ({**block(type="text"), "style": {"body": "minha"}}, "style.body"), ({**block(type="text"), "fonts": [{"id": "a", "file": "a.exe"}]}, "fonts/nome.woff2"), ({**block(type="text"), "logo": "images/nada.png"}, "images/nada.png"), ({**block(type="text"), "languages": ["pt", "xx"]}, "“xx”"),
                             ({"name": "x", "pages": [{"id": "en", "title": "x", "blocks": []}]}, "pages[0].id"), ({"name": "x", "pages": [{"id": "a", "title": "x", "blocks": []}, {"id": "a", "title": "y", "blocks": []}]}, "repetido"), (block(type="text", title={"pt": 3}), "title.pt"), ({"name": "x", "pages": [None]}, "pages[0]"), (block(), "type")):
            out = site("check", save(wrong), ok=False)
            assert words in out, (wrong, out)
        assert "falta traduzir para en (1): pages[0].blocks[0].title" in subprocess.run(["node", os.path.join(ROOT, "site.mjs"), "check", save({"name": "x", "languages": ["pt", "en"], "blocks": [{"type": "text", "title": {"pt": "Olá"}}]})], capture_output=True, text=True, encoding="utf-8", env={**os.environ, "LC_ALL": "pt_PT.UTF-8"}).stderr
        assert "Já existe" in site("new", save({"name": "Pão da Vila", "blocks": [{"type": "text"}]}), temp, ok=False)
        assert site("new", save({"name": "Olá: a/b?", "blocks": [{"type": "text"}]}), temp).splitlines()[-1].endswith("Olá a b")  # o nome fica, a pasta é que não pode ter esses sinais
    # Qualquer cor que a pessoa escolha tem de se ler
    script = """await import('./ui/core.js'); const { colors, contrast } = Core; let worst = 99; const any = () => '#' + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, '0');
      for (let i = 0; i < 60000; i++) { const c = colors({ bg: any(), ink: any(), accent: any() }); worst = Math.min(worst, contrast(c.ink, c.bg), contrast(c.link, c.bg), contrast(c.soft, c.bg), contrast(c['on-strong'], c.strong), contrast(c.ink, c.tint), contrast(c.link, c.tint)); } console.log(worst);"""
    worst = float(subprocess.run(["node", "--input-type=module", "-e", script], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    print(f"pior contraste em 60000 paletas ao acaso: {worst:.2f}")
    assert worst >= 4.5
    print("OK")


if __name__ == "__main__":
    main()
