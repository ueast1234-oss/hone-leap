#!/usr/bin/env bash
set -euo pipefail

# =========================================================
# HONE <-> Google Drive (gdrive CLI) 自動同期スクリプト
# 使い方:
#   bash scripts/sync-drive.sh pull-csv   # 02_data/ -> ./data/ (差分のみ)
#   bash scripts/sync-drive.sh push-code  # 本体コード一式 -> 01_latest_code/ (同名上書き)
#   bash scripts/sync-drive.sh all        # pull-csv と push-code を両方実行
# =========================================================

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

FOLDER_CODE_ID="${HONE_DRIVE_CODE_ID:-1jRId1rOcG8xAAxoO3XgcWyRq2SMenAHv}"
FOLDER_DATA_ID="${HONE_DRIVE_DATA_ID:-19a9hpSsZ47RrnQj4SWxm4jvQbuQn8_fG}"

CSV_FILES=("examples.csv" "derivatives.csv" "notes.csv")
CODE_FILES=(
  "index.html"
  "style.css"
  "app.js"
  "sw.js"
  "manifest.json"
  "firebase-config.js"
  "admin.html"
  "admin.css"
  "admin.js"
)

if ! command -v gdrive >/dev/null 2>&1; then
  echo "ERROR: gdrive CLI が見つかりません。Google Drive プラグインが有効か確認してください。" >&2
  exit 1
fi

file_hash() {
  shasum -a 256 "$1" | awk '{print $1}'
}

run_gdrive_retry() {
  local attempt=1
  local max_attempts=6
  local out=""
  while [ "$attempt" -le "$max_attempts" ]; do
    if out="$("$@" 2>&1)"; then
      printf '%s\n' "$out"
      return 0
    fi
    if printf '%s' "$out" | grep -q -E "RATE_LIMIT_EXCEEDED|rateLimitExceeded|userRateLimitExceeded"; then
      sleep $((attempt * 2))
      attempt=$((attempt + 1))
      continue
    fi
    printf '%s\n' "$out" >&2
    return 1
  done
  printf '%s\n' "$out" >&2
  return 1
}

pull_csv() {
  echo "=== [1] Google Drive (02_data/) -> ./data/ CSV差分チェック ==="
  local list_json
  list_json="$(run_gdrive_retry gdrive readonly ls "$FOLDER_DATA_ID" --json)"
  local tmp_dir="/tmp/hone_drive_csv_$$"
  mkdir -p "$tmp_dir" "$REPO_ROOT/data"
  trap 'rm -rf "$tmp_dir"' RETURN

  local updated=()
  for name in "${CSV_FILES[@]}"; do
    local fid
    fid="$(printf '%s' "$list_json" | /usr/bin/jq -r --arg n "$name" '.[] | select(.name == $n and .mimeType != "application/vnd.google-apps.folder") | .id' | head -n 1)"
    if [ -z "$fid" ]; then
      echo "  [SKIP] $name (02_data/ に存在しません)"
      continue
    fi
    local tmp_file="$tmp_dir/$name"
    local dst="$REPO_ROOT/data/$name"
    run_gdrive_retry gdrive readonly download "$fid" --out "$tmp_file" >/dev/null
    if [ -f "$dst" ] && [ "$(file_hash "$tmp_file")" = "$(file_hash "$dst")" ]; then
      echo "  [SAME] $name (差分なし)"
    else
      cp -f "$tmp_file" "$dst"
      echo "  [UPDATED] $name -> ./data/$name"
      updated+=("$name")
    fi
  done

  if [ "${#updated[@]}" -eq 0 ]; then
    echo "CSV更新: なし"
  else
    echo "CSV更新あり: ${updated[*]}"
  fi
}

push_code() {
  echo "=== [3] 最新コード一式 -> Google Drive (01_latest_code/) 上書き同期 ==="
  local list_json
  list_json="$(run_gdrive_retry gdrive readonly ls "$FOLDER_CODE_ID" --json)"
  local synced=()

  for name in "${CODE_FILES[@]}"; do
    local src="$REPO_ROOT/$name"
    if [ ! -f "$src" ]; then
      continue
    fi
    local fid
    fid="$(printf '%s' "$list_json" | /usr/bin/jq -r --arg n "$name" '.[] | select(.name == $n and .mimeType != "application/vnd.google-apps.folder") | .id' | head -n 1)"
    if [ -n "$fid" ]; then
      run_gdrive_retry gdrive mutate update "$fid" "$src" >/dev/null
      echo "  [UPDATED] $name (id: $fid)"
    else
      run_gdrive_retry gdrive mutate upload "$src" --parent "$FOLDER_CODE_ID" >/dev/null
      echo "  [UPLOADED] $name"
    fi
    synced+=("$name")
  done
  echo "同期完了 (${#synced[@]} ファイル): ${synced[*]}"
}

MODE="${1:-all}"
case "$MODE" in
  pull-csv)
    pull_csv
    ;;
  push-code)
    push_code
    ;;
  all)
    pull_csv
    push_code
    ;;
  *)
    echo "Usage: $0 [pull-csv|push-code|all]" >&2
    exit 2
    ;;
esac
