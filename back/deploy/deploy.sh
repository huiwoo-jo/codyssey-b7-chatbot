#!/usr/bin/env bash
set -euo pipefail

sha="${1:?Pass the merged main commit SHA}"
if [[ ! "$sha" =~ ^[0-9a-f]{40}$ ]]; then
  echo "Invalid commit SHA" >&2
  exit 2
fi

base=/opt/waymate
release="$base/releases/$sha"
unit=/etc/systemd/system/waymate.service
current="$base/current"
archive_url="https://github.com/huiwoo-jo/codyssey-b7-chatbot/archive/$sha.tar.gz"

mkdir -p "$base/releases"
if [[ -L "$current" && "$(readlink -f "$current")" == "$release" ]]; then
  curl -fsS --max-time 5 http://127.0.0.1:8000/api/health >/dev/null
  echo "Already running $sha"
  exit 0
fi

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/checkout"
curl -fsSL --retry 3 --max-time 180 "$archive_url" -o "$work/source.tar.gz"
tar -xzf "$work/source.tar.gz" --strip-components=1 -C "$work/checkout"
test -f "$work/checkout/back/main.py"
test -f "$work/checkout/back/user/requirements.txt"

# Build a complete release before switching the running service.
if [[ -d "$release" ]]; then
  rm -rf "$release"
fi
mkdir -p "$release"
cp -a "$work/checkout/back" "$release/back"
python3.11 -m venv "$release/venv"
"$release/venv/bin/python" -m pip install --no-cache-dir -r "$release/back/user/requirements.txt"
echo "$sha" > "$release/COMMIT_SHA"

# Preserve the original manual deployment as the first rollback target.
if [[ ! -L "$current" ]]; then
  ln -s "$base" "$current"
fi
previous="$(readlink -f "$current")"
if ! grep -q '/opt/waymate/current/venv/bin/uvicorn' "$unit"; then
  sed -i 's#WorkingDirectory=/opt/waymate$#WorkingDirectory=/opt/waymate/current#' "$unit"
  sed -i 's#ExecStart=/opt/waymate/venv/bin/uvicorn#ExecStart=/opt/waymate/current/venv/bin/uvicorn#' "$unit"
  systemctl daemon-reload
fi

ln -sfn "$release" "$base/current.next"
mv -Tf "$base/current.next" "$current"

healthy=false
if systemctl restart waymate.service; then
  for attempt in {1..15}; do
    if curl -fsS --max-time 5 http://127.0.0.1:8000/api/health >/dev/null; then
      healthy=true
      break
    fi
    sleep 2
  done
fi

if [[ "$healthy" != true ]]; then
  echo "New release failed health check; restoring $previous" >&2
  ln -sfn "$previous" "$base/current.rollback"
  mv -Tf "$base/current.rollback" "$current"
  systemctl restart waymate.service
  exit 1
fi

echo "WayMate deployed main commit $sha"
