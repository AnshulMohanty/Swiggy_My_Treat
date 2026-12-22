#!/bin/zsh
set -e
cd "$(dirname "$0")/My_Treat"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null || ! command -v npm >/dev/null; then
  echo "My Treat needs Node 22 or newer and npm."
  exit 1
fi
if [[ ! -f node_modules/@modelcontextprotocol/sdk/package.json ]]; then
  npm ci --ignore-scripts
fi
export MY_TREAT_OPEN=1
exec npm start
