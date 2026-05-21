# toggle-mode.ps1
$configFile = "src/config/appConfig.ts"

if (-Not (Test-Path $configFile)) {
    Write-Host "Error: $configFile not found!" -ForegroundColor Red
    exit
}

# Read the file content
$content = Get-Content $configFile -Raw

# Determine current state and flip it
if ($content -match "IS_DEMO_MODE: true") {
    $newContent = $content -replace "IS_DEMO_MODE: true", "IS_DEMO_MODE: false"
    Write-Host "Switched to PRODUCTION MODE" -ForegroundColor Green
} else {
    $newContent = $content -replace "IS_DEMO_MODE: false", "IS_DEMO_MODE: true"
    Write-Host "Switched to DEMO MODE" -ForegroundColor Yellow
}

# Save the new content
$newContent | Set-Content $configFile
Write-Host "Configuration updated successfully." -ForegroundColor Cyan