@echo off
chcp 65001 >nul
echo ========================================
echo   Mil-Spec Shop - Заповнення БД
echo ========================================
echo.

REM Перевірка .env.local
if not exist ".env.local" (
    echo [ERROR] Файл .env.local не знайдено!
    echo Створіть файл .env.local перед запуском
    pause
    exit /b 1
)

REM Перевірка MongoDB
echo [INFO] Переконайтеся, що MongoDB запущено на localhost:27017
echo.

REM Заповнення бази даних
echo Заповнення бази даних тестовими даними...
echo (Це може зайняти кілька секунд...)
echo.
call npm run seed
if errorlevel 1 (
    echo [ERROR] Помилка при заповненні бази даних!
    echo Перевірте:
    echo   1. Чи запущено MongoDB
    echo   2. Чи правильно налаштовано MONGODB_URI в .env.local
    pause
    exit /b 1
) else (
    echo.
    echo [OK] База даних успішно заповнена тестовими даними!
    echo.
    echo Тестові облікові записи:
    echo   Адмін: admin@milspec.com / Admin123
    echo   Модератор: moderator@milspec.com / Admin123
    echo   Користувач: user@milspec.com / Admin123
)

echo.
pause
