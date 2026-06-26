$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root
$report = Join-Path $root "setup-report.txt"

function Log($msg) {
    $line = "[$(Get-Date -Format 'HH:mm:ss')] $msg"
    Write-Host $line
    Add-Content -Path $report -Value $line
}

"" | Set-Content $report
Log "=== Lead Management Setup Started ==="

Log "Installing server dependencies..."
Set-Location (Join-Path $root "server")
npm install 2>&1 | ForEach-Object { Log $_ }
if (Test-Path "node_modules") { Log "SERVER_INSTALL_OK" } else { Log "SERVER_INSTALL_FAILED" }

Log "Installing client dependencies..."
Set-Location (Join-Path $root "client")
npm install 2>&1 | ForEach-Object { Log $_ }
if (Test-Path "node_modules") { Log "CLIENT_INSTALL_OK" } else { Log "CLIENT_INSTALL_FAILED" }

Set-Location $root

if (-not (Test-Path ".git")) {
    Log "Initializing git..."
    git init 2>&1 | ForEach-Object { Log $_ }
}

Log "Staging files..."
git add -A 2>&1 | ForEach-Object { Log $_ }
git reset -- .env 2>&1 | Out-Null
git reset -- server\.env 2>&1 | Out-Null
git reset -- client\.env 2>&1 | Out-Null

Log "Creating commit..."
git -c user.name=eshua -c user.email=eshua@users.noreply.github.com commit -m "Initial commit: Lead Management & Email Tracking System" 2>&1 | ForEach-Object { Log $_ }

Log "Checking gh auth..."
gh auth status 2>&1 | ForEach-Object { Log $_ }

Log "Creating GitHub repo and pushing..."
$created = $false
foreach ($name in @("lead-management-system", "lead-management-email-tracker", "lead-mgmt-tracker")) {
    gh repo create $name --public --source=. --remote=origin --push 2>&1 | ForEach-Object { Log $_ }
    if ($LASTEXITCODE -eq 0) {
        Log "REPO_CREATED: $name"
        $created = $true
        break
    }
    git remote remove origin 2>&1 | Out-Null
}

git log -1 2>&1 | ForEach-Object { Log $_ }
git remote get-url origin 2>&1 | ForEach-Object { Log $_ }
Log "=== DONE ==="
