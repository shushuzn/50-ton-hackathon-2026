@echo off
REM GitHub 推送脚本

echo ╔════════════════════════════════════════════════╗
echo ║  OpenClaw - GitHub 推送脚本                    ║
echo ╚════════════════════════════════════════════════╝
echo.

REM 检查 Git 是否安装
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误：Git 未安装
    echo 请先安装 Git: https://git-scm.com/
    pause
    exit /b 1
)

echo ✅ Git 已安装
echo.

REM 检查是否在 Git 仓库中
if not exist .git (
    echo ❌ 错误：这不是 Git 仓库
    echo 运行：git init
    pause
    exit /b 1
)

echo ✅ 在 Git 仓库中
echo.

REM 查看当前状态
echo 📊 当前 Git 状态:
git status --short
echo.

REM 添加所有文件
echo 📦 添加所有文件...
git add .
echo ✅ 文件已添加
echo.

REM 提交
echo 📝 提交更改...
git commit -m "🎉 OpenClaw v4.0 - Hackathon 提交版本

- 7 人格协作引擎完整实现
- PDF 解析 + OpenAI 集成
- TON 支付模块
- 记忆持久化系统
- Telegram Bot 集成
- 完整测试覆盖 (18 场景)
- 15+ 份文档

Hackathon: TON AI Agent Hackathon 2026
完成度：85%"

if %errorlevel% neq 0 (
    echo ⚠️  没有需要提交的更改
) else (
    echo ✅ 提交成功
)
echo.

REM 查看远程仓库
echo 📡 远程仓库:
git remote -v
echo.

REM 推送
echo 🚀 推送到 GitHub...
echo ⚠️  如果是第一次推送，运行:
echo    git branch -M main
echo    git remote add origin https://github.com/YOUR_USERNAME/openclaw-research-agent.git
echo    git push -u origin main
echo.
echo 按任意键继续推送...
pause >nul

git push -u origin main

if %errorlevel% equ 0 (
    echo.
    echo ╔════════════════════════════════════════════════╗
    echo ║  ✅ GitHub 推送成功！                           ║
    echo ╚════════════════════════════════════════════════╝
    echo.
    echo 📍 仓库地址：
    echo https://github.com/YOUR_USERNAME/openclaw-research-agent
    echo.
) else (
    echo.
    echo ╔════════════════════════════════════════════════╗
    echo ║  ⚠️  推送失败，请检查远程仓库配置               ║
    echo ╚════════════════════════════════════════════════╝
    echo.
)

echo.
pause
