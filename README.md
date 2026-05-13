# AroxAI — запуск

## Структура проекта
```
aroxai/
├── backend/
│   ├── server.js       # Express + Anthropic SSE
│   └── package.json
└── frontend/
    └── index.html      # Весь UI в одном файле
```

## Установка и запуск

### 1. Установить зависимости
```bash
cd backend
npm install
```

### 2. Создать файл .env
```bash
# в папке backend/ создай файл .env:
ANTHROPIC_API_KEY=sk-ant-...ваш_ключ...
PORT=5500
```

### 3. Запустить
```bash
# Обычный запуск
node server.js

# Режим разработки (автоперезапуск)
npm run dev
```

### 4. Открыть в браузере
```
http://localhost:5500/index.html
```

---

## Получить API ключ
1. Зайди на https://console.anthropic.com
2. API Keys → Create Key
3. Вставь в .env файл

## Функции
- ✅ Streaming ответов (SSE)
- ✅ История чатов (localStorage)
- ✅ Markdown + подсветка кода
- ✅ Регенерация ответа
- ✅ Копирование ответа и кода
- ✅ Автозаголовок чата
- ✅ Поиск по истории
- ✅ Темы/теги запросов
- ✅ Адаптивный textarea
