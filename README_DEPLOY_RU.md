# COSMOS: деплой на Amvera

Проект подготовлен как standalone React/Vite-приложение под Docker.

## Что делать

1. Распаковать архив.
2. Залить содержимое папки в репозиторий Amvera или загрузить через интерфейс.
3. В Amvera выбрать Docker-окружение.
4. Запустить сборку.

Amvera увидит `amvera.yml` и `Dockerfile`, соберет фронтенд через pnpm и запустит Nginx на порту 80.

## Локальная проверка через Docker

```bash
docker build -t cosmos .
docker run --rm -p 8080:80 cosmos
```

Открыть:

```text
http://localhost:8080
```

## Локальный запуск без Docker

```bash
corepack enable
corepack prepare pnpm@10 --activate
pnpm install
pnpm run dev
```

Открыть:

```text
http://localhost:5173
```

## Что было изменено

- Удалена workspace-зависимость `@workspace/api-client-react`.
- `catalog:` зависимости заменены на обычные версии.
- Убраны Replit-only Vite-плагины.
- `vite.config.ts` больше не требует обязательные `PORT` и `BASE_PATH`.
- Добавлены `Dockerfile`, `nginx.conf`, `amvera.yml`, `.dockerignore`.
- SPA-маршруты настроены через `try_files ... /index.html`.
