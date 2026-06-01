@echo off
echo Starting Portfolio Generator Backend...
echo.

REM Check if MongoDB is running
echo Checking MongoDB connection...
echo If MongoDB is not running, please start it first.
echo.

REM Start the backend server
cd backend
npm run dev
