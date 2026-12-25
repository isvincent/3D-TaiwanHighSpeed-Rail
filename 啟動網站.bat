@echo off
cd /d "%~dp0"
start "" http://localhost:5240/
python -m http.server 5240
