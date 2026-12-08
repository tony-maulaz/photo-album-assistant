#!/bin/bash
# Télécharge des photos libres de démonstration (picsum.photos), sans aucune information personnelle :
# la graine est un simple numéro. Paysage 1600×1200, une sur cinq en portrait 1200×1600.
# Usage : telecharger.sh DOSSIER NOMBRE
set -u
DOSSIER="$1"
NOMBRE="$2"
mkdir -p "$DOSSIER"
un() {
  i="$1"
  f="$DOSSIER/base_$(printf '%03d' "$i").jpg"
  [ -s "$f" ] && return 0
  if [ $((i % 5)) -eq 0 ]; then dims="1200/1600"; else dims="1600/1200"; fi
  curl -sS -L -m 60 --retry 3 -A "demo-client" -o "$f" "https://picsum.photos/seed/demo$i/$dims" || rm -f "$f"
}
export -f un
export DOSSIER
seq 1 "$NOMBRE" | xargs -P 8 -I{} bash -c 'un {}'
ls "$DOSSIER" | wc -l
