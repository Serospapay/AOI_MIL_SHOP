@echo off
chcp 65001 >nul
echo ========================================
echo   Mil-Spec Shop - Запуск проекту
echo ========================================
echo.

REM Перевірка чи встановлені залежності
if not exist "node_modules\" (
    echo [1/3] Встановлення залежностей...
    call npm install
    if errorlevel 1 (
        echo [ERROR] Помилка при встановленні залежностей!
        pause
        exit /b 1
    )
    echo [OK] Залежності встановлено
    echo.
) else (
    echo [OK] Залежності вже встановлені
    echo.
)

REM Перевірка .env.local
if not exist ".env.local" (
    echo [WARNING] Файл .env.local не знайдено!
    echo Створюю базовий .env.local...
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
    echo.
)

REM Перевірка MongoDB
echo [2/3] Перевірка підключення до MongoDB...
timeout /t 1 /nobreak >nul
echo [INFO] Переконайтеся, що MongoDB запущено на localhost:27017
echo.

REM Запуск dev сервера
echo [3/3] Запуск сервера розробки...
echo.
echo ========================================
echo   Сервер буде доступний на:
echo   http://localhost:3000
echo ========================================
echo.
echo Натисніть Ctrl+C для зупинки сервера
echo.
echo ========================================
echo.

call npm run dev

pause
