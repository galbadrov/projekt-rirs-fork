#!/usr/bin/env bash
set -euo pipefail
# Project-wide scanners see only changed sources and the dependency inventories.
scope=$(mktemp -d)
git diff --name-only -z --diff-filter=ACMRT "$1" HEAD > "$scope.files"
has_ts=false
while IFS= read -r -d '' path; do
  case "/$path" in
    /.github/scripts/eslint.config.mjs) continue ;;
    */node_modules/*|*/generated/*|*/dist/*|*/build/*|*/coverage/*|*/out/*) continue ;;
    *.ts|*.tsx|*.mts|*.cts|*.js|*.jsx|*.mjs|*.cjs)
      case "$path" in *.ts|*.tsx|*.mts|*.cts) has_ts=true ;; esac
      test ! -L "$path"
      mkdir -p "$scope/$(dirname "$path")"
      cp "$path" "$scope/$path" ;;
  esac
done < "$scope.files"
for app in backend frontend e2e mcp-server; do
  mkdir -p "$scope/$app"
  cp "$app"/package{,-lock}.json "$scope/$app/"
done
cp .mega-linter.yml .semgrep.yml .jscpd.json .github/scripts/eslint.config.mjs "$scope/"
status=0
docker run --rm --platform linux/amd64 -v "$scope:/tmp/lint" -e DEFAULT_WORKSPACE=/tmp/lint \
  ghcr.io/oxsecurity/megalinter-javascript:v10.2.0 || status=$?

logs="$scope/megalinter-reports/linters_logs"
for tool in TYPESCRIPT_ES COPYPASTE_JSCPD REPOSITORY_SEMGREP REPOSITORY_TRIVY; do
  if [[ -f "$logs/$tool-SUCCESS.log" ]]; then
    result=success
  elif [[ -f "$logs/$tool-ERROR.log" ]]; then
    result=failure
    status=1
  elif [[ "$tool" == TYPESCRIPT_ES && "$has_ts" == false ]]; then
    result=skipped
  else
    result=missing
    status=1
  fi
  echo "$tool=$result"
  if [[ -n "${GITHUB_OUTPUT:-}" ]]; then
    echo "$tool=$result" >> "$GITHUB_OUTPUT"
  fi
done
exit "$status"
