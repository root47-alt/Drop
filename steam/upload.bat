@echo off
rem Sends the game to Steam. Double-click it. What has to be ready before: steam\README.md, steps 1 to 6.
rem The free demo is sent by upload-demo.bat, which starts this file with the word demo.
rem Password and Steam Guard code are asked by Valve's own program, steamcmd. This file never sees them.
setlocal
cd /d "%~dp0"
title Upload to Steam
set "BUILD=app_build.vdf"
set "FROM=steam"
if /i "%~1"=="demo" set "BUILD=app_build_demo.vdf"
if /i "%~1"=="demo" set "FROM=steam-demo"

if not exist %BUILD% (
  echo This file is alone. Unpack the whole ZIP first ^(right click, Extract All^), then start it from the unpacked folder.
  goto end
)
findstr /c:"\"480\"" %BUILD% >nul && (
  echo The game still has the test number 480. Put your own AppID and depot number into electron\config.cjs
  echo and make the package again: steam\README.md, steps 1 and 7.
  goto end
)
dir /b /ad "..\release\%FROM%\*-*-*" >nul 2>nul || (
  echo There is no game to send in release\%FROM%. How to get it: steam\README.md, step 7.
  goto end
)

if exist "steamcmd\steamcmd.exe" goto login
echo First time: getting Valve's upload program. It is small, and then updates itself.
mkdir steamcmd 2>nul
curl -fsSL -o "steamcmd\steamcmd.zip" https://steamcdn-a.akamaihd.net/client/installer/steamcmd.zip && tar -xf "steamcmd\steamcmd.zip" -C steamcmd
if not exist "steamcmd\steamcmd.exe" (
  echo That did not work. Is there an internet connection? You can also copy steamcmd.exe out of the Steamworks SDK,
  echo folder tools\ContentBuilder\builder, to steam\steamcmd
  goto end
)
steamcmd\steamcmd.exe +quit

:login
echo.
set "ACCOUNT="
set /p ACCOUNT=Login name of your build account ^(not the name others see^): 
if "%ACCOUNT%"=="" goto end
echo.
echo Now Valve's program asks for the password and for the code from the phone or the mail.
echo It is normal when you do not see what you type. Next time it remembers you.
echo.
mkdir "..\release\steam-output" 2>nul
steamcmd\steamcmd.exe +login "%ACCOUNT%" +run_app_build ..\%BUILD% +quit
if errorlevel 1 (
  echo.
  echo Something went wrong. The reason stands above, or in the newest .log file in release\steam-output.
  echo The usual ones are explained at the end of steam\README.md.
  goto end
)
echo.
echo Sent. Players do not get it yet: now put this build live on the website, steam\README.md, step 9.

:end
echo.
pause
