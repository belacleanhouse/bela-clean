# Bela Clean House

Site institucional estático (HTML5 + CSS3 + JS puro, sem build) para limpeza residencial e comercial em Campo Grande – MS.

## Estrutura

```
index.html
assets/styles.css      # tema claro (padrão) e escuro via [data-theme="dark"]
assets/main.js         # toggle de tema, reveals, parallax leve, barra de progresso
assets/favicon.svg
assets/logo.png
assets/og-image.png    # 1200x630
robots.txt
sitemap.xml
vercel.json
```

## Como trocar as fotos

As fotos ficam em `assets/img/` com nomes e proporções fixos, então não é preciso mexer no HTML/CSS.

| Slot | Proporção | Larguras geradas |
|---|---|---|
| `hero` | 5:4 | 640 / 1024 / 1280 |
| `servico-residencial`, `servico-comercial`, `servico-recorrente` | 3:2 | 480 / 800 / 1200 |
| `ambiente-1`, `ambiente-2`, `ambiente-3` | 4:5 | 400 / 640 / 800 |

Com Python + Pillow (`pip install pillow`), uma foto qualquer vira os três tamanhos WebP, já recortada na proporção certa:

```
python tools/optimize_images.py minha-foto.jpg hero --fx 0.5 --fy 0.5
```

`--fx/--fy` (0 a 1) escolhem o ponto de foco do recorte. O script imprime a cor média da foto; ela pode ser usada em `style="--ph:#RRGGBB"` (placeholder enquanto a imagem carrega). Depois atualize o `alt` no `index.html` e `assets/img/CREDITS.md`.

As fotos atuais são ilustrativas (Pexels). Veja `assets/img/CREDITS.md`.

## Movimento

`assets/main.js` usa um loop `requestAnimationFrame` com interpolação para a barra de progresso, o balanço das folhas e o parallax interno das fotos. Com `prefers-reduced-motion`, nada disso roda e o conteúdo aparece direto. Sem JS (ou se o `main.js` não carregar em 3 s), tudo fica visível.

## Rodar localmente

```
python -m http.server 8080
```

Abra http://localhost:8080.

## Deploy (Vercel)

Importe o repositório como projeto estático (sem build command, sem output directory). O `vercel.json` já define headers e cache.

## Instagram

O perfil `https://www.instagram.com/belacleanhouse/` aparece no rodapé (`.social-link`) e no `sameAs` do JSON-LD, ambos em `index.html`. Se o perfil mudar, altere nos dois lugares.

## Ao definir o domínio definitivo

Troque `https://bela-clean.vercel.app` em: `index.html` (canonical, Open Graph, Twitter, JSON-LD), `robots.txt` e `sitemap.xml`.
