# WinDooR PL

Production-ready структура: **client** (frontend) и **server** (backend), админка внутри client.

## Структура

```
├── client/                 # Frontend
│   ├── site/               # Публичный сайт (HTML, CSS, JS)
│   ├── admin/              # Админ-панель
│   ├── shared/              # Общие ресурсы
│   └── api/                 # Запросы к backend (api.js → /lib/api.js)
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
├── docker-compose.dev.yml  # то же с живым обновлением кода
├── scripts/smoke-test.sh   # проверка запущенного проекта
├── .env.example
└── README.md
```

## Запуск одной командой (Docker)

Нужен только Docker (Docker Desktop, Colima или другой).

```bash
cp .env.example .env
docker compose up --build
```

- Сайт: http://localhost:3000
- Админка: http://localhost:3000/admin/ (логин и пароль: `ADMIN_EMAIL` и `ADMIN_PASSWORD` из `.env`)
- Документация API: http://localhost:3000/docs/

База, миграции, администратор и начальные слайды создаются сами. Заявки и загруженные фото хранятся в томах Docker и не пропадают после перезапуска.

| Что сделать | Команда |
|---|---|
| Остановить | `docker compose down` |
| Посмотреть логи | `docker compose logs -f server` |
| Проверить, что всё работает | `sh scripts/smoke-test.sh` |
| Удалить и базу, и фото | `docker compose down --volumes` |

### Разработка в Docker

Изменения в `client/` видны после обновления страницы, при изменениях в `server/src/` сервер перезапускается сам:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

## Запуск сервера без Docker

Нужен Node.js 20+. База при этом может остаться в Docker:

```bash
cp .env.example .env
docker compose up -d postgres

cd server
cp .env.example .env
npm install
npx prisma generate
npm run db:migrate
npm run db:seed
npm run dev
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
