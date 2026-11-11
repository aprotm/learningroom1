@echo off
chcp 65001 >nul
title HSA MASTER EXAM PIPELINE ENGINE — AUTO SCAN, RENDER & SOLVE
cd /d "%~dp0"

echo ========================================================
echo    HSA MASTER EXAM PIPELINE TOOL
echo    Tu Dong Quet - Render Do Hoa SVG - Giai De Chuan Su Pham
echo ========================================================
echo.

if "%~1"=="" (
    echo [1] Chay kiem dinh toan bo de thi (Scan All)
    echo [2] Chay tron goi Pipeline tren SOLVED_TARGET_QUESTIONS.json
    echo [3] Mo xem truoc Contact Sheet tren trinh duyet
    echo.
    set /p choice="Nhap lua chon [1-3] (Mac dinh 2): "
    if "%choice%"=="1" (
        node scripts/hsa_pipeline_engine.js --all --mode scan
    ) else if "%choice%"=="3" (
        start "" "public\preview_pipeline_output.html"
    ) else (
        node scripts/hsa_pipeline_engine.js --file docs/SOLVED_TARGET_QUESTIONS.json --mode all
    )
) else (
    echo Dang xu ly tep duoc keo tha: %1
    node scripts/hsa_pipeline_engine.js --file "%~1" --mode all
)

echo.
echo ========================================================
echo Hoan tat! Nhan phim bat ky de thoat...
pause >nul
