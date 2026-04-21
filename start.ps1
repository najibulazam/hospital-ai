$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendPath = Join-Path $root "backend"
$frontendPath = Join-Path $root "frontend"

$backendPython = Join-Path $backendPath ".venv\Scripts\python.exe"
if (Test-Path $backendPython) {
    $backendCommand = "$backendPython -m uvicorn main:app --reload --port 8000"
} else {
    $backendCommand = "uvicorn main:app --reload --port 8000"
}

$backendProc = Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "Set-Location '$backendPath'; $backendCommand" -PassThru
$frontendProc = Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "Set-Location '$frontendPath'; npm run dev" -PassThru

Write-Host "Backend: http://localhost:8000"
Write-Host "Frontend: http://localhost:3000"
Write-Host "Press Enter to stop both processes..."
[void][System.Console]::ReadLine()

foreach ($proc in @($backendProc, $frontendProc)) {
    if ($null -ne $proc -and -not $proc.HasExited) {
        Stop-Process -Id $proc.Id -Force
    }
}
