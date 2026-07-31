@echo off
title Bus Ticket System — Laravel API Server
cd /d "C:\Users\justm\.gemini\antigravity\scratch\bus-ticket-system\backend"
echo.
echo ========================================
echo  BusTicket System — Laravel API Server
echo  Running on: http://localhost:8000
echo ========================================
echo.
"C:\xampp\php\php.exe" artisan serve --host=127.0.0.1 --port=8000
pause
