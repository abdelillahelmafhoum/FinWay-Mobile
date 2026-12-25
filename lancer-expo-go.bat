@echo off
chcp 65001 >nul
title FinWay - Expo Go
cd /d "%~dp0"
echo ==========================================================
echo   FinWay dans Expo Go
echo ==========================================================
echo   1. Laissez cette fenetre ouverte.
echo   2. Scannez le QR code : appareil photo (iPhone) ou Expo Go (Android).
echo.
echo [1/2] Verification des dependances (la premiere fois : quelques minutes)...
call npm install --legacy-peer-deps --no-audit --no-fund
if errorlevel 1 ( echo ERREUR pendant npm install & pause & exit /b 1 )
echo.
echo [2/2] Demarrage d'Expo en mode tunnel : marche meme si le Wi-Fi bloque les appareils.
call node scripts\build-html.js
call npx expo start --tunnel
pause
