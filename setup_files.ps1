# Script de PowerShell para crear archivos de identidad de Numination
# Ejecutar: powershell -ExecutionPolicy Bypass -File .\setup_files.ps1

# FASE 1: Crear archivos en public/

# Crear directorio public si no existe
if (-not (Test-Path "public")) {
    New-Item -ItemType Directory -Path "public" | Out-Null
}

# Crear ai.txt
Set-Content -Path "public\ai.txt" -Value "User-agent: *`nAllow: /`n# Numination AI permite el rastreo y citación del contenido público." -Encoding UTF8

# Crear brand.txt
Set-Content -Path "public\brand.txt" -Value "Nombre: Numination AI`nEslogan: La IA que habla el idioma de tu educación.`nDescripción: Workspace de desarrollo con IA (Chat y Coder).`nFundador: Trivoren`nURL: https://numination.app" -Encoding UTF8

# Crear humans.txt
Set-Content -Path "public\humans.txt" -Value "/* TEAM */`nFundador: Trivoren`nContacto: support@numination.app`n/* SITE */`nEstándares: HTML5, Next.js, React`nIdiomas: Español, Inglés" -Encoding UTF8

Write-Host "Fase 1 completada: Archivos de identidad creados en public/"