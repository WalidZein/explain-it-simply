#!/bin/sh
# Bundles src/holo.js with three.js into docs/assets/holo/holo.js. Run "npm i" first.
cd "$(dirname "$0")" && npx esbuild holo.js --bundle --minify --format=esm --target=es2020 --legal-comments=eof --outfile=../docs/assets/holo/holo.js
