#!/bin/bash
# Mac / Linux: doble clic (en Mac) o ./iniciar-internet.command
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Falta Node.js: descárgalo gratis en https://nodejs.org (versión LTS)"; read -p "Pulsa Enter..."; exit 1; }
[ -d node_modules ] || { echo "Instalando por primera vez..."; npm install || exit 1; }
( sleep 3; (open http://localhost:3000/pantalla 2>/dev/null || xdg-open http://localhost:3000/pantalla) >/dev/null 2>&1 ) &
node server.js --internet
