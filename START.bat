@echo off
title STIGIX V2
cd /d "%~dp0"
if not exist "web\node_modules" call SETUP.bat
echo STIGIX V2 opens at http://localhost:3005  Close this window to stop it.
start "" /min cmd /c "timeout /t 8 >nul & start http://localhost:3005"
call npm run dev
pause
