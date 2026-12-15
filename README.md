# Shop Backend

REST API для інтернет-магазину дронів. Express + TypeScript + Prisma 8 + PostgreSQL 15+.

## Майбутні можливості API

Реєстрація і логін (cookie-сесії), профіль і адреси, каталог з категоріями,
сторінка товару з секціями і відгуками, кошик, оформлення замовлення
(кур'єр / Нова пошта / самовивіз), історія замовлень і статуси.

## Запуск

```bash
npm install
cp .env.example .env        # заповнити змінні (див. нижче)
openssl rand -hex 16        # згенерувати PASSWORD_PEPPER і JWT-секрети
npm run contract:emit       # згенерувати contract.json / contract.d.ts
npm run db:init             # створити таблиці в БД
npm run dev                 # http://localhost:3000/health
```

## Змінні середовища

| Змінна             | Опис                                 |
| ------------------ | ------------------------------------ |
| SERVER_PORT        | порт сервера (за замовчуванням 8000) |
| CORS_ORIGIN        | адреса фронтенду                     |
| DATABASE_URL       | підключення до PostgreSQL 15+        |
| JWT_ACCESS_SECRET  | секрет access-токена                 |
| JWT_REFRESH_SECRET | секрет refresh-токена                |
| PASSWORD_PEPPER    | pepper для паролів, hex              |
| NODE_ENV           | development / production             |

## Команди

| Команда               | Що робить                        |
| --------------------- | -------------------------------- |
| npm run dev           | запуск з автоперезапуском        |
| npm run typecheck     | перевірка типів                  |
| npm run check         | Biome: лінт і формат             |
| npm run check:fix     | автоформатування                 |
| npm run contract:emit | генерація контракту              |
| npm run db:init       | створити схему в порожній БД     |
| npm run db:update     | оновити БД під змінений контракт |
| npm run db:verify     | перевірити, що БД = контракт     |

## Робота з Prisma

1. Змінити `src/prisma/contract.prisma`
2. `npm run contract:emit`
3. `npm run db:update`
4. `npm run db:verify`
5. Закомітити `contract.prisma`, `contract.json`, `contract.d.ts`, `migrations/`

## Структура

```
src/
├── domain/        сутності та інтерфейси репозиторіїв
├── repositories/  запити до БД
├── services/      бізнес-логіка
├── transport/     routers, handlers, middlewares, dto, cookies
├── lib/           паролі, токени
├── shared/        помилки, константи
├── types/         глобальні типи Express
├── prisma/        contract.prisma, db.ts
├── config.ts  container.ts  app.ts  server.ts
```

## Архітектура

`router -> validate -> handler -> service -> repository -> БД`.
Залежності збираються в `container.ts`, помилки з `shared/errors.ts` обробляє `error-handler.ts`.

## Правила команди

- Гілки: `main` <- `dev` <- `feature/назва`, `fix/назва`
- Коміти: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`
- PR тільки в `dev`, мінімум 1 рев'ю тімліда
- Перед PR: `npm run typecheck && npm run check`

## Стиль коду

Biome: таби, подвійні лапки, рекомендовані правила. Перед комітом `npm run check:fix`.
