# Запуск проекта WinDooR PL без Docker

Проще всего запустить всё одной командой через Docker, см. README.

## Требования

- **Node.js** 20 или выше
- **PostgreSQL** 15+ (установлен и запущен локально или в Docker)
- Терминал / командная строка

## 1. База данных

Создайте базу и пользователя (в psql или pgAdmin):

```sql
CREATE USER windoor WITH PASSWORD 'your_password';
CREATE DATABASE windoor OWNER windoor;
```

Или через Docker, из корня проекта (база будет на порту 5433):

```bash
cp .env.example .env
docker compose up -d postgres
```

## 2. Backend (сервер)

```bash
cd server
cp .env.example .env
```

Отредактируйте `.env`:

- `DATABASE_URL="postgresql://windoor:your_password@localhost:5432/windoor"`
- `JWT_SECRET` — случайная строка (например: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- При необходимости поменяйте `ADMIN_EMAIL` и `ADMIN_PASSWORD` для первого входа

Установка зависимостей и миграции:

```bash
npm install
npx prisma generate
npm run db:migrate
npm run db:seed
```

Запуск:

```bash
npm run dev
```

Сервер будет доступен по адресу: **http://localhost:3000**

## 3. Что где открывать

| URL | Назначение |
|-----|------------|
| http://localhost:3000/ | Сайт (статика из `client/site/`) |
| http://localhost:3000/admin/ | Админ-панель (`client/admin/`) |
| http://localhost:3000/admin/login.html | Вход в админку |
| http://localhost:3000/api/v1/... | REST API |

Первый вход в админку: логин и пароль из `.env` (`ADMIN_EMAIL`, `ADMIN_PASSWORD`). После `db:seed` по умолчанию: `admin@windoorpl.com` / `admin` (или то, что задали в `.env`).

## 4. Структура и фронтенд

- Публичный сайт: **`client/site/`**. Админка: **`client/admin/`**. Общий API-клиент: **`client/api/api.js`** (раздаётся как `/lib/api.js`).
- Статика: `/` → `client/site/`, `/admin/` → `client/admin/`.

## 5. Полезные команды (в папке `server/`)

```bash
npm run dev          # Сервер с автоперезапуском
npm start            # Сервер без watch
npm run db:migrate   # Применить миграции (production)
npm run db:studio    # Открыть Prisma Studio (просмотр БД)
npm run db:seed      # Повторно выполнить seed (админ + слайды по умолчанию)
```

## 6. Production (кратко)

- Установите `NODE_ENV=production`.
- Задайте надёжный `JWT_SECRET` и смените пароль админа.
- Используйте обратный прокси (nginx / Caddy) перед Node.
- В прокси включите HTTPS и при необходимости заголовки безопасности (HSTS, CSP и т.д.).
- Миграции: `npm run db:migrate` (без `dev`).
