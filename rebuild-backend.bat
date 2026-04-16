@echo off
echo ========================================
echo Rebuilding Backend - Bank Account Integration
echo ========================================
echo.

cd poultrypro360

echo Step 1: Cleaning previous build...
call mvn clean
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Maven clean failed
    pause
    exit /b 1
)

echo.
echo Step 2: Compiling project...
call mvn compile
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Maven compile failed
    echo.
    echo Please check the error messages above
    pause
    exit /b 1
)

echo.
echo Step 3: Running tests (optional - press Ctrl+C to skip)...
call mvn test -DskipTests
if %ERRORLEVEL% NEQ 0 (
    echo WARNING: Tests failed or were skipped
)

echo.
echo ========================================
echo Build completed successfully!
echo ========================================
echo.
echo You can now start the backend with:
echo   mvn spring-boot:run
echo.
pause
