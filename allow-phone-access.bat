@echo off
rem FOR DEVELOPERS ONLY. You do NOT need this file to use the online app (https://drivesmart-ph.vercel.app).
rem It is only for running the app on your own computer (npm start) and opening it from a phone on the same Wi-Fi.
rem DriveSmart PH - lets phones on the same Wi-Fi open the app.
rem Right-click this file and choose "Run as administrator".
rem It adds one Windows Firewall rule that allows incoming connections on port 3000.
rem If you changed PORT in your .env file, change 3000 below to the same number.
set PORT=3000

net session >nul 2>&1
if %errorlevel% neq 0 (
  echo.
  echo This file needs administrator rights.
  echo Close this window, right-click allow-phone-access.bat, and choose "Run as administrator".
  echo.
  pause
  exit /b 1
)

netsh advfirewall firewall delete rule name="DriveSmart PH" >nul 2>&1
netsh advfirewall firewall add rule name="DriveSmart PH" dir=in action=allow protocol=TCP localport=%PORT% profile=any
if %errorlevel% neq 0 (
  echo.
  echo Something went wrong. Please tell your groupmates the message above.
  pause
  exit /b 1
)
echo.
echo Done. Phones on the same Wi-Fi can now open the app.
echo Start the app with: npm start
echo Then open the "Phone" address that npm start prints (it looks like http://192.168.x.x:%PORT%).
echo.
echo To remove this rule later, run: netsh advfirewall firewall delete rule name="DriveSmart PH"
echo.
pause
