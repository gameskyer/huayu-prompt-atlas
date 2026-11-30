@echo off
setlocal
where py >nul 2>nul
if not errorlevel 1 (
    py -3 -B -X utf8 "%~dp0tools\atlas_manager.py"
    if errorlevel 1 pause
    exit /b
)
where python >nul 2>nul
if not errorlevel 1 (
    python -B -X utf8 "%~dp0tools\atlas_manager.py"
    if errorlevel 1 pause
    exit /b
)
echo This tool requires Python 3.10 or later with Tkinter.
pause
exit /b 1
