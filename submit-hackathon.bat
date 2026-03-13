@echo off
REM ============================================
REM TON Hackathon 2026 - One Click Submission
REM Prepares and submits project to hackathon
REM ============================================

echo.
echo ============================================
echo   TON Hackathon 2026 - Submission Helper
echo ============================================
echo.

cd /d "%~dp0"

echo [INFO] Project: OpenClaw Research Agent
echo [INFO] Location: %CD%
echo.

echo ============================================
echo   Step 1: GitHub Repository Setup
echo ============================================
echo.
echo 1. Open https://github.com/new in browser
echo 2. Create repository: openclaw-research-agent
echo 3. Copy repository URL
echo.
pause

echo.
echo ============================================
echo   Step 2: Push to GitHub
echo ============================================
echo.

set /p REPO_URL="Enter GitHub repository URL: "

if "%REPO_URL%"=="" (
    echo [ERROR] No repository URL provided!
    pause
    exit /b 1
)

echo [INFO] Repository URL: %REPO_URL%
echo.

echo [1/4] Initializing git...
git init >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARN] Git may already be initialized
) else (
    echo [OK] Git initialized
)

echo.
echo [2/4] Adding files...
git add . >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Failed to add files!
    pause
    exit /b 1
)
echo [OK] Files added

echo.
echo [3/4] Committing...
git commit -m "feat: OpenClaw Research Agent for TON Hackathon 2026" >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARN] May have already committed
) else (
    echo [OK] Files committed
)

echo.
echo [4/4] Pushing to GitHub...
git remote remove origin >nul 2>&1
git remote add origin %REPO_URL%
git push -u origin main

if %errorlevel% neq 0 (
    echo [ERROR] Push failed! Check repository URL and permissions.
    pause
    exit /b 1
) else (
    echo [OK] Pushed to GitHub successfully!
)

echo.
echo ============================================
echo   Step 3: Record Demo Video
echo ============================================
echo.
echo 1. Run demo mode: node demo-mode.js
echo 2. Record your screen (OBS, Loom, etc.)
echo 3. Show: PDF upload → Analysis → TON payment
echo 4. Keep it under 15 minutes
echo.
pause

echo.
echo ============================================
echo   Step 4: Submit to Hackathon
echo ============================================
echo.
echo 1. Open https://hackathon.ton.org/submit
echo 2. Fill in:
echo    - Project name: OpenClaw Research Agent
echo    - GitHub repo: %REPO_URL%
echo    - Demo video URL: [Your video link]
echo    - Description: AI-powered research paper analysis with TON payments
echo    - Team members: [Your name]
echo.
echo 3. Click Submit!
echo.
pause

echo.
echo ============================================
echo   Submission Complete!
echo ============================================
echo.
echo GitHub Repo: %REPO_URL%
echo Next: Monitor submission status
echo Good luck! 🍀
echo.
pause
