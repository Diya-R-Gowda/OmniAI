# OmniAI - Project Health Check
Write-Host "═══════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   🔍 OmniAI - Health Check" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$allGood = $true

# Check Python
Write-Host "Checking Python..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host "  ✅ $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "  ❌ Python not found!" -ForegroundColor Red
    $allGood = $false
}

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version 2>&1
    Write-Host "  ✅ Node.js $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "  ❌ Node.js not found!" -ForegroundColor Red
    $allGood = $false
}

# Check npm
Write-Host "Checking npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version 2>&1
    Write-Host "  ✅ npm $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "  ❌ npm not found!" -ForegroundColor Red
    $allGood = $false
}

Write-Host ""
Write-Host "Checking Project Structure..." -ForegroundColor Yellow

# Check backend files
$backendFiles = @(
    "backend\app\main.py",
    "backend\requirements.txt",
    "backend\app\agents\orchestrator.py",
    "backend\app\agents\discovery.py",
    "backend\app\agents\recommendation.py",
    "backend\app\agents\inventory.py",
    "backend\app\agents\payment.py",
    "backend\app\agents\fulfillment.py",
    "backend\app\agents\loyalty.py"
)

foreach ($file in $backendFiles) {
    if (Test-Path $file) {
        Write-Host "  ✅ $file" -ForegroundColor Green
    } else {
        Write-Host "  ❌ Missing: $file" -ForegroundColor Red
        $allGood = $false
    }
}

# Check frontend files
$frontendFiles = @(
    "frontend\package.json",
    "frontend\src\App.jsx",
    "frontend\src\pages\Dashboard.jsx",
    "frontend\src\pages\Shopping.jsx",
    "frontend\src\pages\Analytics.jsx",
    "frontend\src\pages\AgentMonitor.jsx"
)

foreach ($file in $frontendFiles) {
    if (Test-Path $file) {
        Write-Host "  ✅ $file" -ForegroundColor Green
    } else {
        Write-Host "  ❌ Missing: $file" -ForegroundColor Red
        $allGood = $false
    }
}

# Check documentation
Write-Host ""
Write-Host "Checking Documentation..." -ForegroundColor Yellow

$docs = @(
    "README.md",
    "QUICKSTART.md",
    "PROJECT_COMPLETE.md",
    "presentation\PRESENTATION_OUTLINE.md"
)

foreach ($doc in $docs) {
    if (Test-Path $doc) {
        Write-Host "  ✅ $doc" -ForegroundColor Green
    } else {
        Write-Host "  ❌ Missing: $doc" -ForegroundColor Red
        $allGood = $false
    }
}

# Check .env file
Write-Host ""
Write-Host "Checking Configuration..." -ForegroundColor Yellow

if (Test-Path "backend\.env") {
    Write-Host "  ✅ backend\.env exists" -ForegroundColor Green
    
    # Check for OpenAI key
    $envContent = Get-Content "backend\.env" -Raw
    if ($envContent -match "OPENAI_API_KEY=sk-") {
        Write-Host "  ✅ OpenAI API key configured" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  OpenAI API key not configured" -ForegroundColor Yellow
        Write-Host "     Update OPENAI_API_KEY in backend\.env" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ⚠️  backend\.env not found (will be created on first run)" -ForegroundColor Yellow
}

# Check if dependencies are installed
Write-Host ""
Write-Host "Checking Dependencies..." -ForegroundColor Yellow

if (Test-Path "backend\venv") {
    Write-Host "  ✅ Python virtual environment exists" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  Python venv not created yet (will be created on first run)" -ForegroundColor Yellow
}

if (Test-Path "frontend\node_modules") {
    Write-Host "  ✅ Node modules installed" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  Node modules not installed yet (will be installed on first run)" -ForegroundColor Yellow
}

# Final status
Write-Host ""
Write-Host "═══════════════════════════════════════════" -ForegroundColor Cyan

if ($allGood) {
    Write-Host "   ✅ ALL SYSTEMS GO!" -ForegroundColor Green
    Write-Host "═══════════════════════════════════════════" -ForegroundColor Green
    Write-Host ""
    Write-Host "Project is ready to run!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "  1. Make sure you have OpenAI API key in backend\.env" -ForegroundColor White
    Write-Host "  2. Run: .\start.ps1" -ForegroundColor White
    Write-Host "  3. Open browser: http://localhost:3000" -ForegroundColor White
} else {
    Write-Host "   ⚠️  SOME ISSUES FOUND" -ForegroundColor Yellow
    Write-Host "═══════════════════════════════════════════" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Please fix the issues above before running." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Project Statistics:" -ForegroundColor Cyan
Write-Host "  • Backend Files: $($backendFiles.Count)" -ForegroundColor White
Write-Host "  • Frontend Files: $($frontendFiles.Count)" -ForegroundColor White
Write-Host "  • AI Agents: 7" -ForegroundColor White
Write-Host "  • API Endpoints: 20+" -ForegroundColor White
Write-Host "  • Frontend Pages: 4" -ForegroundColor White
Write-Host ""

Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
