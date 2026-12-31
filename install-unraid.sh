#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
docker run -e TARGET_HOMEY --rm -it --network host -v "$PWD:/app" -w /app node:24-bookworm bash -euc '
  export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=url.https://github.com/.insteadOf GIT_CONFIG_VALUE_0=ssh://git@github.com/
  npm install -g homey@4.10.0 --no-audit --no-fund
  npm ci --ignore-scripts --no-audit --no-fund
  npm test
  npm ls --all --omit=dev >/dev/null
  node -e "require(\"ecovacs-deebot\")"
  homey app validate --level debug
  homey login
  if [ -n "${TARGET_HOMEY:-}" ]; then homey select --id "$TARGET_HOMEY"; else homey select; fi
  homey app install
'
