@echo off
cd /d "%~dp0"
where node >nul 2>nul
if not errorlevel 1 (
  node serve.mjs
  pause
  exit /b
)
py -3 --version >nul 2>nul
if not errorlevel 1 (
  start "" "http://127.0.0.1:4173/"
  py -3 -m http.server 4173 --bind 127.0.0.1 --directory dist
  pause
  exit /b
)
echo Install Node.js LTS from https://nodejs.org/ and reopen Start-Arcane.bat
pause
