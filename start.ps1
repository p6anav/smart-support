$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
function Invoke-Step([string]$Command, [string[]]$Arguments) {
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Failed: $Command $($Arguments -join ' ')" }
}
if (-not (Test-Path -LiteralPath 'backend/.env')) {
    Copy-Item -LiteralPath 'backend/.env.example' -Destination 'backend/.env'
}
if (-not (Test-Path -LiteralPath 'node_modules')) {
    Invoke-Step 'npm.cmd' @('install')
}
Write-Host 'Starting PostgreSQL. Docker Desktop must be running.'
Invoke-Step 'docker' @('compose', 'up', '-d', '--wait')
Invoke-Step 'npm.cmd' @('run', 'db:generate')
Invoke-Step 'npm.cmd' @('run', 'db:migrate')
Invoke-Step 'npm.cmd' @('run', 'db:seed')
Write-Host 'Starting SupportDesk AI at http://localhost:4200'
Invoke-Step 'npm.cmd' @('run', 'dev')
