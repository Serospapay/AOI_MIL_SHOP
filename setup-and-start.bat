@echo off
chcp 65001 >nul
echo ========================================
echo   Mil-Spec Shop - Повна установка
echo ========================================
echo.

REM Встановлення залежностей
echo [1/4] Встановлення залежностей...
call npm install
if errorlevel 1 (
    echo [ERROR] Помилка при встановленні залежностей!
    pause
    exit /b 1
)
echo [OK] Залежності встановлено
echo.

REM Перевірка .env.local
if not exist ".env.local" (
    echo [2/4] Створення .env.local...
    (
        echo # MongoDB
        echo MONGODB_URI=mongodb://localhost:27017/mil-spec-shop
        echo.
        echo # NextAuth
        echo NEXTAUTH_URL=http://localhost:3000
        echo NEXTAUTH_SECRET=change-this-to-a-random-secret-key
        echo.
        echo # Stripe (опціонально)
        echo NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
        echo STRIPE_SECRET_KEY=
        echo STRIPE_WEBHOOK_SECRET=
        echo.
        echo # Nova Poshta (опціонально)
        echo NOVA_POSHTA_API_KEY=
    ) > .env.local
    echo [OK] Файл .env.local створено
) else (
    echo [2/4] [OK] Файл .env.local вже існує
)
echo.

REM Перевірка MongoDB
echo [3/4] Перевірка MongoDB...
echo [INFO] Переконайтеся, що MongoDB запущено на localhost:27017
timeout /t 2 /nobreak >nul

REM Заповнення бази даних
echo [3/4] Заповнення бази даних тестовими даними...
echo (Це може зайняти кілька секунд...)
call npm run seed
if errorlevel 1 (
    echo [WARNING] Помилка при заповненні бази даних
    echo Можливо MongoDB не запущено або база вже заповнена
    echo Продовжую запуск...
) else (
    echo [OK] База даних заповнена тестовими даними
)
echo.

REM Запуск сервера
echo [4/4] Запуск сервера розробки...
echo.
echo ========================================
echo   Сервер доступний на:
echo   http://localhost:3000
echo ========================================
echo.
echo Тестові облікові записи:
echo   Адмін: admin@milspec.com / Admin123
echo   Користувач: user@milspec.com / Admin123
echo.
echo Натисніть Ctrl+C для зупинки
echo.
echo ========================================
echo.

call npm run dev

pause
