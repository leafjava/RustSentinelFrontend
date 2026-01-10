@echo off
chcp 65001 >nul
echo ========================================
echo 启动 RustSentinel 前端
echo ========================================

echo.
echo 检查依赖...
if not exist "node_modules" (
    echo 首次运行，正在安装依赖...
    call npm install
)

echo.
echo 正在启动开发服务器...
echo 前端地址: http://localhost:3000
echo.
echo 请确保后端推理服务已启动 (运行 start_simple_server.bat)
echo.

call npm run dev

pause
