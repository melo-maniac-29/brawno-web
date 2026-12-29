#!/bin/sh
# The built site as Cloudflare Pages serves it, with a stand-in for the service bound as SERVICE. Both run in
# one process: across two, wrangler's local link drops requests under load. No Cloudflare account is used:
# wrangler's own settings go into .xdg in this folder.
set -e
cd "$(dirname "$0")/.."
export XDG_CONFIG_HOME="$PWD/.xdg" WRANGLER_SEND_METRICS=false WRANGLER_REGISTRY_PATH="$PWD/.xdg/registry" CI=1
unset CLOUDFLARE_API_TOKEN CLOUDFLARE_API_KEY CLOUDFLARE_ACCOUNT_ID
rm -rf .wrangler/state # no page kept from an earlier run
exec npx wrangler pages dev -c wrangler.jsonc -c test/fake-service/wrangler.jsonc --ip 127.0.0.1 --port 8788
