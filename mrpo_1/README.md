# Магазин обуви — Electron-приложение

## Требования

- Node.js 18+
- PostgreSQL 14+
- npm 9+

## Установка

```bash
# 1. Установить зависимости
npm install

# 2. Настроить подключение к БД
# Отредактируйте файл .env:
#   DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD

# 3. Применить миграции БД (если ещё не сделано)
./shoe-store/scripts/start-project.sh
```

## Запуск в режиме разработки

```bash
npm run dev
```

## Сборка

```bash
npm run build
```

## Структура проекта

```
src/
  main/           — Electron main-процесс
    db/           — Запросы к PostgreSQL
    index.ts      — Главный процесс + IPC-обработчики
    preload.ts    — Мост renderer ↔ main
  renderer/       — React UI
    pages/        — Страницы приложения
    components/   — Переиспользуемые компоненты
  shared/         — Общие TypeScript типы
images/           — Фотографии товаров
scripts/          — SQL миграции
```

## Экран входа
![alt](./images/1.png)

## Каталог
![alt](./images/2.png)

## Заказы
![alt](./images/3.png)

## ER-диаграмма
![ER-диаграмма](./images/er.jpg)

## Flowchart
![flowchart](./images/diagram.png)

## Роли пользователей

| Роль           | Товары                        | Заказы                   |
|----------------|-------------------------------|--------------------------|
| Гость          | Просмотр (без фильтров)       | —                        |
| Клиент         | Просмотр (без фильтров)       | —                        |
| Менеджер       | Просмотр + поиск/фильтр/сортировка | Просмотр          |
| Администратор  | Полный CRUD + поиск/фильтр/сортировка | Полный CRUD    |

## Цветовая схема

- Основной фон: `#FFFFFF`
- Дополнительный фон: `#7FFF00`
- Акцент: `#00FA9A`
- Шрифт: Times New Roman
- Строка без товара на складе: `#ADD8E6`
- Строка со скидкой > 15%: `#2E8B57`


## Линтер

`npm run lint`

```
  ...
  25:5   error  'React' must be in scope when using JSX  react/react-in-jsx-scope
  27:7   error  'React' must be in scope when using JSX  react/react-in-jsx-scope
  35:7   error  'React' must be in scope when using JSX  react/react-in-jsx-scope
  36:9   error  'React' must be in scope when using JSX  react/react-in-jsx-scope
  44:11  error  'React' must be in scope when using JSX  react/react-in-jsx-scope
  54:7   error  'React' must be in scope when using JSX  react/react-in-jsx-scope
  55:9   error  'React' must be in scope when using JSX  react/react-in-jsx-scope
  56:11  error  'React' must be in scope when using JSX  react/react-in-jsx-scope
  58:11  error  'React' must be in scope when using JSX  react/react-in-jsx-scope
  60:9   error  'React' must be in scope when using JSX  react/react-in-jsx-scope
  ...
  
  199 problems (199 errors, 0 warnings)
```

#### После правки линтера

`npm run lint`

```0 problems (0 errors, 0 warnings)```


#### CodeClimate.com
#### нет возможности для регистрации