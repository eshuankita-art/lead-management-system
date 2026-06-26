@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo === Lead Management Setup === > setup-report.txt
echo Started: %DATE% %TIME% >> setup-report.txt

echo [1/6] Installing server dependencies...
cd server
call npm install >> ..\setup-report.txt 2>&1
if errorlevel 1 (
  echo SERVER_INSTALL_FAILED >> ..\setup-report.txt
) else (
  echo SERVER_INSTALL_OK >> ..\setup-report.txt
)
cd ..

echo [2/6] Installing client dependencies...
cd client
call npm install >> ..\setup-report.txt 2>&1
if errorlevel 1 (
  echo CLIENT_INSTALL_FAILED >> ..\setup-report.txt
) else (
  echo CLIENT_INSTALL_OK >> ..\setup-report.txt
)
cd ..

echo [3/6] Initializing git...
if not exist .git (
  git init >> setup-report.txt 2>&1
)

echo [4/6] Staging files...
git add -A >> setup-report.txt 2>&1
git reset -- .env >> setup-report.txt 2>&1
git reset -- server\.env >> setup-report.txt 2>&1
git reset -- client\.env >> setup-report.txt 2>&1

echo [5/6] Creating commit...
git -c user.name=eshua -c user.email=eshua@users.noreply.github.com commit -m "Initial commit: Lead Management & Email Tracking System" >> setup-report.txt 2>&1
if errorlevel 1 (
  echo COMMIT_FAILED >> setup-report.txt
) else (
  echo COMMIT_OK >> setup-report.txt
)

echo [6/6] Pushing to GitHub...
gh auth status >> setup-report.txt 2>&1
gh repo create lead-management-system --public --source=. --remote=origin --push >> setup-report.txt 2>&1
if errorlevel 1 (
  echo REPO_CREATE_FAILED_TRYING_ALT >> setup-report.txt
  gh repo create lead-management-email-tracker --public --source=. --remote=origin --push >> setup-report.txt 2>&1
)

git log -1 >> setup-report.txt 2>&1
git remote get-url origin >> setup-report.txt 2>&1
echo DONE >> setup-report.txt

endlocal
