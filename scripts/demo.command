#!/bin/bash
cd "$(dirname "$0")/.." || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
set -e
if [ ! -d node_modules ]; then npm ci; fi
npm test
npm run render
npm run upload
open output/short.mp4
