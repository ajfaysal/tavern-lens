#!/usr/bin/env python3
"""Build 1920x1080 stills for the Tavern Lens demo video (title, end card,
terminal captures). Terminal text is verbatim output from real runs."""
from PIL import Image, ImageDraw, ImageFont

W, H = 1920, 1080
BG = (15, 13, 10)
AMBER = (245, 176, 65)
CREAM = (255, 244, 214)
MUTED = (200, 180, 140)
GREEN = (120, 220, 130)
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
SANS_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
OUT = "/home/hatch/workspace/hackathons/gnome-tavern/video"

def font(path, size):
    return ImageFont.truetype(path, size)

def centered(draw, y, text, fnt, color):
    w = draw.textlength(text, font=fnt)
    draw.text(((W - w) / 2, y), text, font=fnt, fill=color)

def title_card():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.rectangle([760, 300, 1160, 306], fill=AMBER)
    centered(d, 340, "TAVERN LENS", font(SANS_B, 130), AMBER)
    centered(d, 510, "A due-diligence board for Gno.land realms", font(SANS, 46), CREAM)
    centered(d, 620, "Register a realm. Review it 1-5. See what the tavern thinks.", font(SANS, 34), MUTED)
    d.rectangle([760, 720, 1160, 724], fill=AMBER)
    centered(d, 770, "Gnome Tavern Hackathon  ·  Gno.land", font(SANS, 32), MUTED)
    centered(d, 830, "Board shown from a local devnet - testnet deployment in progress", font(SANS, 28), (160, 140, 100))
    img.save(f"{OUT}/title.png")

def end_card():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.rectangle([760, 250, 1160, 256], fill=AMBER)
    centered(d, 290, "TAVERN LENS", font(SANS_B, 96), AMBER)
    centered(d, 430, "Built for the Gnome Tavern Hackathon", font(SANS, 40), CREAM)
    lines = [
        ("Repo (to be created):  github.com/ajfaysal/tavern-lens", 560),
        ("Realm:  gno.land/r/g1xkyxhq9z9mv3f2wsrkjqavmlz2cvm3dth3xf6r/tavernlens", 640),
        ("Testnet: Onyx (onyx-1)  ·  Demo: local devnet + live testnet lookup", 720),
        ("Author: MD Faysal Howlader (@0xFaysalAI)", 800),
    ]
    for text, y in lines:
        centered(d, y, text, font(SANS, 32), MUTED)
    img.save(f"{OUT}/end.png")

def terminal_card(path, lines, title):
    img = Image.new("RGB", (W, H), (10, 10, 10))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 64], fill=(30, 26, 20))
    d.text((40, 14), title, font=font(MONO, 30), fill=AMBER)
    f = font(MONO, 27)
    y = 100
    for text, color in lines:
        d.text((60, y), text, font=f, fill=color)
        y += 42
    img.save(path)

def test_card():
    raw = open("/tmp/test-output.txt").read().splitlines()
    lines = [("$ gno test -v .", AMBER)]
    for ln in raw:
        if not ln.strip():
            continue
        ln = ln.expandtabs(8)
        color = GREEN if "PASS" in ln or ln.startswith("ok ") else CREAM
        lines.append((ln, color))
    terminal_card(f"{OUT}/test.png", lines, "realm/tavernlens  —  gno test")

def tx_card():
    lines = [
        ("$ gnokey maketx call --pkgpath \"gno.land/r/g1xkyxhq9z9mv3f2wsrkjqavmlz2cvm3dth3xf6r/tavernlens\"", AMBER),
        ("    --func ReviewRealm --args \"1\" --args \"5\" --args \"Simple and works.\"", AMBER),
        ("    --gas-fee 10000000ugnot --gas-wanted 10000000 --chainid dev", AMBER),
        ("    --remote 127.0.0.1:26657 --broadcast tavern", AMBER),
        ("", CREAM),
        ("(0 int)   <- 0 = updated an earlier review by the same address", CREAM),
        ("OK!", GREEN),
        ("GAS USED:    2469733", CREAM),
        ("HEIGHT:      15", CREAM),
        ("TOTAL TX COST:  10001500ugnot", CREAM),
        ("TX HASH:     FL54vVFSwqreyspP6oxtt5jX/jcmy3gzmnOJXprkr1A=", CREAM),
        ("", CREAM),
        ("Register + review on the local devnet - the board updates.", MUTED),
    ]
    terminal_card(f"{OUT}/tx.png", lines, "local devnet  —  gnokey transaction")

if __name__ == "__main__":
    title_card()
    end_card()
    test_card()
    tx_card()
    print("stills done")
