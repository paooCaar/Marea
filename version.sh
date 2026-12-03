#!/bin/bash
# Cambia el número de versión de todos los archivos para que el navegador
# descargue siempre la versión nueva (evita mezclar archivos viejos y nuevos).
# Uso: ./version.sh 7
V=${1:?Indica el número de versión, por ejemplo: ./version.sh 7}
cd "$(dirname "$0")"
sed -i.bak -E "s/(\.js|\.css)(\?v=[0-9A-Za-z_]+)?\"/\1?v=$V\"/g" index.html
for f in js/*.js; do
  sed -i.bak -E "s#(from '\./[a-z]+\.js)(\?v=[0-9A-Za-z_]+)?'#\1?v=$V'#g" "$f"
done
rm -f index.html.bak js/*.bak
echo "Versión actualizada a $V"
