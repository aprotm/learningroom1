@echo off
chcp 65001 >nul
title HSA MASTER EXAM PIPELINE ENGINE - AUTO SCAN, RENDER AND SOLVE

rem Capture target path BEFORE cd /d so relative CLI paths resolve against caller CWD (CLICK-PATH-001)
set "TARGET_ARG="
if not "%~1"=="" set "TARGET_ARG=%~f1"

rem Resolve launcher directory dynamically instead of hardcoding E:\hsa-practice-platform (CLICK-PATH-002)
set "APP_DIR=%~dp0"
if "%APP_DIR:~-1%"=="\" set "APP_DIR=%APP_DIR:~0,-1%"

if exist "%APP_DIR%\node_modules\katex" (
    set "NODE_PATH=%APP_DIR%\node_modules"
) else if exist "E:\hsa-practice-platform\node_modules\katex" (
    set "NODE_PATH=E:\hsa-practice-platform\node_modules"
)

if not exist "%APP_DIR%\scripts\hsa_pipeline_engine.js" (
    echo [LOI] Khong tim thay scripts\hsa_pipeline_engine.js tai "%APP_DIR%"!
    pause
    exit /b 1
)

cd /d "%APP_DIR%"
set "EXIT_CODE=0"
set "IS_INTERACTIVE=0"

echo ========================================================
echo    HSA MASTER EXAM PIPELINE TOOL
echo    Tu Dong Quet - Render Do Hoa SVG - Giai De Chuan Su Pham
echo ========================================================
echo  Thu muc goc: %APP_DIR%
echo.

if not "%TARGET_ARG%"=="" goto :HANDLE_ARG

set "IS_INTERACTIVE=1"

:MENU
echo  [1] Quet kiem dinh toan bo de thi (--all --mode scan)
echo  [2] Chay tron goi SOLVED_TARGET_QUESTIONS.json (--mode all)
echo  [3] Mo xem truoc Contact Sheet HTML (kiem tra ton tai truoc khi mo)
echo  [4] Chay QA Tester 8 Cong (--summary, ghi JSON ra logs\qa_report_latest.json)
echo  [5] Chon Sach ^& Mon hoc Tuong tac (--interactive-book)
echo  [6] Xem nhanh Trang thai Tat ca Sach (--books-status, 0 API quota)
echo  [0] Thoat
echo.
set "choice="
set /p "choice=Nhap lua chon [0-6] (Mac dinh [1] - chi quet): "
if not defined choice set "choice=1"
set "choice=%choice:"=%"
set "choice=%choice: =%"

if "%choice%"=="0" goto :EXIT_CLEAN
if "%choice%"=="1" goto :RUN_SCAN_ALL
if "%choice%"=="2" goto :RUN_SOLVED_ALL
if "%choice%"=="3" goto :OPEN_PREVIEW
if "%choice%"=="4" goto :RUN_QA
if "%choice%"=="5" goto :RUN_INTERACTIVE_BOOK
if "%choice%"=="6" goto :RUN_BOOKS_STATUS

echo.
echo [LOI] Lua chon khong hop le: "%choice%". Vui long chon tu 0 den 6.
echo.
goto :MENU

:RUN_SCAN_ALL
echo.
echo [*] Dang quet kiem dinh toan bo de thi (--all --mode scan)...
node scripts/hsa_pipeline_engine.js --all --mode scan
set "EXIT_CODE=%ERRORLEVEL%"
goto :DONE

:RUN_SOLVED_ALL
echo.
echo [*] Dang chay tron goi docs\SOLVED_TARGET_QUESTIONS.json (--mode all)...
node scripts/hsa_pipeline_engine.js --file docs/SOLVED_TARGET_QUESTIONS.json --mode all
set "EXIT_CODE=%ERRORLEVEL%"
goto :OFFER_PREVIEW

:OPEN_PREVIEW
if not exist "%APP_DIR%\public\preview_pipeline_output.html" (
    echo.
    echo [CANH BAO] Chua co file xem truoc: "%APP_DIR%\public\preview_pipeline_output.html"
    echo            Hay chay muc [2] hoac [5] de sinh Contact Sheet truoc.
    set "EXIT_CODE=1"
    goto :DONE
)
echo.
echo [*] Dang mo Contact Sheet HTML tren trinh duyet...
start "" "%APP_DIR%\public\preview_pipeline_output.html"
set "EXIT_CODE=%ERRORLEVEL%"
goto :DONE

