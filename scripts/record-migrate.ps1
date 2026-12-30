#Requires -Version 7.4
[CmdletBinding()]
param(
  [string]$Output = 'docs/migrate-og.gif',
  [switch]$ShowWindow
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$environment = Join-Path (Split-Path -Parent $root) 'logseq-test-env'
$recording = Join-Path $PSScriptRoot 'record-migrate'
$outputPath = [IO.Path]::GetFullPath($Output, $root)
Push-Location $root
try {
  if (!(Test-Path -LiteralPath (Join-Path $recording 'node_modules/gifenc/package.json')) -or
      !(Test-Path -LiteralPath (Join-Path $recording 'node_modules/pngjs/package.json'))) {
    throw 'Recording dependencies are missing. Run: npm ci --prefix scripts/record-migrate'
  }
  npm run build
  if ($LASTEXITCODE -ne 0) { throw 'Plugin build failed' }
  for ($attempt = 1; $attempt -le 3; $attempt++) {
    $run = $null
    $result = 1
    try {
      $run = & "$environment/logseq-test.ps1" -Name 'wrap-gif' -PluginPath $root -ShowWindow:$ShowWindow
      Expand-Archive -LiteralPath 'tests/fixtures/WrapOG.zip' -DestinationPath (Join-Path $run.Directory 'WrapOG')
      node "$recording/record-migrate.cjs" $run.DebugLog $outputPath
      $result = $LASTEXITCODE
      if ($result -ne 0 -and ($result -ne 2 -or $attempt -eq 3)) { throw 'GIF recording failed' }
    } catch {
      if ($run -and (Test-Path -LiteralPath $run.DebugLog)) {
        Write-Warning "Session stderr (the session will be cleaned up):`n$(Get-Content -LiteralPath $run.DebugLog -Tail 30 | Out-String)"
      }
      throw
    } finally {
      if ($run) {
        # Ask Electron to close normally, then let the environment remove this exact session.
        node "$recording/stop-recording-session.cjs" $run.DebugLog
        $process = Get-Process -Id $run.PID -ErrorAction SilentlyContinue
        if ($process) { $process.WaitForExit(15000) | Out-Null }
        if (Get-Process -Id $run.PID -ErrorAction SilentlyContinue) {
          Write-Warning "Session is still running; close PID $($run.PID) and remove session $($run.Session) using logseq-test.ps1."
        } else {
          & "$environment/logseq-test.ps1" -Action Remove -Session $run.Session
        }
      }
    }
    if ($result -eq 0) { break }
    Write-Warning "Logseq DB worker failed to start; retrying with a fresh isolated session ($attempt/3)."
  }
} finally {
  Pop-Location
}
