# Run OmniAI Backend
Write-Host "🚀 Starting OmniAI Backend..." -ForegroundColor Cyan

# Check if virtual environment exists
if (-not (Test-Path "venv")) {
    Write-Host "Creating virtual environment..." -ForegroundColor Yellow
    python -m venv venv
}

# Activate virtual environment
Write-Host "Activating virtual environment..." -ForegroundColor Yellow
& .\venv\Scripts\Activate.ps1

# Check if requirements are installed
Write-Host "Installing/updating dependencies..." -ForegroundColor Yellow
pip install -r requirements.txt -q

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  .env file not found! Copying from .env.example..." -ForegroundColor Red
    Copy-Item ..\.env.example .\.env
    Write-Host "Please edit .env file and add your API keys!" -ForegroundColor Yellow
    Read-Host "Press Enter after updating .env to continue"
}

# Start the server
Write-Host "✅ Starting FastAPI server on http://localhost:8000" -ForegroundColor Green
Write-Host "📚 API Documentation: http://localhost:8000/docs" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

python -m uvicorn app.main:app --reload --port 8000
