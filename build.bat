@echo off
echo ========================================
echo Building VoiceAI Desktop Application
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python from https://www.python.org/
    pause
    exit /b 1
)

echo Installing dependencies...
pip install -r requirements.txt
pip install pyinstaller

echo.
echo Building executable...
pyinstaller --noconfirm --onefile --windowed ^
    --name "VoiceAI" ^
    --icon=NONE ^
    --add-data "web;web" ^
    --hidden-import=bottle_websocket ^
    app.py

echo.
echo ========================================
echo Build complete!
echo Executable location: dist\VoiceAI.exe
echo ========================================
pause
