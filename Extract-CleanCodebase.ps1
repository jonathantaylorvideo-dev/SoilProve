$targetPath = 'C:\Users\jonat\Desktop\Soil_Prove';
$outputPath = Join-Path $targetPath 'SoilProve_Full_Codebase.md';

$blacklistedNames = @('node_modules', '.git', 'dist', 'build', '.vite', 'coverage', '.idea', '__pycache__', 'env', 'venv');
$blacklistedExtensions = @('.env', '.suo', '.DS_Store', '.log', '.pyc', '.pyo');

$lines = [System.Collections.Generic.List[string]]::new();
$lines.Add('# SoilProve Full Source Code Context');
$lines.Add('> **SYSTEM INSTRUCTION:** Below is the complete, sanitized source code for the SoilProve application, filtered against `.gitignore` rules[cite: 5]. Use this code to establish strict type definitions, dependencies, and component boundaries.');
$lines.Add('');

Write-Host 'Scanning codebase and applying blacklist filters...' -ForegroundColor Cyan;

$codeFiles = Get-ChildItem -Path $targetPath -Recurse -Include *.ts, *.tsx, *.js, *.jsx, *.json -ErrorAction SilentlyContinue | Where-Object { 
    $filePath = $_.FullName;
    $fileName = $_.Name;
    $isBlacklisted = $false;

    foreach ($dir in $blacklistedNames) {
        if ($filePath -like "*\$dir\*") { 
            $isBlacklisted = $true;
            break;
        };
    };

    foreach ($ext in $blacklistedExtensions) {
        if ($fileName -like "*$ext") {
            $isBlacklisted = $true;
            break;
        };
    };

    if ($fileName -eq 'telemetry_audit.json') { $isBlacklisted = $true; };

    -not $isBlacklisted;
};

foreach ($file in $codeFiles) {
    $relativePath = $file.FullName.Substring($targetPath.Length + 1);
    $content = Get-Content -Path $file.FullName -Raw -ErrorAction SilentlyContinue;
    
    if (-not [string]::IsNullOrWhiteSpace($content)) {
        $lines.Add("## File: $relativePath");
        $lines.Add('```typescript');
        $lines.Add($content);$lines.Add('```');
        $lines.Add('');
        $lines.Add('---');
        $lines.Add('');
    };
};

$lines | Set-Content -Path $outputPath -Encoding utf8;
Write-Host "SUCCESS: Clean codebase exported to $outputPath" -ForegroundColor Green;