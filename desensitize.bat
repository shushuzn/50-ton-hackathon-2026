@echo off
REM ============================================
REM TON Hackathon 一键脱敏脚本
REM 提交前运行此脚本确保敏感信息安全
REM ============================================

echo.
echo ============================================
echo   TON Hackathon 脱敏工具
echo ============================================
echo.

REM 检查是否在正确的目录
if not exist "bot.js" (
    echo [ERROR] 请在项目根目录运行此脚本
    echo 应该包含 bot.js 文件
    exit /b 1
)

echo [1/5] 检查敏感文件...
echo.

REM 检查 .env
if exist ".env" (
    echo [WARN]  发现 .env 文件 (包含真实密钥)
    set HAS_ENV=1
) else (
    echo [OK]    未发现 .env 文件
    set HAS_ENV=0
)

REM 检查日志文件
dir *.log /b >nul 2>&1
if %errorlevel% equ 0 (
    echo [WARN]  发现日志文件
    set HAS_LOGS=1
) else (
    echo [OK]    未发现日志文件
    set HAS_LOGS=0
)

echo.
echo [2/5] 检查 .gitignore...
findstr "^\.env$" .gitignore >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK]    .env 已在 .gitignore 中
) else (
    echo [ERROR] .env 不在 .gitignore 中！
    echo 请手动添加 .env 到 .gitignore
    exit /b 1
)

echo.
echo [3/5] 检查 .env.example...
if exist ".env.example" (
    echo [OK]    发现 .env.example 模板
) else (
    echo [ERROR] 缺少 .env.example！
    exit /b 1
)

echo.
echo ============================================
echo 选择操作:
echo.
echo   [1] 删除 .env 文件 (推荐)
echo   [2] 重命名 .env 为 .env.local.backup
echo   [3] 跳过 (不推荐)
echo.
echo ============================================
echo.

set /p CHOICE="请输入选择 (1-3): "

if "%CHOICE%"=="1" (
    echo.
    echo [ACTION] 删除 .env 文件...
    if exist ".env" (
        del .env
        echo [OK]    .env 已删除
    ) else (
        echo [SKIP]  .env 不存在
    )
) else if "%CHOICE%"=="2" (
    echo.
    echo [ACTION] 重命名 .env...
    if exist ".env" (
        ren .env .env.local.backup
        echo [OK]    .env 已重命名为 .env.local.backup
        echo [WARN]  请勿提交 .env.local.backup！
    ) else (
        echo [SKIP]  .env 不存在
    )
) else if "%CHOICE%"=="3" (
    echo.
    echo [WARN]  跳过脱敏 - 请手动确保 .env 不提交
    echo [WARN]  提交前运行：git status 检查
) else (
    echo [ERROR] 无效选择
    exit /b 1
)

echo.
echo [4/5] 清理日志文件...
if exist "*.log" (
    del *.log
    echo [OK]    日志文件已清理
) else (
    echo [SKIP]  无日志文件
)

echo.
echo [5/5] 验证 Git 状态...
echo.
echo 运行：git status
echo.
git status --short

echo.
echo ============================================
echo   脱敏完成！
echo ============================================
echo.
echo 下一步:
echo   1. 检查上面的 git status 输出
echo   2. 确认没有 .env 或 .log 文件
echo   3. 运行：git add .
echo   4. 运行：git commit -m "your message"
echo   5. 运行：git push origin main
echo.

pause
