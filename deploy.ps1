# ==============================================================================
# 💠 DUYดูDEE - Master Deployment Protocol (Midnight Sapphire Edition)
# ==============================================================================
# สคริปต์นี้ใช้สำหรับอัปเดตระบบความปลอดภัยและหน้าเว็บขึ้นสู่ Production (Firebase)

$ErrorActionPreference = 'Stop'

function Write-Heading ($text) {
    Write-Host "`n=== $text ===" -ForegroundColor Cyan -BackgroundColor Black
}

function Write-Success ($text) {
    Write-Host "✅ $text" -ForegroundColor Green
}

function Write-Warning ($text) {
    Write-Host "⚠️ $text" -ForegroundColor Yellow
}

function Write-ErrorMsg ($text) {
    Write-Host "❌ $text" -ForegroundColor Red
}

Clear-Host
Write-Host "🚀 [DUYดูDEE] Initiating Master Deployment Protocol..." -ForegroundColor Cyan -NoNewline
Write-Host " [System: ONLINE]" -ForegroundColor Green

# 1. ตรวจสอบ Firebase CLI
Write-Heading "Step 1: System Check"
if (!(Get-Command "firebase" -ErrorAction SilentlyContinue)) {
    Write-ErrorMsg "CRITICAL ERROR: Firebase CLI is missing!"
    Write-Host "Please install via Node.js using: npm install -g firebase-tools" -ForegroundColor Gray
    exit 1
}
Write-Success "Firebase CLI is active and ready."

# 2. อัปเดตฐานข้อมูลและความปลอดภัย (Firestore Rules)
Write-Heading "Step 2: Security Shield Deployment"
Write-Host "Uploading Enterprise Grade Security Rules..." -ForegroundColor Gray
try {
    firebase deploy --only firestore:rules
    Write-Success "Security Shield (firestore.rules) successfully activated."
} catch {
    Write-ErrorMsg "Failed to deploy Security Rules."
    exit 1
}

# 3. อัปโหลดหน้าเว็บ (Hosting)
Write-Heading "Step 3: Web Application Deployment"
Write-Host "Uploading Midnight Sapphire UI to global CDN..." -ForegroundColor Gray
try {
    firebase deploy --only hosting
    Write-Success "Web Application successfully launched."
} catch {
    Write-ErrorMsg "Failed to deploy Web Application."
    exit 1
}

# 4. สรุปผล
Write-Heading "Deployment Complete"
Write-Host "🎉 ระบบทั้งหมดถูกอัปโหลดขึ้นสู่ Production เรียบร้อยแล้ว" -ForegroundColor White
Write-Host "🌐 ระบบพร้อมให้บริการและได้รับการคุ้มครองด้วย Security Shield สูงสุด" -ForegroundColor Cyan
Write-Host ""
