@echo off
cd /d "%~dp0.."
if not exist node_modules call npm ci
if errorlevel 1 goto end
call npm test && call npm run render && call npm run upload && start "" output\short.mp4
:end
pause
