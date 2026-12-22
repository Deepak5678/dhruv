@echo off
setlocal EnableDelayedExpansion

echo ==================================================
echo  faceglow - Create Google Play Upload Key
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
    echo Please install Android Studio first.
    pause
    exit /b 1
)

set "KEY_DIR=C:\faceglow_keys"
set "KEY_FILE=%KEY_DIR%\faceglow-upload.jks"
set "KEY_ALIAS=faceglow"

if not exist "%KEY_DIR%" mkdir "%KEY_DIR%"
if not exist "%KEY_DIR%" (
    echo ERROR: Could not create %KEY_DIR%. Right-click and Run as administrator.
    pause
    exit /b 1
)

if exist "%KEY_FILE%" (
    move /Y "%KEY_FILE%" "%KEY_DIR%\faceglow-upload.bak.jks" >nul
)

set /p "KEY_PASS=Type a strong password (min 6 characters, write it down!): "
if "%KEY_PASS%"=="" (
    echo ERROR: Password cannot be empty.
    pause
    exit /b 1
)

set /p "OWNER_NAME=Your Name [faceglow]: "
if "%OWNER_NAME%"=="" set "OWNER_NAME=faceglow"

echo.
echo Creating fresh PKCS12 upload key...
"%KEYTOOL%" -genkeypair -v ^
    -storetype PKCS12 ^
    -keystore "%KEY_FILE%" ^
    -alias "%KEY_ALIAS%" ^
    -keyalg RSA -keysize 2048 -validity 10000 ^
    -storepass "%KEY_PASS%" -keypass "%KEY_PASS%" ^
    -dname "CN=%OWNER_NAME%, OU=Mobile, O=faceglow, C=IN"

if errorlevel 1 (
    echo.
    echo ERROR: Could not create keystore.
    pause
    exit /b 1
)

(
    echo storeFile=C:/faceglow_keys/faceglow-upload.jks
    echo storePassword=%KEY_PASS%
    echo keyAlias=%KEY_ALIAS%
    echo keyPassword=%KEY_PASS%
    echo storeType=PKCS12
) > "%~dp0keystore.properties"

echo.
echo SUCCESS! Your upload key is ready:
echo   Key file: %KEY_FILE%
echo   Alias:    %KEY_ALIAS%
echo   Config:   %~dp0keystore.properties
echo.
echo Next: Open the faceglow folder in Android Studio, wait for sync,
echo then run Gradle -^> app -^> Tasks -^> build -^> bundleRelease
echo Your Google Play bundle will be saved at:
echo   app\build\outputs\bundle\release\app-release.aab
echo.
pause
