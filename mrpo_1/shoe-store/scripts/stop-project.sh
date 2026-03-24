#!/bin/bash

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${YELLOW}🛑 Остановка всего проекта${NC}"
echo -e "${BLUE}========================================${NC}"

# Остановка приложения
if [ -f ".app.pid" ]; then
    APP_PID=$(cat .app.pid)
    echo -e "${YELLOW}🛑 Остановка приложения (PID: $APP_PID)...${NC}"
    kill $APP_PID 2>/dev/null
    rm -f .app.pid
    echo -e "${GREEN}✅ Приложение остановлено${NC}"
else
    echo -e "${YELLOW}⚠️  PID файл приложения не найден${NC}"
fi

# Остановка контейнеров
echo -e "${YELLOW}🛑 Остановка контейнеров...${NC}"
docker-compose down

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Контейнеры остановлены${NC}"
else
    echo -e "${RED}❌ Ошибка при остановке контейнеров${NC}"
fi

echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}✅ Все сервисы остановлены${NC}"
echo -e "${BLUE}========================================${NC}"
