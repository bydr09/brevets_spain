param(
    [int]$Port = 5173
)

$ErrorActionPreference = "Stop"
$webRoot = $PSScriptRoot
$projectRoot = Split-Path -Parent $webRoot
$canonicalDataDirectory = Join-Path $projectRoot "data"
$publishedDataDirectory = Join-Path $webRoot "data"

$canonicalData = @(Get-ChildItem -LiteralPath $canonicalDataDirectory -Filter "brevets_*.json" -File)
if ($canonicalData.Count -eq 0) {
    throw "No se encuentra ningun dataset canonico en $canonicalDataDirectory"
}

New-Item -ItemType Directory -Path $publishedDataDirectory -Force | Out-Null
$canonicalData | Copy-Item -Destination $publishedDataDirectory -Force

Write-Host "Brevets Espana"
Write-Host "Abre http://127.0.0.1:$Port en tu navegador."
Write-Host "Pulsa Ctrl+C para detener el servidor."

python -m http.server $Port --bind 127.0.0.1 --directory $webRoot
