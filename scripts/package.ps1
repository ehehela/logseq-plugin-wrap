$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$manifest = Get-Content -LiteralPath (Join-Path $root 'package.json') -Raw | ConvertFrom-Json
$entryPoint = Join-Path $root $manifest.main
if (-not (Test-Path -LiteralPath $entryPoint -PathType Leaf)) {
    throw "Missing plugin entry point $entryPoint"
}

$releaseDir = Join-Path $root 'release'
$archive = Join-Path $releaseDir "$($manifest.name)-v$($manifest.version).zip"
$files = 'package.json', $manifest.logseq.icon, 'LICENSE', 'README.md', 'README.en.md',
    'docs', 'dist'
New-Item -ItemType Directory -Path $releaseDir -Force | Out-Null
Compress-Archive -LiteralPath ($files | ForEach-Object { Join-Path $root $_ }) -DestinationPath $archive -Force
Write-Output $archive
