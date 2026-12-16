cd "C:\Users\EMILIO\Desktop\Proyectos\NuminationRECONSTRUCCION"
# Start dev server in background
$devProcess = Start-Process npx -ArgumentList "next dev --port 3000" -PassThru -WindowStyle Hidden
Start-Sleep -Seconds 20

# Run verification
node verify-subdomains.ts

# Kill dev server
Stop-Process -Id $devProcess.Id -Force