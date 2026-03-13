@echo off
REM ============================================
REM Check All Files Are In English
REM Run this before Git commit
REM ============================================

echo.
echo ============================================
echo   English File Checker
echo ============================================
echo.

set CHINESE_FOUND=0

echo [1/3] Checking Markdown files...
echo.

REM Check for common Chinese characters in .md files
for %%f in (*.md) do (
    findstr /c:"中文" "%%f" >nul 2>&1 && (
        echo [WARN] %%f may contain Chinese
        set CHINESE_FOUND=1
    )
    findstr /c:"项目" "%%f" >nul 2>&1 && (
        echo [WARN] %%f may contain Chinese
        set CHINESE_FOUND=1
    )
    findstr /c:"文件" "%%f" >nul 2>&1 && (
        echo [WARN] %%f may contain Chinese
        set CHINESE_FOUND=1
    )
)

echo.
echo [2/3] Checking JavaScript files...
echo.

REM Check for Chinese comments in .js files
for %%f in (*.js) do (
    findstr /c:"//" "%%f" | findstr /c:"中文" >nul 2>&1 && (
        echo [WARN] %%f may contain Chinese comments
        set CHINESE_FOUND=1
    )
)

echo.
echo [3/3] Checking directory names...
echo.

REM Check directory names
dir /b /ad | findstr /c:"-" | findstr /c:"项目" >nul 2>&1 && (
    echo [WARN] Directory names may contain Chinese
    set CHINESE_FOUND=1
)

echo.
echo ============================================

if %CHINESE_FOUND%==0 (
    echo [OK] All files appear to be in English!
    echo.
    echo Ready for Git commit.
) else (
    echo [WARN] Some files may contain Chinese.
    echo Please review and translate to English.
    echo.
    echo Files to check:
    findstr /s /m /c:"中文" *.md *.js 2>nul
)

echo ============================================
echo.

pause
