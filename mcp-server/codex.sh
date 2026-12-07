#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
exec codex \
  -c 'mcp_servers.fixdesk={command="node", args=["mcp-server/src/index.ts"], env_vars=["FIXDESK_API_URL", "FIXDESK_MCP_EMAIL", "FIXDESK_MCP_SECRET"]}' \
  "$@"
