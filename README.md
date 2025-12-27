# Mil-Spec Shop

Військовий одяг та тактичне спорядження - E-commerce платформа

## 🚀 Швидкий старт

### 1. Встановлення залежностей

```bash
npm install
```

### 2. Налаштування змінних оточення

Створіть файл `.env.local` в корені проекту:

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/mil-spec-shop

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Nova Poshta
NOVA_POSHTA_API_KEY=your-api-key-here
```

### 3. Запуск MongoDB

Переконайтеся, що MongoDB запущено локально або вкажіть URI до віддаленого сервера.

### 4. Заповнення бази даних тестовими даними (опціонально)

```bash
npm run seed
```

Це створить:
- Тестових користувачів (адмін, модератор, користувач)
- Тестові товари
- Тестові промокоди
- Тестові замовлення

**Тестові облікові записи:**
- Адмін: `admin@milspec.com` / `Admin123`
- Модератор: `moderator@milspec.com` / `Admin123`
- Користувач: `user@milspec.com` / `Admin123`

### 5. Запуск сервера розробки

```bash
npm run dev
```

Відкрийте [http://localhost:3000](http://localhost:3000) в браузері.

### 6. Збірка для production

```bash
npm run build
npm start
```

## 📋 Доступні команди

- `npm run dev` - Запуск сервера розробки
- `npm run build` - Збірка проекту для production
- `npm start` - Запуск production сервера
- `npm run lint` - Перевірка коду ESLint
- `npm run seed` - Заповнення бази даних тестовими даними

## 🛠️ Технології

- **Next.js 14+** - React фреймворк з App Router
- **TypeScript** - Типізація коду
- **MongoDB + Mongoose** - База даних
- **NextAuth.js** - Авторизація
- **Tailwind CSS** - Стилізація
- **Zustand** - Управління станом
- **Stripe** - Платіжна система
- **Zod** - Валідація даних

## 📁 Структура проекту

```
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── (admin)/      # Адмін-панель
│   │   ├── (auth)/       # Авторизація
│   │   └── (shop)/      # Магазин
│   ├── components/       # React компоненти
│   ├── lib/             # Утиліти та конфігурація
│   ├── store/           # Zustand stores
│   └── types/           # TypeScript типи
├── public/              # Статичні файли
├── scripts/             # Скрипти (seed, тощо)
└── ...
```

## 🔐 Ролі користувачів

- **admin** - Повний доступ до адмін-панелі
- **moderator** - Обмежений доступ
- **user** - Стандартний користувацький доступ

## 📖 Документація

Детальне керівництво з тестування дивіться в [TESTING_GUIDE.md](./TESTING_GUIDE.md)

## 🪟 Windows Batch скрипти

Для Windows користувачів доступні зручні batch скрипти:

- **`start.bat`** - Швидкий запуск проекту (автоматично встановлює залежності якщо потрібно)
- **`setup-and-start.bat`** - Повна установка з заповненням БД тестовими даними
- **`seed-only.bat`** - Тільки заповнення бази даних тестовими даними

## 🎨 Дизайн

Проект використовує "Tactical UI" дизайн з кольоровою палітрою:
- Olive Drab (Олива)
- Coyote Brown (Койот)
- Charcoal Grey (Вугільний)
- Matte Black (Матовий чорний)

## 📝 Примітки

- Для роботи Stripe потрібні тестові ключі з Stripe Dashboard
- Для роботи доставки потрібен API ключ Нової Пошти
- PWA працює тільки на HTTPS (в production)
