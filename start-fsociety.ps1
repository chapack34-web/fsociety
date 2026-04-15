Write-Host "Iniciando Fsociety API y Web..." -ForegroundColor Cyan

$apiPath = "d:\hacks\fsociety\services\api"
$webPath = "d:\hacks\fsociety\apps\web"

if (!(Test-Path "$apiPath\.venv")) {
  Write-Host "Creando entorno virtual para API..." -ForegroundColor Yellow
  Set-Location $apiPath
  python -m venv .venv
}

Set-Location $apiPath
& "$apiPath\.venv\Scripts\Activate.ps1"
pip install -r requirements.txt
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$apiPath'; & '.\.venv\Scripts\Activate.ps1'; uvicorn main:app --reload --port 8000"

Set-Location $webPath
npm install
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$webPath'; npm run dev"

Write-Host "Servicios iniciados. Web: http://localhost:3000 API: http://localhost:8000/docs" -ForegroundColor Green
