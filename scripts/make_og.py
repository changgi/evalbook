#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Evalbook 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (244, 242, 234)
CARD = (255, 254, 250)
INK = (26, 28, 20)
INK2 = (38, 42, 28)
MUT = (75, 80, 68)
FAINT = (91, 97, 83)
RULE = (213, 210, 192)
INDIGO = (38, 48, 79)
INDIGO2 = (59, 74, 117)
AMBER = (138, 90, 18)
GREEN = (47, 90, 52)
TRACK = (231, 227, 212)
CREAM = (238, 241, 248)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Evalbook">\n'
    '<rect width="64" height="64" rx="13" fill="#26304f"/>\n'
    '<rect x="14" y="12" width="36" height="40" rx="4" fill="#eef1f8"/>\n'
    '<path d="M20 22h11M20 30h11M20 38h7" stroke="#26304f" stroke-width="2.6" stroke-linecap="round"/>\n'
    '<circle cx="41" cy="22" r="3" fill="#8a5a12"/>\n'
    '<circle cx="41" cy="30" r="3" fill="#8a5a12"/>\n'
    '<circle cx="34" cy="38" r="3" fill="#8a5a12"/>\n'
    '<path d="M33 38l1.6 1.6 3.2-3.4" stroke="#eef1f8" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n'
    '</svg>\n'
)


def sheet(d, s, cx, cy, paper, ink):
    w, h = 30 * s, 38 * s
    d.rounded_rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], radius=max(1, int(4 * s)), fill=paper)
    for i, ln in enumerate((12, 12, 8)):
        y = cy - h / 2 + (10 + i * 8) * s
        d.line([cx - 9 * s, y, cx - 9 * s + ln * s, y], fill=ink, width=max(1, int(2.2 * s)))
    for i in range(3):
        d.ellipse([cx + 4 * s, cy - h / 2 + (8 + i * 8) * s, cx + 9 * s, cy - h / 2 + (13 + i * 8) * s], fill=AMBER if i < 2 else GREEN)


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=INDIGO)
        sheet(d, s * 1.02, 32 * s, 32 * s, CREAM, INDIGO)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(236, 233, 220), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(236, 233, 220), width=1)
    d.rectangle([0, 0, W, 10], fill=INDIGO)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=INDIGO)
    sheet(d, 1.35, 91, 81, CREAM, INDIGO)
    d.text((136, 50), "Evalbook", font=serif_b(40), fill=INK)
    d.text((138, 106), "기록관리 평가 판정 · does this self-assessment hold up", font=sans(16), fill=MUT)

    d.text((64, 172), "이 자체평가,", font=serif_b(52), fill=INK)
    d.text((64, 238), "근거가 있나", font=serif_b(52), fill=INK)
    d.text((64, 334), "지표 구조·실적값·근거자료·자체점수·목표·감점·검토·공개를", font=sans(20), fill=INK2)
    d.text((64, 370), "여덟 신호로 지표마다 짚습니다.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 한빛부처 자체평가표", font=sans_b(18), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(247, 236, 217), outline=AMBER, width=2)
    d.text((798, 198), "C", font=serif_b(40), fill=AMBER)
    d.text((866, 190), "72.0", font=serif_b(50), fill=INDIGO)
    d.text((1006, 218), "/ 100", font=mono(21), fill=FAINT)

    bars = [("지표 구조", 0.90), ("실적값", 0.70), ("근거자료", 0.40), ("자체점수", 0.70),
            ("목표·전년", 0.90), ("감점·가점", 0.80), ("검토·확인", 0.70), ("공개·환류", 0.80)]
    y = 292
    for name, ratio in bars:
        d.text((770, y - 2), name, font=sans(12), fill=MUT)
        L, R = 856, 1112
        d.rounded_rectangle([L, y, R, y + 8], radius=4, fill=TRACK)
        col = AMBER if ratio < 0.7 else (GREEN if ratio >= 0.8 else (86, 96, 130))
        d.rounded_rectangle([L, y, L + int((R - L) * ratio), y + 8], radius=4, fill=col)
        y += 23
    d.text((770, 482), "지표 10개 · 지적 19건 · 전송 0", font=sans(15), fill=MUT)
    d.text((64, 540), "changgi.github.io/evalbook · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
