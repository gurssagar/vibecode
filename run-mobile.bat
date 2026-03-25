@echo off
set PATH=C:\Users\Gursa\Desktop\vibecode\node20\node-v20.11.1-win-x64;%PATH%
set ANDROID_HOME=C:\AndroidSDK
set ANDROID_SDK_ROOT=C:\AndroidSDK
set JAVA_HOME=C:\AndroidSDK\jdk-17.0.11+9
cd /d C:\Users\Gursa\Desktop\vibecode\apps\mobile-app
echo Using Node: 
node --version
echo.
echo Starting Expo...
npx expo start --android
