@echo off
echo 移动路由到 (with-nav) 组...

xcopy /E /I /Y "app\about" "app\(with-nav)\about"
xcopy /E /I /Y "app\audit" "app\(with-nav)\audit"
xcopy /E /I /Y "app\blog" "app\(with-nav)\blog"
xcopy /E /I /Y "app\docs" "app\(with-nav)\docs"
xcopy /E /I /Y "app\history" "app\(with-nav)\history"
xcopy /E /I /Y "app\pricing" "app\(with-nav)\pricing"

echo.
echo 删除原目录...
rmdir /S /Q "app\about"
rmdir /S /Q "app\audit"
rmdir /S /Q "app\blog"
rmdir /S /Q "app\docs"
rmdir /S /Q "app\history"
rmdir /S /Q "app\pricing"

echo.
echo 完成！
pause