:RUN_QA
echo.
echo [*] Dang chay QA Tester 8 Cong (--summary)...
node scripts/engine/hsa_qa_tester_engine.js docs/SOLVED_TARGET_QUESTIONS.json --summary
set "EXIT_CODE=%ERRORLEVEL%"
goto :DONE

:RUN_INTERACTIVE_BOOK
echo.
echo [*] Dang khoi dong che do chon Sach ^& Mon hoc Tuong tac...
node scripts/hsa_pipeline_engine.js --interactive-book
set "EXIT_CODE=%ERRORLEVEL%"
goto :OFFER_PREVIEW

:RUN_BOOKS_STATUS
echo.
echo [*] Dang quet nhanh trang thai tat ca sach (--books-status)...
node scripts/hsa_pipeline_engine.js --books-status
set "EXIT_CODE=%ERRORLEVEL%"
goto :DONE

:HANDLE_ARG
if exist "%TARGET_ARG%\*" goto :HANDLE_DIR_ARG
if not exist "%TARGET_ARG%" (
    echo [LOI] Khong tim thay tep hoac thu muc: "%TARGET_ARG%"
    set "EXIT_CODE=1"
    goto :DONE
)
echo ========================================================
echo  Dang xu ly tep duoc truyen/keo tha: %TARGET_ARG%
echo ========================================================
node scripts/hsa_pipeline_engine.js --file "%TARGET_ARG%" --mode all
set "EXIT_CODE=%ERRORLEVEL%"
goto :DONE

:HANDLE_DIR_ARG
if not exist "%TARGET_ARG%\Questions\Needs_Solution\*" (
    echo [LOI] Tham so la thu muc, khong the xu ly nhu tep JSON don le: "%TARGET_ARG%"
    echo       Hay keo tha mot tep .json cu the hoac thu muc sach co cau truc Questions\Needs_Solution.
    set "EXIT_CODE=1"
    goto :DONE
)
set "IS_INTERACTIVE=1"
echo ========================================================
echo  Nhan dien thu muc sach: %TARGET_ARG%
echo ========================================================
set "BOOK_SUBJ="
set /p "BOOK_SUBJ=Nhap ten mon hoc (Mac dinh Tu_Duy_Dinh_Luong): "
if not defined BOOK_SUBJ set "BOOK_SUBJ=Tu_Duy_Dinh_Luong"
set "BOOK_SUBJ=%BOOK_SUBJ:"=%"
set "BOOK_SUBJ=%BOOK_SUBJ: =%"
if "%BOOK_SUBJ%"=="" set "BOOK_SUBJ=Tu_Duy_Dinh_Luong"
node scripts/hsa_pipeline_engine.js --book "%TARGET_ARG%" --subject "%BOOK_SUBJ%" --mode all
set "EXIT_CODE=%ERRORLEVEL%"
goto :OFFER_PREVIEW

:OFFER_PREVIEW
if not exist "%APP_DIR%\public\preview_pipeline_output.html" goto :DONE
echo.
set "OPEN_PREV="
set /p "OPEN_PREV=Ban co muon mo Contact Sheet HTML ngay bay gio? [Y/N] (Mac dinh N): "
if not defined OPEN_PREV goto :DONE
set "OPEN_PREV=%OPEN_PREV:"=%"
set "OPEN_PREV=%OPEN_PREV: =%"
if /i "%OPEN_PREV%"=="Y" start "" "%APP_DIR%\public\preview_pipeline_output.html"
goto :DONE

:DONE
echo.
echo ========================================================
if "%EXIT_CODE%"=="0" (
    echo [PASS] HOAN TAT!
) else (
    echo [FAIL] CO LOI - MA THOAT %EXIT_CODE%
)
echo ========================================================
if "%IS_INTERACTIVE%"=="1" if not defined HSA_NO_PAUSE (
    echo Nhan phim bat ky de thoat...
    pause >nul
)
exit /b %EXIT_CODE%

:EXIT_CLEAN
echo.
echo Tam biet!
exit /b 0
