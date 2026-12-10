$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$page = Join-Path $here 'index.html'
if (-not (Test-Path $page)) {
    Write-Host 'index.html not found. Please unzip the whole folder.'
    Read-Host 'Press Enter to close'
    exit 1
}

$candidates = @()
$pf86 = [Environment]::GetEnvironmentVariable('ProgramFiles(x86)')
$pf = $env:ProgramFiles
$lad = $env:LOCALAPPDATA
if ($pf86) { $candidates += (Join-Path $pf86 'Microsoft\Edge\Application\msedge.exe') }
if ($pf) {
    $candidates += (Join-Path $pf 'Microsoft\Edge\Application\msedge.exe')
    $candidates += (Join-Path $pf 'Google\Chrome\Application\chrome.exe')
}
if ($lad) {
    $candidates += (Join-Path $lad 'Microsoft\Edge\Application\msedge.exe')
    $candidates += (Join-Path $lad 'Google\Chrome\Application\chrome.exe')
}
$browser = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $browser) {
    Write-Host 'Edge / Chrome not found.'
    Write-Host 'Right-click index.html, choose Open with, then choose Edge or Chrome.'
    Start-Process $page
    Read-Host 'Press Enter to close'
    exit 0
}

Start-Process -FilePath $browser -ArgumentList "--new-window --start-maximized `"$page`""
