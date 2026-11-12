@echo off
chcp 65001 >nul
title HSA MASTER EXAM PIPELINE ENGINE - AUTO SCAN, RENDER AND SOLVE

set "PLATFORM_DIR=E:\hsa-practice-platform"
set "NODE_PATH=%PLATFORM_DIR%\node_modules"

if not exist "%PLATFORM_DIR%\scripts\hsa_pipeline_engine.js" (
    echo [LOI] Khong tim thay thu muc scripts tai %PLATFORM_DIR%\scripts!
    pause
    exit /b 1
)

cd /d "%PLATFORM_DIR%"

echo ========================================================
echo    HSA MASTER EXAM PIPELINE TOOL
echo    Tu Dong Quet - Render Do Hoa SVG - Giai De Chuan Su Pham
echo ========================================================
echo  Thu muc goc: %PLATFORM_DIR%
echo.

if "%~1"=="" (
    echo [1] Chay kiem dinh toan bo de thi cu trong src/data/exams (Scan All)
    echo [2] Chay tron goi Pipeline tren SOLVED_TARGET_QUESTIONS.json
    echo [3] Mo xem truoc Contact Sheet tren trinh duyet
    echo [4] Chay kiem tra 8 Cong chat luong (QA Tester Engine)
    echo [5] Quet va Xu ly sach tu QII_PDF_EXTRACTOR (Chon sach, mon, so luong)
    echo.
    set /p choice="Nhap lua chon [1-5] (Mac dinh 2): "
    if "%choice%"=="1" (
        node scripts/hsa_pipeline_engine.js --all --mode scan
    ) else if "%choice%"=="3" (
        start "" "public\preview_pipeline_output.html"
    ) else if "%choice%"=="4" (
        node scripts/engine/hsa_qa_tester_engine.js docs/SOLVED_TARGET_QUESTIONS.json
    ) else if "%choice%"=="5" (
        node scripts/hsa_pipeline_engine.js --interactive-book
    ) else (
        node scripts/hsa_pipeline_engine.js --file docs/SOLVED_TARGET_QUESTIONS.json --mode all
    )
) else (
    echo ========================================================
    echo  Dang xu ly tep duoc keo tha: %~f1
    echo ========================================================
    node scripts/hsa_pipeline_engine.js --file "%~f1" --mode all
)

echo.
echo ========================================================
echo Hoan tat! Nhan phim bat ky de thoat...
pause >nul
