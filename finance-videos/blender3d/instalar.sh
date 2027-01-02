#!/usr/bin/env bash
# Instala el taller 3D realista: Blender + personajes MakeHuman + utilería Poly Haven. ~3 GB y unos minutos; va FUERA del repo.
#   bash blender3d/instalar.sh            → ~/.costa3d  (o COSTA3D=/otra/ruta)
# Licencias: Blender y MPFB son GPL (programa, no afecta al video). Cuerpos, ropa, pelo, texturas y objetos: CC0, libres para uso comercial.
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"; export COSTA3D="${COSTA3D:-$HOME/.costa3d}"; mkdir -p "$COSTA3D/packs" "$COSTA3D/home"; cd "$COSTA3D"
[ -x v/bin/python ] || { python3.13 -m venv v; v/bin/pip -q install bpy==5.3.1 numpy; }
MH=https://files.makehumancommunity.org
[ -d mpfb2 ] || git clone -q --depth 1 https://github.com/makehumancommunity/mpfb2
[ -f mpfb.zip ] || (cd mpfb2/src && python3 -c "import shutil;shutil.make_archive('$COSTA3D/mpfb','zip','mpfb')")
baja() { [ -d "packs/$1" ] || { curl -fsSL --retry 3 -o "packs/$1.zip" "$MH/$2" && mkdir -p "packs/$1" && python3 -I -m zipfile -e "packs/$1.zip" "packs/$1" && rm "packs/$1.zip"; }; }
baja makehuman_system_assets_cc0 asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip &
for p in hair01 skins01 shirts01 pants01 shoes01 hats01 dress01 eyebrows01 eyelashes01; do baja ${p}_cc0 asset_packs/$p/${p}_cc0.zip & done
baja faceunits01 functional/faceunits01.zip & baja haireditor functional/haireditor.zip &
wait
[ -d ph ] || python3 "$AQUI/baja_utileria.py"
[ -d home/extensions ] || BLENDER_USER_RESOURCES="$COSTA3D/home" v/bin/python -W ignore - <<'PY'
import bpy,os
bpy.ops.extensions.package_install_files(filepath=os.path.abspath('mpfb.zip'),repo='user_default',enable_on_install=True,overwrite=True); bpy.ops.wm.save_userpref()
PY
echo "listo: $COSTA3D"
