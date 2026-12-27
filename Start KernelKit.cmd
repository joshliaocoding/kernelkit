@echo off
cd /d "%~dp0"
if exist "..\work\node-v22.18.0-win-x64\node.exe" set "PATH=%CD%\..\work\node-v22.18.0-win-x64;%PATH%"
where node >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 22 or 24 with npm before starting KernelKit.
 pause
 exit /b 1
)
if not exist node_modules\.bin\next.cmd (
 call npm ci
 if errorlevel 1 exit /b 1
)
echo Open http://127.0.0.1:3120 in your browser once the server is ready.
call npm run dev -- -H 127.0.0.1 -p 3120
pause
