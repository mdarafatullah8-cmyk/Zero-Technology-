#!/usr/bin/env bash
set -euo pipefail

HOSTED_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CANONICAL_ROOT="${GITHUB_SYNC_REPO:-/home/ubuntu/arman-shopify-storefront}"

if [[ ! -d "$CANONICAL_ROOT/.git" ]]; then
  echo "[github-sync] Canonical repository not found: $CANONICAL_ROOT" >&2
  exit 1
fi

if ! git -C "$HOSTED_ROOT" diff-tree --no-commit-id --name-only -r HEAD >/dev/null 2>&1; then
  echo "[github-sync] Not running from a hosted Git commit; skipping."
  exit 0
fi

find "$CANONICAL_ROOT" -mindepth 1 -maxdepth 1 ! -name '.git' -exec rm -rf {} +
tar -C "$HOSTED_ROOT" \
  --exclude='.git' \
  --exclude='.project-config.json' \
  --exclude='.manus-logs' \
  --exclude='node_modules' \
  --exclude='dist' \
  --exclude='.env' \
  --exclude='.env.*' \
  -cf - . | tar -C "$CANONICAL_ROOT" -xf -

if [[ -z "$(git -C "$CANONICAL_ROOT" status --short)" ]]; then
  echo "[github-sync] GitHub repository already matches hosted project."
  exit 0
fi

SOURCE_COMMIT="$(git -C "$HOSTED_ROOT" rev-parse --short HEAD)"
git -C "$CANONICAL_ROOT" add -A
git -C "$CANONICAL_ROOT" commit -m "sync: hosted WebDev checkpoint $SOURCE_COMMIT"
git -C "$CANONICAL_ROOT" push origin main

echo "[github-sync] Pushed hosted checkpoint $SOURCE_COMMIT to GitHub main."
