$ErrorActionPreference = 'Stop'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Please install Node.js 22.12+ first.' }
& node (Join-Path $PSScriptRoot 'scripts/manage.mjs') uninstall
exit $LASTEXITCODE
