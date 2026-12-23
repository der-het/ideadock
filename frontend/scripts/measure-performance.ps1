param(
    [switch]$Baseline,
    [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot

Push-Location $root

try {
    Write-Host ""
    Write-Host "IDEADOCK PERFORMANCE MEASUREMENT" -ForegroundColor Cyan

    Write-Host "Project: $root"

    $requiredFiles = @(
        "scripts\performance-budget.mjs",
        "scripts\analyze-bundle.mjs",
        "package.json"
    )

    foreach ($file in $requiredFiles) {
        if (-not (Test-Path $file -PathType Leaf)) {
            throw "Missing required file: $file"
        }
    }

    Write-Host "`nChecking analyzer syntax..." -ForegroundColor Cyan

    node --check ".\scripts\performance-budget.mjs"

    if ($LASTEXITCODE -ne 0) {
        throw "Performance budget syntax FAILED"
    }

    node --check ".\scripts\analyze-bundle.mjs"

    if ($LASTEXITCODE -ne 0) {
        throw "Bundle analyzer syntax FAILED"
    }

    Write-Host "Analyzer syntax PASSED" -ForegroundColor Green

    if (-not $SkipBuild) {
        Write-Host "`nCreating production build with manifest..." -ForegroundColor Cyan

        npm run build -- --manifest

        if ($LASTEXITCODE -ne 0) {
            throw "Production build FAILED"
        }

        Write-Host "Production build PASSED" -ForegroundColor Green
    } else {
        Write-Warning "Using existing production build."
    }

    if (-not (Test-Path "dist\index.html" -PathType Leaf)) {
        throw "Production index.html missing."
    }

    if (-not (Test-Path "dist\.vite\manifest.json" -PathType Leaf)) {
        throw "Vite manifest missing. Run without -SkipBuild."
    }

    Write-Host "`nRunning bundle analysis..." -ForegroundColor Cyan

    if ($Baseline) {
        node ".\scripts\analyze-bundle.mjs" --baseline
    } else {
        node ".\scripts\analyze-bundle.mjs"
    }

    if ($LASTEXITCODE -ne 0) {
        throw "Bundle analysis FAILED"
    }

    $latestReport = "reports\performance\latest.json"

    if (-not (Test-Path $latestReport -PathType Leaf)) {
        throw "Latest performance report missing."
    }

    $report = Get-Content `
        $latestReport `
        -Raw |
        ConvertFrom-Json

    if (-not $report.loading.available) {
        throw "Initial loading analysis unavailable."
    }

    if (-not $report.loading.complete) {
        throw "Initial dependency analysis incomplete."
    }

    Write-Host "`nGenerated reports:" -ForegroundColor Cyan

    Get-ChildItem "reports\performance" -File |
        Select-Object Name, Length, LastWriteTime |
        Format-Table -AutoSize

    if ($Baseline) {
        if (-not (Test-Path "reports\performance\baseline.json" -PathType Leaf)) {
            throw "Performance baseline missing."
        }

        Write-Host "Performance baseline READY" -ForegroundColor Green
    }

    Write-Host "`nPerformance measurement PASSED." -ForegroundColor Green

    Write-Host "Budget warnings are optimization targets, not build failures." -ForegroundColor Yellow

} catch {
    Write-Host "`nPERFORMANCE MEASUREMENT FAILED" -ForegroundColor Red

    Write-Host $_.Exception.Message -ForegroundColor Red

    throw
} finally {
    Pop-Location
}
