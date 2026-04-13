@echo off
SETLOCAL EnableDelayedExpansion
title DUYDOODEE - MASTER SHIP PROTOCOL (Production Release)

:: 🎨 Colors & UI
echo.
echo  [94m================================================================[0m
echo  [94m   💠 DUYDOODEE - MASTER SHIP PROTOCOL (Production Release)     [0m
echo  [94m================================================================[0m
echo.

:: 🛡️ 1. Environment Check
echo [90m[1/4][0m 🔍 [1mChecking System Readiness...[0m
where firebase >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [91mCRITICAL ERROR: Firebase CLI is missing![0m
    echo [90mPlease install it using: npm install -g firebase-tools[0m
    pause
    exit /b 1
)
echo [92mReady to Launch.[0m
echo.

:: 🛠️ 2. CSS Engineering (Tailwind Build)
echo [90m[2/4][0m 🛠️  [1mGenerating Production Grade CSS...[0m
call npm run build:css
if %ERRORLEVEL% NEQ 0 (
    echo [91mBUILD FAILED: CSS engineering encountered a syntax error.[0m
    pause
    exit /b 1
)
echo [92mCSS Output Optimized and Minified.[0m
echo.

:: 🚀 3. Firebase Deployment
echo [90m[3/4][0m 🛰️  [1mUploading to Global CDN (Firebase)...[0m
echo [90mSynchronizing Hosting ^& Security Shields...[0m
call firebase deploy --only hosting,firestore:rules --project classic-e8ab7
if %ERRORLEVEL% NEQ 0 (
    echo [91mDEPLOYMENT FAILED: Check your network or authorized session.[0m
    pause
    exit /b 1
)
echo [92mDeployment Cycle Complete.[0m
echo.

:: 🏁 4. Final Status
echo [90m[4/4][0m ✨ [1mSUCCESS! System is now LIVE.[0m
echo  [94m----------------------------------------------------------------[0m
echo  [1m🌐 URL:[0m https://classic-e8ab7.web.app/
echo  [1m📊 ANALYTICS:[0m Amplitude Engine Sync Active
echo  [94m----------------------------------------------------------------[0m
echo.
echo [90mPress any key to return to Command Center...[0m
pause >nul
