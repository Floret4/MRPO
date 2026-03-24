#!/bin/bash

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}🚀 Запуск всего проекта${NC}"
echo -e "${BLUE}========================================${NC}"

# Проверка наличия Docker
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker не установлен${NC}"
    echo "Пожалуйста, установите Docker: https://docs.docker.com/get-docker/"
    exit 1
fi

# Проверка наличия Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose не установлен${NC}"
    echo "Пожалуйста, установите Docker Compose: https://docs.docker.com/compose/install/"
    exit 1
fi

# Функция для проверки порта
check_port() {
    local port=$1
    local service=$2
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
        echo -e "${YELLOW}⚠️  Порт $port уже используется ($service)${NC}"
        return 1
    fi
    return 0
}

# Проверка портов
echo -e "${YELLOW}🔍 Проверка портов...${NC}"
check_port 5432 "PostgreSQL"
check_port 3000 "Веб-приложение (предположительно)"
check_port 5050 "pgAdmin"

# 1. Запуск базы данных
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}1. Запуск базы данных PostgreSQL${NC}"
echo -e "${BLUE}========================================${NC}"

# Останавливаем существующие контейнеры, если они есть
echo -e "${YELLOW}🛑 Остановка существующих контейнеров...${NC}"
docker-compose down 2>/dev/null

# Запускаем контейнеры
echo -e "${YELLOW}🚀 Запуск контейнеров...${NC}"
docker-compose up -d

# Ожидание готовности PostgreSQL
echo -e "${YELLOW}⏳ Ожидание готовности PostgreSQL...${NC}"
attempt=0
max_attempts=30

while [ $attempt -lt $max_attempts ]; do
    if docker exec shoe-store-postgres pg_isready -U postgres > /dev/null 2>&1; then
        echo -e "${GREEN}✅ PostgreSQL готов${NC}"
        break
    fi
    attempt=$((attempt + 1))
    echo -n "."
    sleep 2
done

if [ $attempt -eq $max_attempts ]; then
    echo -e "${RED}❌ PostgreSQL не запустился за отведенное время${NC}"
    docker-compose logs postgres
    exit 1
fi

# 2. Проверка и создание базы данных
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}2. Проверка базы данных${NC}"
echo -e "${BLUE}========================================${NC}"

DB_CHECK=$(docker exec shoe-store-postgres psql -U postgres -d shoestore -c "SELECT 1" 2>&1)

if [[ $DB_CHECK == *"does not exist"* ]]; then
    echo -e "${YELLOW}📦 Создание базы данных shoestore...${NC}"
    docker exec shoe-store-postgres psql -U postgres -c "CREATE DATABASE shoestore;"
    echo -e "${GREEN}✅ База данных создана${NC}"
else
    echo -e "${GREEN}✅ База данных shoestore существует${NC}"
fi

# 3. Применение миграций
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}3. Применение миграций${NC}"
echo -e "${BLUE}========================================${NC}"

# Проверка наличия миграций
if [ -f "migrations/0001_create_tables.sql" ]; then
    echo -e "${YELLOW}📝 Применение миграции 0001_create_tables.sql...${NC}"
    docker exec -i shoe-store-postgres psql -U postgres -d shoestore < migrations/0001_create_tables.sql
    echo -e "${GREEN}✅ Миграция 0001 применена${NC}"
else
    echo -e "${YELLOW}⚠️  Файл 0001_create_tables.sql не найден${NC}"
fi

if [ -f "migrations/0002_import_data.sql" ]; then
    echo -e "${YELLOW}📝 Применение миграции 0002_import_data.sql...${NC}"
    docker exec -i shoe-store-postgres psql -U postgres -d shoestore < migrations/0002_import_data.sql
    echo -e "${GREEN}✅ Миграция 0002 применена${NC}"
else
    echo -e "${YELLOW}⚠️  Файл 0002_import_data.sql не найден${NC}"
fi

# 4. Импорт данных (если нужно)
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}4. Импорт данных${NC}"
echo -e "${BLUE}========================================${NC}"

# Проверяем, есть ли скрипт импорта
if [ -f "scripts/import-data.sh" ]; then
    echo -e "${YELLOW}📥 Запуск скрипта импорта данных...${NC}"
    chmod +x scripts/import-data.sh
    # Запускаем с опцией 2 (только импорт без очистки)
    echo "2" | ./scripts/import-data.sh
else
    echo -e "${YELLOW}⚠️  Скрипт импорта данных не найден${NC}"
fi

# 5. Проверка состояния базы данных
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}5. Проверка состояния базы данных${NC}"
echo -e "${BLUE}========================================${NC}"

echo -e "${YELLOW}📊 Количество записей в таблицах:${NC}"
docker exec shoe-store-postgres psql -U postgres -d shoestore -t -c "
SELECT
    'roles' AS table_name, COUNT(*) AS count FROM roles
