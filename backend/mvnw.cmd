@echo off
REM Maven Wrapper script for Windows
REM See https://maven.apache.org/wrapper/

setlocal

set "MAVEN_PROJECTBASEDIR=%~dp0"
set "MAVEN_WRAPPER_PROPERTIES=%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.properties"

if not exist "%MAVEN_WRAPPER_PROPERTIES%" (
    echo Error: maven-wrapper.properties not found
    exit /b 1
)

for /f "tokens=1,* delims==" %%a in ('findstr "distributionUrl" "%MAVEN_WRAPPER_PROPERTIES%"') do set "DIST_URL=%%b"

for %%i in ("%DIST_URL%") do set "DIST_NAME=%%~ni"
set "DISTS_ROOT=%USERPROFILE%\.m2\wrapper\dists"
set "MAVEN_HOME=%DISTS_ROOT%\%DIST_NAME%"

REM Reuse any already-cached mvn.cmd in wrapper dists
if exist "%DISTS_ROOT%" (
    for /r "%DISTS_ROOT%" %%f in (mvn.cmd) do (
        if exist "%%f" (
            call "%%f" %*
            exit /b %ERRORLEVEL%
        )
    )
)

if not exist "%MAVEN_HOME%" mkdir "%MAVEN_HOME%"
set "DIST_FILE=%MAVEN_HOME%\%DIST_NAME%.zip"
echo Downloading Maven from %DIST_URL%
powershell -NoProfile -Command "Invoke-WebRequest -Uri '%DIST_URL%' -OutFile '%DIST_FILE%'"
if errorlevel 1 (
    echo Error: Failed to download Maven from %DIST_URL%
    exit /b 1
)
powershell -NoProfile -Command "Expand-Archive -Path '%DIST_FILE%' -DestinationPath '%MAVEN_HOME%' -Force"
del "%DIST_FILE%" 2>nul

for /r "%MAVEN_HOME%" %%f in (mvn.cmd) do (
    if exist "%%f" (
        call "%%f" %*
        exit /b %ERRORLEVEL%
    )
)

echo Error: mvn.cmd not found in %MAVEN_HOME%
exit /b 1
