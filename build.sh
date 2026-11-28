#!/usr/bin/env sh
# Cloudflare Pages: set Build command to `sh build.sh` or `npm run build` (not the Hugo preset `hugo`).
set -e
cd "$(dirname "$0")"
exec npm run build