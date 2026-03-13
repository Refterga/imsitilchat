# Архитектура проекта iMSITChat

## Общая схема
Проект реализован как клиент-серверное приложение (Client-Server Architecture) с использованием REST API для управления ресурсами и WebSocket для обмена сообщениями в реальном времени.

```mermaid
graph TD
    Client[Frontend (React + Vite)]
    Server[Backend (NestJS)]
    DB[(PostgreSQL)]
    
    Client -- REST API (HTTP) --> Server
    Client -- WebSocket (Socket.IO) --> Server
    Server -- TypeORM --> DB
```

## База данных (ER-диаграмма)
Используется реляционная база данных PostgreSQL. Основные сущности: `User` и `Message`.

```mermaid
erDiagram
    User {
        int id PK
        string username
        string password "Hashed"
        string role "user | admin"
        timestamp created_at
    }

    Message {
        int id PK
        string content
        int senderId FK
        int receiverId FK
        timestamp createdAt
    }

    User ||--o{ Message : "sends"
    User ||--o{ Message : "receives"
```

## Описание API

### Auth
- `POST /auth/register` - Регистрация нового пользователя
- `POST /auth/login` - Вход в систему (возвращает JWT токен)

### Users
- `GET /users` - Получение списка всех пользователей (требует JWT)

### Chat
- `WebSocket /` - Подключение к шлюзу чата
  - Event `sendMessage`: Отправка сообщения
  - Event `newMessage`: Получение нового сообщения
- `GET /chat/history?userId=...` - Получение истории сообщений с конкретным пользователем

## Безопасность
1. **JWT (JSON Web Token)**: Используется для аутентификации запросов. Токен передается в заголовке `Authorization: Bearer <token>`.
2. **Bcrypt**: Пароли хранятся в базе данных в хешированном виде.
3. **CORS**: Настроена политика Cross-Origin Resource Sharing для разрешения запросов с фронтенда.
4. **Guards**: NestJS Guards защищают роуты от неавторизованного доступа.
