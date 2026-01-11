@echo off
chcp 65001 >nul
echo ========================================
echo RustSentinel 入场页面配置
echo ========================================
echo.

echo [1/3] 安装 Spline React 库...
call npm install @splinetool/react-spline

echo.
echo [2/3] 检查 scene.splinecode 文件...
if exist "public\scene.splinecode" (
    echo ✅ scene.splinecode 文件已存在
) else (
    echo ⚠️  警告: scene.splinecode 文件不存在
    echo    请将 Spline 场景文件放置到 public 目录
    echo    文件路径: public\scene.splinecode
)

echo.
echo [3/3] 配置完成！
echo.
echo ========================================
echo 使用说明
echo ========================================
echo.
echo 1. 启动开发服务器:
echo    npm run dev
echo.
echo 2. 访问入场页面:
echo    http://localhost:3000/landing
echo.
echo 3. 如需自定义:
echo    编辑 app/landing/page.tsx
echo.
echo 详细文档: 入场页面配置说明.md
echo.

pause
