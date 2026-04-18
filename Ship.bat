@echo off
SETLOCAL EnableDelayedExpansion
title DDS MASTER SHIP - DEPLOYMENT PROTOCOL

:: 💠 DUYDOODEE STUDIO - SHIP COMMAND (v2.0)
:: Premium Deployment Script for Modern Web Architecture

echo.
echo  [96m================================================================[0m
echo  [96m   💠 DUYDOODEE STUDIO - MASTER SHIP PROTOCOL (v2.0)            [0m
echo  [96m================================================================[0m
echo.

:: 🛡️ 1. System Readiness
echo [90m[1/4][0m 🔍 [1mChecking Environment...[0m

:: Check Firebase CLI
where firebase >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [91mCRITICAL ERROR: Firebase CLI is missing![0m
    echo [90mPlease install it via 'npm install -g firebase-tools'[0m
    pause
    exit /b 1
)

:: Check Node Modules
if not exist "node_modules\" (
    echo [93mWARNING: node_modules not found. Attempting to restore...[0m
    call npm install --silent
)
echo [92mEnvironment: READY[0m
echo.

:: 🛠️ 2. Asset Engineering (Tailwind Build)
echo [90m[2/4][0m 🛠️  [1mCompiling Premium Assets...[0m
echo [90mSource: public/css/styles.css -> Output: public/css/output.css[0m
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo [91mBUILD FAILED: CSS Compilation Error.[0m
    pause
    exit /b 1
)
echo [92mAssets: OPTIMIZED[0m
echo.

:: 🧪 3. Quality Assurance
echo [90m[3/4][0m 🧪 [1mRunning System Diagnostics...[0m
call npm test
if %ERRORLEVEL% NEQ 0 (
    echo [91mDIAGNOSTIC ERROR: Tests failed! Deployment aborted.[0m
    pause
    exit /b 1
)
echo [92mDiagnostics: PASSED[0m
echo.

:: 🚀 4. Cloud Injection (Firebase)
echo [90m[4/4][0m 🛰️  [1mInjecting to Firebase Cloud...[0m
echo [90mMode: Web ^& Security Rules (Spark Plan Optimized)[0m

:: Deploy Hosting and Firestore Rules
call firebase deploy --only hosting,firestore:rules
if %ERRORLEVEL% NEQ 0 goto :DEPLOY_FAILED

:DEPLOY_SUCCESS
echo.
echo [92m✅ DEPLOYMENT SUCCESSFUL[0m
echo.
echo  [96m----------------------------------------------------------------[0m
echo  [1m🌐 LIVE URL:[0m https://classic-e8ab7.web.app/
echo  [1m📊 STATUS:[0m System is Operational (Active)
echo  [96m----------------------------------------------------------------[0m
echo.
echo [90mPress any key to exit Command Center...[0m
pause >nul
exit /b 0

:DEPLOY_FAILED
echo.
echo [91mCRITICAL ERROR: Injection Failed.[0m
echo [90mCheck your internet connection or run 'firebase login'[0m
pause
exit /b 1
