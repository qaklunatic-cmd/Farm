@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ================================
echo  Deploy Little Island len Firebase
echo ================================
where firebase >nul 2>nul
if errorlevel 1 (
  echo Chua co firebase-tools. Mo CMD va chay: npm install -g firebase-tools
  pause
  exit /b 1
)
call firebase deploy --only hosting --project little-island-fc90e
if errorlevel 1 (
  echo.
  echo Deploy bi loi. Neu chua dang nhap, chay: firebase login
  pause
  exit /b 1
)
echo.
echo XONG! Mo link: https://little-island-fc90e.web.app
echo Nhan Ctrl+F5 de tai lai ban moi.
pause
