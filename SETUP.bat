@echo off
title STIGIX V2 setup
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js 22 is needed. Get it from https://nodejs.org/ & pause & exit /b 1)
call npm install
pause
