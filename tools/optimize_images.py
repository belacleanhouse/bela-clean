#!/usr/bin/env python3
"""Otimiza uma foto para um "slot" do site Bela Clean House.

Uso:
  python tools/optimize_images.py <foto.jpg> <slot> [--fx 0.5] [--fy 0.5]

Slots (nome do arquivo gerado em assets/img/, proporção fixa e larguras):
  hero                  5:4   640/1024/1280
  servico-residencial   3:2   480/800/1200
  servico-comercial     3:2   480/800/1200
  servico-recorrente    3:2   480/800/1200
  ambiente-1/2/3        4:5   400/640/800

--fx/--fy: ponto de foco do recorte (0 = esquerda/topo, 1 = direita/base).
Gera <slot>-<largura>.webp e imprime a cor média (usada como placeholder).
Requer Pillow:  pip install pillow
"""
import argparse
import os
import sys

from PIL import Image, ImageOps

SLOTS = {
    "hero": ((5, 4), (640, 1024, 1280)),
    "servico-residencial": ((3, 2), (480, 800, 1200)),
    "servico-comercial": ((3, 2), (480, 800, 1200)),
    "servico-recorrente": ((3, 2), (480, 800, 1200)),
    "ambiente-1": ((4, 5), (400, 640, 800)),
    "ambiente-2": ((4, 5), (400, 640, 800)),
    "ambiente-3": ((4, 5), (400, 640, 800)),
}
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "img")


def crop_ratio(im, ratio, fx, fy):
    rw, rh = ratio
    w, h = im.size
    if w * rh > h * rw:  # mais larga que o alvo: corta laterais
        nw = round(h * rw / rh)
        x = round((w - nw) * fx)
        return im.crop((x, 0, x + nw, h))
    nh = round(w * rh / rw)  # mais alta: corta topo/base
    y = round((h - nh) * fy)
    return im.crop((0, y, w, y + nh))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("slot", choices=sorted(SLOTS))
    ap.add_argument("--fx", type=float, default=0.5)
    ap.add_argument("--fy", type=float, default=0.5)
    ap.add_argument("--quality", type=int, default=72)
    a = ap.parse_args()

    ratio, widths = SLOTS[a.slot]
    im = ImageOps.exif_transpose(Image.open(a.src)).convert("RGB")
    im = crop_ratio(im, ratio, a.fx, a.fy)
    os.makedirs(OUT, exist_ok=True)
    for w in widths:
        if w > im.width:
            continue
        h = round(w * ratio[1] / ratio[0])
        im.resize((w, h), Image.LANCZOS).save(
            os.path.join(OUT, f"{a.slot}-{w}.webp"), "WEBP", quality=a.quality, method=6
        )
    r, g, b = im.resize((1, 1), Image.BOX).getpixel((0, 0))
    print(f"{a.slot}: ok  cor média #{r:02X}{g:02X}{b:02X}", file=sys.stdout)


if __name__ == "__main__":
    main()
