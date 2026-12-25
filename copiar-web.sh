#!/bin/sh
# Copia la web de Kalean dentro de la app (sin el panel ni archivos de servidor)
set -e
SRC="${1:-../estafeta/cf/kalean}"
rm -rf www && mkdir www
cp -R "$SRC"/. www/
rm -rf www/.git www/.github www/CNAME www/.nojekyll www/node_modules
rm -f www/_headers www/stats.html www/revisar.html www/robots.txt www/sitemap.xml www/sw.js
echo "Web copiada en www/"
