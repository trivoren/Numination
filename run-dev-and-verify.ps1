cd "C:\Users\EMILIO\Desktop\Proyectos\NuminationRECONSTRUCCION"
# Start dev server in background
$devProcess = Start-Process npx -ArgumentList "next dev --port 3000" -PassThru -WindowStyle Hidden
Start-Sleep -Seconds 15

# Run verification
node verify-seo.mjs

# Kill dev server
Stop-Process -Id $devProcess.Id -Force