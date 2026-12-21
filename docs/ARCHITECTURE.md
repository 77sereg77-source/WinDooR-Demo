# Архитектура WinDooR PL

## Общая структура

- **client** — весь frontend (сайт + админка + общий API-клиент).
- **server** — backend, не зависит от frontend.
- Админ-панель входит в client: `client/admin/`.

## Стек

| Слой      | Технология        |
|----------|--------------------|
| Frontend | HTML, CSS, JS      |
| Backend  | Node.js 20+, Express |
| БД       | PostgreSQL 15+, Prisma |
| Auth     | JWT (httpOnly cookie) |

## Client

```
client/
├── site/       # Публичный сайт (страницы, стили, скрипты)
├── admin/      # Админ-панель (логин, дашборд, управление контентом)
├── shared/     # Общие ресурсы для site и admin
└── api/        # Счётчик посещений → track.js отдаётся как /lib/track.js
```

- Админка авторизуется через backend (POST /api/v1/auth/login), работает по REST API.
- `client/api/track.js` подключён на всех страницах сайта и считает просмотры для статистики.
- Админка — одна страница `client/admin/index.html`; разделы лежат в `client/admin/js/`, общие функции в `core.js`.

## Server (слои)

```
server/src/
├── config/       # env, пути (rootDir, client.site, client.admin, client.api)
├── routes/       # Маршруты /api/v1 (api.js, uploadMiddleware.js)
├── controllers/  # Обработка запросов, вызов сервисов
├── services/     # Бизнес-логика (auth, content, section, upload)
├── middlewares/  # requireAuth, errorHandler
└── utils/        # asyncHandler, ApiError
```

- **Версионирование API:** все эндпоинты под префиксом `/api/v1`.
- **JWT:** проверка в `requireAuth`, cookie задаётся при логине.
- **Ошибки:** центральный `errorHandler` в конце цепочки.
- **Конфиг:** `dotenv` + `config/index.js`.
- **Загрузки:** папка `uploads/` (в корне проекта или в server — задаётся через `UPLOAD_DIR`).

## База данных (модели)

- **User** — админы (email, пароль, роль).
- **Page** — страницы (slug, title).
- **Section** — блоки контента (pageId, key, type, content JSON). Hero-слайды хранятся в секции `hero_slides` страницы `home`.
- **Media** — метаданные загруженных файлов.

## Раздача статики

- `/` → `client/site/`
- `/admin/` → `client/admin/`
- `/lib/` → `client/api/` (track.js)

Загруженные файлы: `GET /api/v1/uploads/:filename`.
