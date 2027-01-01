@echo off
chcp 65001 >nul
title Bingo Online SGAG (INTERNET)
cd /d "%~dp0"
where node >nul 2>nul || (echo. & echo  Falta instalar Node.js. Descargalo gratis en https://nodejs.org ^(version LTS^) y vuelve a abrir este archivo. & echo. & pause & exit /b)
if not exist node_modules (echo Instalando por primera vez, espera un poco... & call npm install || (echo Error al instalar. Comprueba que tienes internet. & pause & exit /b))
start "" cmd /c "timeout /t 3 >nul & start http://localhost:3000/pantalla"
node server.js --internet
pause
