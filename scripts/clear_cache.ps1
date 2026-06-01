<#
PowerShell cleanup script — moves common caches/logs/saves to Recycle Bin.
Run from the repository root (or this script's folder). Example:
  powershell -ExecutionPolicy Bypass -File scripts/clear_cache.ps1

Supports a `-WhatIf` switch to preview actions.
#>

param(
    [switch]$WhatIf
)

$scriptPath = $MyInvocation.MyCommand.Definition
if (-not $scriptPath) { $scriptPath = $PSCommandPath }
$scriptDir = Split-Path -Parent $scriptPath
$root = Split-Path -Parent $scriptDir

$targets = @(
    "screenshots",
    "saves",
    "packwiz_install",
    "moonlight-global-datapacks",
    "modernfix",
    "mod_data",
    "moddata",
    "logs",
    "fancymenu_data",
    "mods/.connector",
    "datapacks",
    "crash-reports",
    "configureddefaults",
    "caxton_cache",
    ".mixin.out",
    "blueprints",
    "caxton_impl.dll",
    "fabricloader.log",
    "usercache.json",
    "usernamecache.json",
    "e4mc"
)

function Send-ToRecycleBin {
    param([string]$Path)
    if (-not (Test-Path -LiteralPath $Path)) {
        Write-Verbose "Not found: $Path"
        return
    }

    Write-Output "Sending to Recycle Bin: $Path"
    if ($WhatIf) { return }

    $shell = New-Object -ComObject Shell.Application
    try {
        $item = Get-Item -LiteralPath $Path -ErrorAction Stop
    }
    catch {
        Write-Warning "Failed to get item: $Path"
        return
    }

    $parent = Split-Path -Parent $item.FullName
    $folder = $shell.Namespace($parent)
    if (-not $folder) { Write-Warning "Cannot access folder via Shell.Application: $parent"; return }

    $folderItem = $folder.ParseName($item.Name)
    if (-not $folderItem) { Write-Warning "Could not parse name: $($item.Name)"; return }

    $shell.Namespace(0xA).MoveHere($folderItem)
}

foreach ($t in $targets) {
    $rel = $t.TrimStart('\', '/')
    $full = Join-Path $root $rel
    if (Test-Path -LiteralPath $full) { Send-ToRecycleBin -Path $full }
}

# Send all .log files found under root to Recycle Bin
$logFiles = Get-ChildItem -Path $root -Filter *.log -Recurse -File -ErrorAction SilentlyContinue
foreach ($f in $logFiles) { Send-ToRecycleBin -Path $f.FullName }

Write-Output "Done. Use -WhatIf to preview actions without sending to Recycle Bin."
