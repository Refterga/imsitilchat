# iMSITChat

Веб-мессенджер (Итоговый проект).

## Технологический стек
- **Backend**: NestJS, TypeORM, Socket.IO, Passport, JWT
- **Frontend**: React, Vite, TailwindCSS, Axios, Socket.IO Client
- **Database**: PostgreSQL

## Структура проекта
- `/backend` - Серверная часть (NestJS)
- `/frontend` - Клиентская часть (React)
- `docker-compose.yml` - Конфигурация для запуска PostgreSQL

## Запуск проекта

### Предварительные требования
- Node.js (v16+)
- PostgreSQL (v14+)
- Docker (опционально, для запуска БД)

### Установка и запуск

1. **База данных**
   Если у вас установлен Docker:
   ```bash
   docker-compose up -d
   ```
   Если нет, убедитесь, что PostgreSQL запущен локально, создайте базу данных `imsitchat` и обновите настройки подключения в `backend/.env`.

2. **Backend**
   ```bash
   cd backend
   npm install
   npm run start:dev
   ```
   Сервер запустится на http://localhost:3000

3. **Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Приложение доступно на http://localhost:5173

## Функциональность
- Регистрация и авторизация (JWT)
- Список пользователей
- Личные сообщения в реальном времени (WebSocket)
- История переписки

## Тестирование
Запуск тестов серверной части:
```bash
cd backend
npm run test       # Unit тесты
npm run test:e2e   # Integration тесты
```
