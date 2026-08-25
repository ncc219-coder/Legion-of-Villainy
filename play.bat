@echo off
cd /d "%~dp0"
echo Starting Villain Manager server...
start "" "http://localhost:8080"
py server.py
if errorlevel 1 (
  python3 server.py
)
pause
