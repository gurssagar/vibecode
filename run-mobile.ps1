$env:PATH = "C:\Users\Gursa\Desktop\vibecode\node20\node-v20.11.1-win-x64;" + $env:PATH
$env:ANDROID_HOME = "C:\AndroidSDK"
$env:ANDROID_SDK_ROOT = "C:\AndroidSDK"
$env:JAVA_HOME = "C:\AndroidSDK\jdk-17.0.11+9"
Set-Location "C:\Users\Gursa\Desktop\vibecode\apps\mobile-app"
Write-Host "Node version:"
node --version
Write-Host "`nStarting Expo..."
npx expo start --android
