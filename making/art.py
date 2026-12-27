"""Desenha as imagens dos exemplos, em SVG. Uso: python making/art.py"""
import math
import os
import random

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "ui", "images")


def save(name, w, h, body):
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as file:
        file.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{"".join(body)}</svg>\n')


rect = lambda x, y, w, h, c, r=0: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"' + (f' rx="{r}"' if r else "") + "/>"  # noqa: E731
circle = lambda x, y, r, c: f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'  # noqa: E731
path = lambda d, c, extra="": f'<path d="{d}" fill="{c}"{extra}/>'  # noqa: E731

# Três cartazes: um sol sobre linhas, uma grelha de quartos de círculo, e folhas.
body = [rect(0, 0, 1200, 900, "#0b6e63"), circle(760, 380, 250, "#ffb454")]
body += [rect(0, 470 + i * 62, 1200, 16 + i * 6, "#f3f6f8" if i % 2 else "#083f3a") for i in range(7)]
body += [path("M140 900V300a130 130 0 0 1 260 0V900Z", "#e8573f")]
save("trabalho-1.svg", 1200, 900, body)
random.seed(4)
body, colors = [rect(0, 0, 1200, 900, "#f1e4d3")], ["#20324d", "#e8573f", "#ffb454", "#5aa9a0"]
for y in range(3):
    for x in range(4):
        c, turn = colors[(x + y * 3) % 4], random.randrange(4)
        body.append(f'<g transform="translate({x * 300 + 150} {y * 300 + 150}) rotate({turn * 90})">' + path("M-150 -150A300 300 0 0 1 150 150H-150Z", c) + circle(-60, 60, 34, colors[(x + y * 3 + 1) % 4]) + "</g>")
save("trabalho-2.svg", 1200, 900, body)
body = [rect(0, 0, 1200, 900, "#20324d")]
for i in range(9):
    x, tall = 90 + i * 130, 330 + 190 * abs(math.sin(i * 1.7))
    body.append(path(f"M{x} 900V{900 - tall:.0f}", "none", ' stroke="#5aa9a0" stroke-width="10"'))
    for k in range(4):
        y, side = 900 - tall + k * 95, 1 if (i + k) % 2 else -1
        body.append(path(f"M{x} {y + 80:.0f}q{side * 95} -10 {side * 80} -100q{side * -85} 10 {side * -80} 100Z", ["#5aa9a0", "#ffb454", "#f1e4d3"][(i + k) % 3]))
save("trabalho-3.svg", 1200, 900, body)

# A janela de uma app.
body = [rect(0, 0, 1200, 900, "#dfe5ff"), rect(90, 90, 1020, 720, "#ffffff", 28), path("M118 90H1082a28 28 0 0 1 28 28V170H90V118a28 28 0 0 1 28 -28Z", "#111827"), *(circle(136 + i * 36, 130, 10, c) for i, c in enumerate(("#ff6b5e", "#ffcf3f", "#4cc38a")))]
body += [rect(130, 215, 230, 36, "#2446ff", 8), *(rect(130, 285 + i * 62, 190 - i % 3 * 35, 20, "#c4cbe0", 6) for i in range(7))]
body += [rect(410, 215, 650, 240, "#eef1fb", 16), path("M440 420L560 340L660 372L780 270L890 310L1030 240", "none", ' stroke="#2446ff" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"')]
body += [part for i in range(3) for part in (rect(410 + i * 224, 490, 202, 270, "#eef1fb", 16), circle(460 + i * 224, 545, 26, ("#2446ff", "#ff6b5e", "#4cc38a")[i]), rect(434 + i * 224, 600, 150, 20, "#111827", 6), rect(434 + i * 224, 640, 120, 16, "#c4cbe0", 6), rect(434 + i * 224, 672, 140, 16, "#c4cbe0", 6))]
save("app.svg", 1200, 900, body)

# Um cenário de jogo, aos quadradinhos de 20.
P = 20
random.seed(11)
body = [rect(0, 0, 1280, 720, "#241d5c"), rect(0, 300, 1280, 420, "#3d2a86"), rect(0, 440, 1280, 280, "#6a3aa6")]
body += [rect(random.randrange(64) * P, random.randrange(14) * P, 6, 6, "#f0edff") for _ in range(46)]
for dx, dy, w in ((0, 0, 4), (-1, 1, 6), (-2, 2, 8), (-2, 3, 8), (-2, 4, 8), (-1, 5, 6), (0, 6, 4)):
    body.append(rect((47 + dx) * P, (4 + dy) * P, w * P, P, "#ffd23f"))
for x in range(64):
    top = 25 + round(3 * math.sin(x / 7) + 2 * math.sin(x / 3.1))
    body.append(rect(x * P, top * P, P, 720 - top * P, "#4a2b8c"))
for x in range(64):
    top = 32 if not 26 <= x <= 31 else 36
    body += [rect(x * P, top * P, P, P, "#55d6a7"), rect(x * P, (top + 1) * P, P, 720, "#1a1640")]
body += [rect(x * P, y * P, w * P, P, "#55d6a7") for x, y, w in ((18, 24, 7), (33, 21, 8), (46, 26, 6))]
body += [part for x, y in ((20, 21), (23, 21), (35, 18), (39, 18), (48, 23)) for part in (rect(x * P, y * P, P, P, "#ffd23f"), rect(x * P + 6, y * P + 4, 6, 12, "#fff6cc"))]
hero = ("..aaaa..", ".aaaaaa.", ".abbabb.", ".aaaaaa.", "..cccc..", ".cccccc.", "..c..c..")
body += [rect(200 + x * 14, 640 - 7 * 14 + y * 14, 14, 14, {"a": "#ff8f6b", "b": "#1a1640", "c": "#5ad1ff"}[k]) for y, row in enumerate(hero) for x, k in enumerate(row) if k != "."]
save("jogo.svg", 1280, 720, body)

# Balões, fitas e confettis.
random.seed(2)
body = [circle(600, 600, 560, "#2b1760")]
for _ in range(70):
    a, r = random.random() * math.tau, 540 * math.sqrt(random.random())
    body.append(f'<rect x="{600 + r * math.cos(a):.0f}" y="{600 + r * math.sin(a):.0f}" width="26" height="12" fill="{random.choice(["#ff6f91", "#ffd84d", "#4fd0bd", "#fff1b8"])}" transform="rotate({random.randrange(180)} {600 + r * math.cos(a):.0f} {600 + r * math.sin(a):.0f})"/>')
for x, y, r, c, s in ((420, 480, 165, "#ff6f91", "#ffa3b8"), (760, 420, 185, "#4fd0bd", "#9be8db"), (600, 640, 150, "#fff1b8", "#ffffff")):
    body += [path(f"M{x} {y + r * 1.15:.0f}q-40 120 10 220t-10 200", "none", ' stroke="#fff1b8" stroke-width="6"'), f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * 1.15:.0f}" fill="{c}"/>', path(f"M{x - 18} {y + r * 1.15 + 22:.0f}l18 -30l18 30Z", c), f'<ellipse cx="{x - r * .4:.0f}" cy="{y - r * .5:.0f}" rx="{r * .16:.0f}" ry="{r * .28:.0f}" fill="{s}" transform="rotate(25 {x - r * .4:.0f} {y - r * .5:.0f})"/>']
save("festa.svg", 1200, 1200, body)
