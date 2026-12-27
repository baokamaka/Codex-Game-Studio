@echo off
setlocal
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Please install Node.js 22.12 or newer and restart this window.
  pause
  exit /b 1
)
node.exe "%~dp0scripts\manage.mjs" install
set "status=%errorlevel%"
if not defined STUDIO_NO_PAUSE pause
exit /b %status%
