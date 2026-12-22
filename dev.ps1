$root = "D:\NyayVaani"
$backend = Join-Path $root "backend"
$uvicorn = Join-Path $backend ".venv\Scripts\uvicorn.exe"

# Start FastAPI backend in a new PowerShell window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backend'; & '$uvicorn' app.main:app --reload --port 8000"

# Start frontend (adjust folder/command if yours differs)
$frontend = Join-Path $root "frontend"
if (Test-Path (Join-Path $frontend "package.json")) {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontend'; npm run dev"
}
