#!/bin/bash
echo "Starting Villain Manager..."

# Try Python 3
if command -v python3 &>/dev/null; then
  python3 -m http.server 8080 &
  sleep 1
  open http://localhost:8080 2>/dev/null || xdg-open http://localhost:8080
  wait
  exit
fi

# Try Python 2
if command -v python &>/dev/null; then
  python -m SimpleHTTPServer 8080 &
  sleep 1
  open http://localhost:8080 2>/dev/null || xdg-open http://localhost:8080
  wait
  exit
fi

echo "ERROR: Python not found. Install Python or open index.html in Firefox."
