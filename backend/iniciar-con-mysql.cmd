@echo off
setlocal
pushd "%~dp0"
if not exist ".mysql-local\app-password.txt" (
    echo Falta configurar la instancia local de MySQL para pets_duoc.
    popd
    exit /b 1
)
set "DB_URL=jdbc:mysql://127.0.0.1:3316/pets_duoc?sslMode=REQUIRED"
set "DB_USER=pets_duoc"
set /p DB_PASSWORD=<".mysql-local\app-password.txt"
set /p JWT_SECRET=<".mysql-local\jwt-secret.txt"
set /p PETS_DEMO_ADMIN_PASSWORD=<".mysql-local\demo-admin-password.txt"
set /p PETS_DEMO_ADOPTER_PASSWORD=<".mysql-local\demo-adopter-password.txt"
set "PETS_DEMO=true"
java -jar target/pets-duoc-api-1.5.2.jar --spring.profiles.active=mysql
set "resultado=%ERRORLEVEL%"
popd
exit /b %resultado%
