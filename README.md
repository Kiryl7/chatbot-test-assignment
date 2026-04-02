# Chatbot Test Assignment

Готовый каркас demo-проекта под тестовое задание: ChatGPT-like интерфейс на Next.js + Supabase + TanStack Query.

## Что реализовано

- chat UI в стиле ChatGPT
- стриминг ответа с сервера в клиент
- интеграция с LLM через OpenAI или Gemini
- список чатов слева, хранение в Postgres (Supabase)
- авторизация по magic link через Supabase Auth
- анонимный доступ с лимитом 3 вопроса
- синхронизация новых чатов и сообщений между вкладками через Supabase Realtime
- загрузка изображений в чат
- загрузка документов (`txt`, `md`, `pdf`) и подмешивание чанков в контекст модели
- разделение на слои: client / REST API / repositories / services / storage
- обращение к БД только из API-слоя и серверных сервисов
- Supabase service role используется только на сервере

## 🎥 Demo Video

https://drive.google.com/file/d/18WfAr5eXaFRLh2FplvTampQ7A8nHLeAM/view?usp=sharing

## Архитектура

```text
app/
  api/                    # REST API endpoints
  chat/                   # UI pages
components/
  chat/                   # chat widgets
  layout/                 # sidebar
  ui/                     # shadcn-like components
hooks/                    # TanStack Query + realtime hooks
lib/api/                  # client-side API wrapper
lib/server/
  auth.ts                 # user/anonymous identity resolving
  db/                     # Supabase admin client
  repositories/           # direct DB access
  services/               # business logic
  storage/                # Supabase Storage adapter
  llm/                    # LLM provider abstraction
migrations/               # SQL schema
```

## API design

### Chats
- `GET /api/chats` — список чатов пользователя/анонимной сессии
- `POST /api/chats` — создать чат
- `GET /api/chats/:chatId/messages` — получить сообщения чата

### Messaging
- `POST /api/chat/stream` — отправка сообщения и стриминг ответа

### Uploads
- `POST /api/uploads/image` — загрузка изображения
- `POST /api/uploads/document` — загрузка документа и индексирование текста

### Session
- `GET /api/auth/session` — анонимная сессия
- `GET /api/me` — текущая identity

## DB design

Основные сущности:

- `chats` — мета чат-сессии
- `messages` — история сообщений
- `attachments` — прикреплённые файлы к конкретному сообщению
- `documents` — документы, привязанные к чату
- `document_chunks` — чанки для retrieval по контексту
- `anonymous_usage` — учёт бесплатных вопросов

Почему схема нормальная:

- нет дублирования истории в `chats`
- attachments вынесены отдельно
- documents и chunks подготовлены под рост и более умный retrieval
- индексы добавлены на частые запросы
- realtime подписывается только на таблицы `chats` и `messages`

## Как запустить

1. Установить зависимости:

```bash
npm install
```

2. Скопировать env:

```bash
cp .env.example .env.local
```

3. Заполнить переменные:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
GEMINI_API_KEY=
LLM_PROVIDER=openai
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. В Supabase:
- создать buckets `chat-images` и `chat-documents`
- применить SQL из `migrations/001_init.sql`
- включить email auth / magic link
- убедиться, что Realtime включён для `chats` и `messages`

5. Запустить dev server:

```bash
npm run dev
```

## Что я бы сделал следующим шагом

- полноценный markdown rendering ответов
- embeddings + pgvector вместо простого keyword lookup
- rename chat по первому сообщению
- удаление / архивация чатов
- pagination для истории
- drag-and-drop uploads
- unit/integration tests
- optimistic updates и smoother streaming UX
- полноценные shadcn generated components
- deploy на Vercel + Supabase project

## Безопасность

- service role key используется только на сервере
- клиент общается только с REST API
- прямых вызовов БД из компонентов нет
- public supabase client нужен только для auth/realtime
- chat access проверяется на сервере по owner identity
