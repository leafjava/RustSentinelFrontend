@echo off
echo ========================================
echo RustSentinel 钱包连接配置脚本
echo ========================================
echo.

echo [1/3] 安装依赖包...
call npm install
if errorlevel 1 (
    echo 错误: 依赖安装失败
    pause
    exit /b 1
)
echo ✓ 依赖安装完成
echo.

echo [2/3] 配置环境变量...
if not exist .env.local (
    copy .env.example .env.local
    echo ✓ 已创建 .env.local 文件
    echo.
    echo 提示: 请编辑 .env.local 文件配置 WalletConnect 项目 ID
    echo 访问 https://cloud.walletconnect.com/ 获取免费项目 ID
) else (
    echo ! .env.local 文件已存在，跳过创建
)
echo.

echo [3/3] 配置完成！
echo.
echo ========================================
echo 下一步:
echo 1. 编辑 .env.local 配置环境变量（可选）
echo 2. 运行 'npm run dev' 启动开发服务器
echo 3. 访问 http://localhost:3000
echo 4. 点击导航栏的"连接钱包"按钮
echo ========================================
echo.
echo 详细文档请查看:
echo - WALLET_SETUP_README.md
echo - WALLET_CONNECTION_GUIDE.md
echo.
pause
