@echo off
setlocal EnableDelayedExpansion

echo ==================================================
echo  AI BeautyStudio - Create Play Store Upload Key
echo ==================================================
echo.

set "KEYTOOL="
if exist "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" (
    set "KEYTOOL=C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe"
) else if defined JAVA_HOME if exist "%JAVA_HOME%\bin\keytool.exe" (
    set "KEYTOOL=%JAVA_HOME%\bin\keytool.exe"
) else (
    where keytool >nul 2>nul && set "KEYTOOL=keytool"
)

if "%KEYTOOL%"=="" (
    echo ERROR: keytool.exe was not found.
    echo Please install Android Studio or set JAVA_HOME to JDK 17.
    pause
    exit /b 1
)

set "KEY_DIR=C:\AI_BeautyStudio_Keys"
set "KEY_FILE=%KEY_DIR%\ai-beautystudio-upload.jks"
set "KEY_ALIAS=ai_beautystudio"

if not exist "%KEY_DIR%" mkdir "%KEY_DIR%"
if not exist "%KEY_DIR%" (
    echo ERROR: Could not create %KEY_DIR%. Try running this script as Administrator.
    pause
    exit /b 1
)

if exist "%KEY_FILE%" (
    echo Existing file found at %KEY_FILE%.
    echo Renaming old file to ai-beautystudio-upload.bak.jks so a fresh valid PKCS12 keystore is created.
    move /Y "%KEY_FILE%" "%KEY_DIR%\ai-beautystudio-upload.bak.jks" >nul
)

set /p "KEY_PASS=Enter a strong password (min 6 characters): "
if "%KEY_PASS%"=="" (
    echo ERROR: Password cannot be empty.
    pause
    exit /b 1
)

set /p "OWNER_NAME=Your Name or Studio Name [AI BeautyStudio]: "
if "%OWNER_NAME%"=="" set "OWNER_NAME=AI BeautyStudio"

echo.
echo Generating fresh PKCS12 keystore...
"%KEYTOOL%" -genkeypair -v ^
    -storetype PKCS12 ^
    -keystore "%KEY_FILE%" ^
    -alias "%KEY_ALIAS%" ^
    -keyalg RSA -keysize 2048 -validity 10000 ^
    -storepass "%KEY_PASS%" -keypass "%KEY_PASS%" ^
    -dname "CN=%OWNER_NAME%, OU=Mobile, O=AI BeautyStudio, C=IN"

if errorlevel 1 (
    echo.
    echo ERROR: Failed to generate keystore.
    pause
    exit /b 1
)

echo.
echo Writing keystore.properties for automatic Gradle release signing...
(
    echo storeFile=C:/AI_BeautyStudio_Keys/ai-beautystudio-upload.jks
    echo storePassword=%KEY_PASS%
    echo keyAlias=%KEY_ALIAS%
    echo keyPassword=%KEY_PASS%
    echo storeType=PKCS12
) > "%~dp0keystore.properties"

echo.
echo SUCCESS!
echo   Keystore: %KEY_FILE%
echo   Alias:    %KEY_ALIAS%
echo   Config:   %~dp0keystore.properties
echo.
echo Next step in Android Studio:
echo   Click Sync Project with Gradle Files, then run Gradle task:
echo   :app -^> Tasks -^> build -^> bundleRelease
echo   Output AAB: app\build\outputs\bundle\release\app-release.aab
echo.
pause