UNION ALL
SELECT 'users', COUNT(*) FROM users
UNION ALL
SELECT 'categories', COUNT(*) FROM categories
UNION ALL
SELECT 'manufacturers', COUNT(*) FROM manufacturers
UNION ALL
SELECT 'suppliers', COUNT(*) FROM suppliers
UNION ALL
SELECT 'units', COUNT(*) FROM units
UNION ALL
SELECT 'products', COUNT(*) FROM products
UNION ALL
SELECT 'pickup_points', COUNT(*) FROM pickup_points
UNION ALL
SELECT 'order_statuses', COUNT(*) FROM order_statuses
UNION ALL
SELECT 'orders', COUNT(*) FROM orders
UNION ALL
SELECT 'order_items', COUNT(*) FROM order_items
ORDER BY table_name;" | while read line; do
    if [[ ! -z "$line" ]]; then
        echo -e "${GREEN}  $line${NC}"
    fi
done

# 6. Запуск приложения
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}6. Запуск приложения${NC}"
echo -e "${BLUE}========================================${NC}"

# Поиск приложения
# Проверяем различные возможные места расположения приложения
APP_PATHS=(
    "../app"
    "../src"
    ".."
    "."
    "../backend"
    "../frontend"
)

APP_FOUND=false

for path in "${APP_PATHS[@]}"; do
    if [ -f "$path/package.json" ]; then
        echo -e "${YELLOW}📦 Найдено Node.js приложение в $path${NC}"
        APP_FOUND=true
        cd "$path"
        
        # Проверяем, установлены ли зависимости
        if [ ! -d "node_modules" ]; then
            echo -e "${YELLOW}📦 Установка зависимостей npm...${NC}"
            npm install
        fi
        
        # Запускаем приложение
        echo -e "${YELLOW}🚀 Запуск Node.js приложения...${NC}"
        
        # Проверяем доступные скрипты
        if grep -q '"start"' package.json; then
            npm start &
        elif grep -q '"dev"' package.json; then
            npm run dev &
        else
            echo -e "${YELLOW}⚠️  Скрипт запуска не найден в package.json${NC}"
            echo -e "${YELLOW}Запуск через node...${NC}"
            # Ищем основной файл
            MAIN_FILE=$(grep '"main"' package.json | cut -d'"' -f4)
            if [ -n "$MAIN_FILE" ]; then
                node $MAIN_FILE &
            else
                echo -e "${RED}❌ Не удалось определить точку входа приложения${NC}"
            fi
        fi
        break
    elif [ -f "$path/pom.xml" ]; then
        echo -e "${YELLOW}📦 Найдено Java приложение в $path${NC}"
        APP_FOUND=true
        # Здесь можно добавить запуск Java приложения
        break
    elif [ -f "$path/requirements.txt" ]; then
        echo -e "${YELLOW}📦 Найдено Python приложение в $path${NC}"
        APP_FOUND=true
        # Здесь можно добавить запуск Python приложения
        break
    fi
done

if [ "$APP_FOUND" = false ]; then
    echo -e "${YELLOW}⚠️  Приложение не найдено в стандартных местах${NC}"
    echo -e "${YELLOW}Пожалуйста, запустите приложение вручную${NC}"
fi

# 7. Вывод информации
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}✅ Проект успешно запущен!${NC}"
echo -e "${BLUE}========================================${NC}"
echo -e "${YELLOW}📊 Информация о сервисах:${NC}"
echo ""
echo -e "${GREEN}База данных PostgreSQL:${NC}"
echo -e "  ${GREEN}Хост:${NC} localhost:5432"
echo -e "  ${GREEN}База:${NC} shoestore"
echo -e "  ${GREEN}Пользователь:${NC} postgres"
echo -e "  ${GREEN}Пароль:${NC} postgres"
echo ""
echo -e "${GREEN}Данные для входа:${NC}"
echo -e "  ${YELLOW}Администратор:${NC} 94d5ous@gmail.com / uzWC67"
echo -e "  ${YELLOW}Менеджер:${NC} 1diph5e@tutanota.com / 8ntwUp"
echo -e "  ${YELLOW}Клиент:${NC} 5d4zbu@tutanota.com / rwVDh9"
echo ""
echo -e "${GREEN}Полезные команды:${NC}"
echo -e "  ${YELLOW}Остановить проект:${NC} docker-compose down"
echo -e "  ${YELLOW}Просмотр логов БД:${NC} docker-compose logs postgres"
echo -e "  ${YELLOW}Войти в psql:${NC} docker exec -it shoe-store-postgres psql -U postgres -d shoestore"
echo ""
echo -e "${YELLOW}⚠️  Приложение может быть доступно на порту 3000 или другом${NC}"
echo -e "${BLUE}========================================${NC}"

# Сохраняем PID приложения, если оно было запущено
if [ "$APP_FOUND" = true ] && [ -n "$!" ]; then
    echo $! > .app.pid
    echo -e "${YELLOW}PID приложения сохранен в .app.pid${NC}"
fi

# Ожидание
echo -e "${YELLOW}Нажмите Ctrl+C для остановки всех сервисов${NC}"
echo -e "${BLUE}========================================${NC}"

# Обработка Ctrl+C
trap 'echo -e "\n${YELLOW}🛑 Остановка приложения...${NC}"; kill $(cat .app.pid) 2>/dev/null; docker-compose down; exit 0' INT

# Бесконечное ожидание
while true; do
    sleep 1
done
