@echo off
echo ==============================================
echo SEGORA APK BUILDER
echo ==============================================

set JAVA_HOME=C:\Program Files\Android\Android Studio\jbr

echo 1. Membangun Production React Frontend (Vite)...
cd frontend
call npm run build

echo 2. Menyinkronkan file Web ke Native Android (Capacitor)...
call npx cap sync

echo 3. Membangun file APK Android (Gradle)...
cd android
call gradlew.bat assembleDebug

echo ==============================================
echo Selesai! Membuka folder lokasi file APK...
echo ==============================================
explorer "%CD%\app\build\outputs\apk\debug"
pause
