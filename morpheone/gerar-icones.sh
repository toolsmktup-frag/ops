#!/bin/sh
# Gera os ícones do Ops a partir do símbolo "Ciclo" (simbolo/ops-simbolo*.svg).
# Rodar no Mac, da pasta morpheone/: sh gerar-icones.sh   (precisa do ImageMagick 7)
set -eu
cd "$(dirname "$0")"
ESCURO='#0B0A10'; CLARO='#F6F4FA'
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
# símbolo grande, recortado justo, com fundo transparente
magick -background none -density 1200 simbolo/ops-simbolo.svg -trim +repage "$T/s-escuro.png"
magick -background none -density 1200 simbolo/ops-simbolo-claro.svg -trim +repage "$T/s-claro.png"
# ícone quadrado: fundo + símbolo ocupando $3 % do lado
quadrado() { lado=$1; fundo=$2; pct=$3; sim=$4; saida=$5
  s=$(( lado * pct / 100 ))
  magick "$sim" -resize ${s}x${s} -background "$fundo" -gravity center -extent ${lado}x${lado} "$saida"; }
quadrado 64  "$ESCURO" 78 "$T/s-escuro.png" public/favicon.png
quadrado 180 "$ESCURO" 56 "$T/s-escuro.png" public/apple-touch-icon.png
quadrado 192 "$ESCURO" 56 "$T/s-escuro.png" public/icon-192.png
quadrado 512 "$ESCURO" 56 "$T/s-escuro.png" public/icon-512.png
# telas de abertura do iOS: símbolo com 15,2 % da largura, no centro
for f in public/launch/*.png; do
  nome=$(basename "$f" .png); medida=${nome%-dark}; w=${medida%x*}; h=${medida#*x}
  s=$(( w * 152 / 1000 ))
  case "$nome" in *-dark) fundo=$ESCURO; sim="$T/s-escuro.png";; *) fundo=$CLARO; sim="$T/s-claro.png";; esac
  magick -size ${w}x${h} "xc:$fundo" \( "$sim" -resize ${s}x${s} \) -gravity center -composite "$f"
done
# tela de carregamento do app: placa escura de cantos arredondados, 240 px
magick -size 240x240 xc:none -fill "$ESCURO" -draw "roundrectangle 20,20 219,219 44,44" \( "$T/s-escuro.png" -resize 118x118 \) -gravity center -composite splash.png
# SVG da aba: troca de cor com o tema do sistema
cat > public/icon.svg <<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="-110 -110 220 220" role="img" aria-label="Ops"><title>Ops</title><style>.l{fill:#C3A5FF}.n{fill:#DCE1E8}@media (prefers-color-scheme:light){.l{fill:#7035AA}.n{fill:#160F22}}</style><g class="l"><path d="M-58 -100H37V-65L13 -41H-17L-41 -17V45L-77 81L-100 58V-58Z"/><path d="M47 -100H58L100 -58V42H70L41 13V-17L22 -36L47 -61Z"/><path d="M-70 88L-31 49V27L-17 41H17L36 22L66 52H100V58L58 100H-58Z"/></g><path class="n" d="M0 -28L28 0L0 28L-28 0Z"/></svg>
SVG
cp public/icon.svg public/icon-tab.svg
# marca da página de entrada: placa escura com o símbolo
cat > public/landing/mark.svg <<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 100 100" role="img" aria-label="Ops"><rect width="100" height="100" rx="22" fill="#0B0A10"/><g transform="translate(50 50) scale(0.29)"><g fill="#C3A5FF"><path d="M-58 -100H37V-65L13 -41H-17L-41 -17V45L-77 81L-100 58V-58Z"/><path d="M47 -100H58L100 -58V42H70L41 13V-17L22 -36L47 -61Z"/><path d="M-70 88L-31 49V27L-17 41H17L36 22L66 52H100V58L58 100H-58Z"/></g><path d="M0 -28L28 0L0 28L-28 0Z" fill="#DCE1E8"/></g></svg>
SVG
echo "ícones gerados"
