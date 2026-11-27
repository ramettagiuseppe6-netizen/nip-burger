#!/bin/bash
# Script di avvio per Fast Food Web App (NIP BURGER - SMASH IN TOWN)

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT=3000

echo "🍔 ================================================"
echo "   NIP BURGER - Smash In Town Web App"
echo "================================================"

# Check if node is installed
if command -v node >/dev/null 2>&1 && command -v npm >/dev/null 2>&1; then
  echo "🚀 Node.js rilevato ($(node -v))."
  echo "👉 Per eseguire in modalità Next.js 14:"
  echo "   npm install && npm run dev"
  echo ""
fi

echo "✨ Avvio server locale immediato sulla porta $PORT..."
echo "🌐 Apri il browser all'indirizzo: http://localhost:$PORT"
echo "   (Premi Ctrl+C per arrestare il server)"
echo "------------------------------------------------"

ruby "$APP_DIR/serve.rb"
