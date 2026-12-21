# WinDooR PL

Production-ready структура: **client** (frontend) и **server** (backend), админка внутри client.

## Структура

```
├── client/                 # Frontend
│   ├── site/               # Публичный сайт (HTML, CSS, JS)
│   ├── admin/              # Админ-панель
│   ├── shared/              # Общие ресурсы
│   └── api/                 # Счётчик посещений (track.js → /lib/track.js)
├── server/                 # Backend (Node.js + Express + Prisma)
│   ├── src/
│   │   ├── config/         # env, paths
│   │   ├── controllers/
│   │   ├── middlewares/    # auth, errorHandler
│   │   ├── routes/         # /api/v1
│   │   ├── services/
│   │   └── utils/
│   ├── prisma/             # schema, migrations, seed
│   └── uploads/            # создаётся при первом запуске
├── docker-compose.yml      # PostgreSQL + server
├── .env.example
└── README.md
```

## Требования

- Node.js 20+
- PostgreSQL 15+ (или Docker)

## Запуск локально (без Docker)

### 1. База данных

Создайте БД и пользователя PostgreSQL, например:

```bash
createdb windoor
# или: psql -c "CREATE USER windoor WITH PASSWORD 'windoor'; CREATE DATABASE windoor OWNER windoor;"
```

### 2. Backend

**Важно:** запускайте команды из папки, где лежат и `client/`, и `server/` (корень проекта). Сервер можно запускать из корня: `node server/src/server.js` или из `server/`: `npm run dev` — корень проекта определяется автоматически.

```bash
cd server
cp .env.example .env
```

В `.env` укажите:

- `DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/windoor`
- `JWT_SECRET` — случайная строка (например: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- при необходимости `ADMIN_EMAIL`, `ADMIN_PASSWORD`

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Сервер: **http://localhost:3000**

- Сайт: http://localhost:3000/
- Админка: http://localhost:3000/admin/
- API: http://localhost:3000/api/v1/...

Первый вход в админку: логин/пароль из `ADMIN_EMAIL` / `ADMIN_PASSWORD` (после seed по умолчанию `admin@windoorpl.com` / `admin`).

## Админка

- **Overview** — посетители, просмотры, заявки по дням, популярные страницы, источники и устройства
- **Requests** — заявки: поиск, статусы, заметки, выгрузка в Excel (CSV)
- **Slides** — фото на главной: порядок, показать/скрыть, замена
- **Products** — товары на главной
- **Photos** — загруженные фото и где они используются
- **Account** — смена пароля

Статистика собирается без cookies. IP-адрес не сохраняется: вместо него пишется анонимный код, который меняется каждый день. Начало суток задаёт `STATS_TIMEZONE`.

## Запуск через Docker

```bash
cp .env.example .env
# В .env задайте JWT_SECRET (обязательно), при необходимости POSTGRES_* и PORT

docker-compose up -d postgres
# Дождитесь старта БД, затем:

cd server
cp .env.example .env
# В server/.env укажите DATABASE_URL=postgresql://windoor:windoor@localhost:5432/windoor (или из .env)
npx prisma migrate deploy
npm run db:seed
cd ..
docker-compose up -d server
```

Или поднять только PostgreSQL и запускать сервер локально:

```bash
docker-compose up -d postgres
cd server && npm run dev
```

## API (версия v1)

- `POST /api/v1/auth/login` — логин (cookie с JWT)
- `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`
- `GET /api/v1/content/pages`, `GET /api/v1/content/pages/:slug`
- `GET /api/v1/content/hero-slides`
- `GET /api/v1/uploads/:filename` — раздача загруженных файлов

Админские маршруты (требуют JWT):

- `GET/POST/PUT/DELETE /api/v1/admin/hero-slides` (и `:id`)
- `GET /api/v1/admin/media`, `POST /api/v1/admin/media`, `DELETE /api/v1/admin/media/:id`

## База данных

Модели: **User**, **Page**, **Section**, **Media**. Hero-слайды хранятся в секции страницы `home` (тип `hero_slides`).

Команды в `server/`:

- `npm run db:migrate` — применить миграции
- `npm run db:seed` — создать админа и начальные данные
- `npm run db:studio` — Prisma Studio
# WinDooR Demo

Full-stack demo project for a window & door company website.  
Includes public landing page, contact form and admin panel for managing requests.

---

## 🚀 Stack

**Backend**
- Node.js
- Express
- PostgreSQL
- Prisma ORM
- JWT authentication
- Docker support

**Frontend**
- Vanilla JS
- HTML / CSS
- Fetch API

---

## ✨ Features

- Public landing page
- Contact form submission
- File upload support
- Admin authentication
- Admin panel:
  - View contact requests
  - Change request status (new → in progress → done)
- REST API (versioned `/api/v1`)
- Swagger documentation
- Security (Helmet, rate limiting)
- Docker ready

---
