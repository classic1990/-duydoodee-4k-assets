@echo off
echo 💠 DUYดูDEE - AUTOMATED DEPLOYMENT (E-SPORT) 💠
echo ------------------------------------------
echo 📦 1. Cleaning old build artifacts (dist)...
if exist dist (rmdir /s /q dist)

echo 🛠️ 2. Building production bundle (Vite)...
call npm run build

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Build failed! Deployment cancelled.
    pause
    exit /b %ERRORLEVEL%
)

echo 🚀 3. Deploying to Firebase Hosting (Sapphire Sector)...
call firebase deploy --only hosting --project classic-e8ab7

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Deployment failed!
    pause
    exit /b %ERRORLEVEL%
)

echo ✨ 4. SUCCESS! Your site is now live.
echo 💠 URL: https://classic-e8ab7.web.app/
echo ------------------------------------------
pause
