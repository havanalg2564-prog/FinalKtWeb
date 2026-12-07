# 1. Скопировать шаблон окружения
cp .env.example .env

# 2. Поднять все сервисы (postgres, mongo, app) с пересборкой образа
docker compose up --build

# 3. Проверить, что контейнеры запустились
docker compose ps

# 4. Открыть Swagger
# http://localhost:3000/api

# 5. Проверить работоспособность
curl http://localhost:3000/auth/register -X POST \
  -H "Content-Type: application/json" \
  -d '{"email":"client@test.ru","password":"secret123","name":"Client"}'

# 6. Логи приложения
docker compose logs -f app

# 7. Остановка (данные сохраняются в volumes)
docker compose down

# 8. Полная очистка включая volumes с БД
docker compose down -v