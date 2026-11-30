param([switch]$Database)
$ErrorActionPreference = 'Stop'
$verificationRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location -LiteralPath $verificationRoot
$previousNodeOptions = $env:NODE_OPTIONS
$previousDatabaseTests = $env:RUN_DB_TESTS
$verificationDrive = $null
try {
    if ($Database) { $env:RUN_DB_TESTS = '1' }
    & npm.cmd run build -w backend
    if ($LASTEXITCODE -ne 0) { throw 'Backend build failed.' }
    & npm.cmd test -w backend
    if ($LASTEXITCODE -ne 0) { throw 'Backend tests failed.' }

    # esbuild must not enumerate a restricted ancestor of the managed workspace.
    foreach ($candidate in @('R', 'S', 'T', 'U')) {
        if (-not (Test-Path "${candidate}:\")) { $verificationDrive = $candidate; break }
    }
    if (-not $verificationDrive) { throw 'No free temporary drive letter is available.' }
    & subst.exe "${verificationDrive}:" $verificationRoot
    if ($LASTEXITCODE -ne 0) { throw 'Could not map the workspace for verification.' }
    $env:NODE_OPTIONS = "$previousNodeOptions --preserve-symlinks --preserve-symlinks-main".Trim()
    Push-Location "${verificationDrive}:\frontend"
    try {
        & node "${verificationDrive}:\node_modules\@angular\cli\bin\ng.js" test --watch=false
        if ($LASTEXITCODE -ne 0) { throw 'Angular tests failed.' }
        & node "${verificationDrive}:\node_modules\@angular\cli\bin\ng.js" build
        if ($LASTEXITCODE -ne 0) { throw 'Angular production build failed.' }
    } finally { Pop-Location }
} finally {
    $env:NODE_OPTIONS = $previousNodeOptions
    $env:RUN_DB_TESTS = $previousDatabaseTests
    if ($verificationDrive) { & subst.exe "${verificationDrive}:" /D }
}
