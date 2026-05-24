# SoilProve Kinetic Intro
$Host.UI.RawUI.WindowTitle = "SoilProve: Sovereign Spatial Engine"
Clear-Host

Function Show-KineticHeader {
    $Title = "SOIL PROVE // DATA SOVEREIGNTY ENGINE"
    # Animate color cycle
    $Colors = @("Cyan", "DarkCyan", "Blue", "DarkCyan")
    for ($i = 0; $i -lt 3; $i++) {
        foreach ($Color in $Colors) {
            Write-Host "`r" -NoNewline
            Write-Host $Title -ForegroundColor $Color -NoNewline
            Start-Sleep -Milliseconds 150
        }
    }
    Write-Host "`n"
}

Function Invoke-Typewriter {
    param([string]$Text, [int]$Speed = 20)
    foreach ($char in $Text.ToCharArray()) {
        Write-Host $char -NoNewline -ForegroundColor White
        Start-Sleep -Milliseconds $Speed
    }
    Write-Host ""
}

# Execution Sequence
Show-KineticHeader
Invoke-Typewriter "Concept: Spatial Depth & Breadth" 40
Invoke-Typewriter "Status:  Hardened Pipeline // Fail-Safe Active" 40
Write-Host "`n[>_] SYSTEM INITIATED BY JONATHAN DANIEL TAYLOR" -ForegroundColor Gray
Start-Sleep -Seconds 1
Write-Host "`n>>> LAUNCHING ENGINE...`n" -ForegroundColor Green

# Launch the app
npm run dev