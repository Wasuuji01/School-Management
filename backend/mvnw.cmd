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
set "MAVEN_HOME=%USERPROFILE%\.m2\wrapper\dists\%DIST_NAME%"

if not exist "%MAVEN_HOME%" (
    mkdir "%MAVEN_HOME%"
    set "DIST_FILE=%MAVEN_HOME%\%DIST_NAME%.zip"
    echo Downloading Maven from %DIST_URL%
    powershell -Command "Invoke-WebRequest -Uri '%DIST_URL%' -OutFile '%MAVEN_HOME%\%DIST_NAME%.zip'"
    powershell -Command "Expand-Archive -Path '%MAVEN_HOME%\%DIST_NAME%.zip' -DestinationPath '%MAVEN_HOME%' -Force"
    del "%MAVEN_HOME%\%DIST_NAME%.zip"
)

for /r "%MAVEN_HOME%" %%f in (mvn.cmd) do (
    if exist "%%f" (
        "%%f" %*
        goto :end
    )
)

echo Error: mvn.cmd not found in %MAVEN_HOME%
exit /b 1

:end
endlocal
