-- =============================================
-- 1. Справочник ролей
-- =============================================
CREATE TABLE roles (
                       id SERIAL PRIMARY KEY,
                       name VARCHAR(50) NOT NULL UNIQUE
);

COMMENT ON TABLE roles IS 'Роли пользователей';
COMMENT ON COLUMN roles.name IS 'Название роли (Администратор, Менеджер, Клиент)';

-- =============================================
-- 2. Пользователи
-- =============================================
CREATE TABLE users (
                       id SERIAL PRIMARY KEY,
                       full_name VARCHAR(100) NOT NULL,
                       login VARCHAR(100) NOT NULL UNIQUE,
                       password VARCHAR(100) NOT NULL,
                       role_id INTEGER REFERENCES roles(id) ON DELETE SET NULL
);

CREATE INDEX idx_users_role ON users(role_id);
CREATE INDEX idx_users_login ON users(login);

COMMENT ON TABLE users IS 'Пользователи системы';
COMMENT ON COLUMN users.full_name IS 'ФИО пользователя';
COMMENT ON COLUMN users.login IS 'Логин (email)';
COMMENT ON COLUMN users.password IS 'Пароль';
COMMENT ON COLUMN users.role_id IS 'Ссылка на роль';

-- =============================================
-- 3. Категории товаров
-- =============================================
CREATE TABLE categories (
                            id SERIAL PRIMARY KEY,
                            name VARCHAR(100) NOT NULL UNIQUE
);

COMMENT ON TABLE categories IS 'Категории обуви';

-- =============================================
-- 4. Производители
-- =============================================
CREATE TABLE manufacturers (
                               id SERIAL PRIMARY KEY,
                               name VARCHAR(100) NOT NULL UNIQUE
);

COMMENT ON TABLE manufacturers IS 'Производители обуви';

-- =============================================
-- 5. Поставщики
-- =============================================
CREATE TABLE suppliers (
                           id SERIAL PRIMARY KEY,
                           name VARCHAR(100) NOT NULL UNIQUE
);

COMMENT ON TABLE suppliers IS 'Поставщики обуви';

-- =============================================
-- 6. Единицы измерения
-- =============================================
CREATE TABLE units (
                       id SERIAL PRIMARY KEY,
                       name VARCHAR(50) NOT NULL UNIQUE
);

COMMENT ON TABLE units IS 'Единицы измерения (шт., пара и т.д.)';

-- =============================================
-- 7. Товары
-- =============================================
CREATE TABLE products (
                          id SERIAL PRIMARY KEY,
                          article VARCHAR(50) NOT NULL UNIQUE,
                          name VARCHAR(200) NOT NULL,
                          unit_id INTEGER REFERENCES units(id) ON DELETE SET NULL,
                          price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
                          supplier_id INTEGER REFERENCES suppliers(id) ON DELETE SET NULL,
                          manufacturer_id INTEGER REFERENCES manufacturers(id) ON DELETE SET NULL,
                          category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
                          discount DECIMAL(5, 2) DEFAULT 0 CHECK (discount >= 0 AND discount <= 100),
                          stock_quantity INTEGER DEFAULT 0 CHECK (stock_quantity >= 0),
                          description TEXT,
                          photo_path VARCHAR(255)
);

CREATE INDEX idx_products_article ON products(article);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_supplier ON products(supplier_id);
CREATE INDEX idx_products_manufacturer ON products(manufacturer_id);
CREATE INDEX idx_products_price ON products(price);

COMMENT ON TABLE products IS 'Товары (обувь)';
COMMENT ON COLUMN products.article IS 'Артикул товара';
COMMENT ON COLUMN products.name IS 'Наименование товара';
COMMENT ON COLUMN products.unit_id IS 'Единица измерения';
COMMENT ON COLUMN products.price IS 'Цена';
COMMENT ON COLUMN products.supplier_id IS 'Поставщик';
COMMENT ON COLUMN products.manufacturer_id IS 'Производитель';
COMMENT ON COLUMN products.category_id IS 'Категория';
COMMENT ON COLUMN products.discount IS 'Скидка в процентах';
COMMENT ON COLUMN products.stock_quantity IS 'Количество на складе';
COMMENT ON COLUMN products.description IS 'Описание товара';
COMMENT ON COLUMN products.photo_path IS 'Путь к фото товара';

-- =============================================
-- 8. Пункты выдачи
-- =============================================
CREATE TABLE pickup_points (
                               id SERIAL PRIMARY KEY,
                               address TEXT NOT NULL UNIQUE
);

COMMENT ON TABLE pickup_points IS 'Пункты выдачи заказов';

-- =============================================
-- 9. Статусы заказов
-- =============================================
CREATE TABLE order_statuses (
                                id SERIAL PRIMARY KEY,
                                name VARCHAR(50) NOT NULL UNIQUE
);

COMMENT ON TABLE order_statuses IS 'Статусы заказов (Новый, Завершен и т.д.)';

-- =============================================
-- 10. Заказы
-- =============================================
CREATE TABLE orders (
                        id SERIAL PRIMARY KEY,
                        order_number VARCHAR(50) NOT NULL UNIQUE,
                        order_date DATE NOT NULL DEFAULT CURRENT_DATE,
                        delivery_date DATE,
                        pickup_point_id INTEGER REFERENCES pickup_points(id) ON DELETE SET NULL,
                        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
                        pickup_code VARCHAR(20),
                        status_id INTEGER REFERENCES order_statuses(id) ON DELETE SET NULL
);

CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status_id);
CREATE INDEX idx_orders_date ON orders(order_date);
CREATE INDEX idx_orders_number ON orders(order_number);

COMMENT ON TABLE orders IS 'Заказы';
COMMENT ON COLUMN orders.order_number IS 'Номер заказа';
COMMENT ON COLUMN orders.order_date IS 'Дата заказа';
COMMENT ON COLUMN orders.delivery_date IS 'Дата доставки';
COMMENT ON COLUMN orders.pickup_point_id IS 'Пункт выдачи';
COMMENT ON COLUMN orders.user_id IS 'Клиент, оформивший заказ';
COMMENT ON COLUMN orders.pickup_code IS 'Код получения заказа';
COMMENT ON COLUMN orders.status_id IS 'Статус заказа';

-- =============================================
-- 11. Состав заказа (товары в заказе)
-- =============================================
CREATE TABLE order_items (
                             id SERIAL PRIMARY KEY,
                             order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
                             product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
                             quantity INTEGER NOT NULL CHECK (quantity > 0)
);

CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);

COMMENT ON TABLE order_items IS 'Состав заказа';
COMMENT ON COLUMN order_items.order_id IS 'Заказ';
COMMENT ON COLUMN orders.product_id IS 'Товар';
COMMENT ON COLUMN order_items.quantity IS 'Количество';

-- =============================================
-- Создаем последовательности (если нужны)
-- =============================================

-- Для автоматической генерации артикулов (опционально)
CREATE SEQUENCE IF NOT EXISTS product_article_seq START 1000;

-- =============================================
-- Добавляем базовые справочные данные
-- =============================================

-- Роли
INSERT INTO roles (name) VALUES
                             ('Администратор'),
                             ('Менеджер'),
                             ('Клиент');

-- Единицы измерения
INSERT INTO units (name) VALUES ('шт.');

-- Статусы заказов
INSERT INTO order_statuses (name) VALUES
                                      ('Новый'),
                                      ('Завершен'),
                                      ('Отменен'),
                                      ('В обработке');

-- =============================================
-- Функция для проверки возможности удаления товара
-- =============================================

CREATE OR REPLACE FUNCTION can_delete_product(product_id INTEGER)
RETURNS BOOLEAN AS $$
BEGIN
    -- Проверяем, есть ли товар в заказах
    IF EXISTS (SELECT 1 FROM order_items WHERE product_id = $1) THEN
        RETURN FALSE;
ELSE
        RETURN TRUE;
END IF;
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- Триггер для защиты от удаления товаров, которые есть в заказах
-- =============================================

CREATE OR REPLACE FUNCTION prevent_product_deletion()
RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM order_items WHERE product_id = OLD.id) THEN
        RAISE EXCEPTION 'Нельзя удалить товар, который присутствует в заказах';
END IF;
RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_product_deletion
    BEFORE DELETE ON products
    FOR EACH ROW
    EXECUTE FUNCTION prevent_product_deletion();

-- =============================================
-- Представление для удобного вывода товаров
-- =============================================

CREATE VIEW v_products AS
SELECT
    p.id,
    p.article,
    p.name AS product_name,
    c.name AS category_name,
    p.description,
    m.name AS manufacturer_name,
    s.name AS supplier_name,
    p.price,
    u.name AS unit_name,
    p.stock_quantity,
    p.discount,
    p.photo_path,
    -- Вычисляемая цена со скидкой
    ROUND(p.price * (1 - p.discount / 100), 2) AS price_with_discount,
    -- Флаг наличия на складе
    CASE WHEN p.stock_quantity > 0 THEN true ELSE false END AS in_stock,
    -- Цвет подсветки для UI
    CASE
        WHEN p.stock_quantity = 0 THEN '#ADD8E6'  -- Голубой
        WHEN p.discount > 15 THEN '#2E8B57'       -- Зеленый
        ELSE NULL
        END AS highlight_color
FROM products p
         LEFT JOIN categories c ON p.category_id = c.id
         LEFT JOIN manufacturers m ON p.manufacturer_id = m.id
         LEFT JOIN suppliers s ON p.supplier_id = s.id
         LEFT JOIN units u ON p.unit_id = u.id;

-- =============================================
-- Представление для заказов
-- =============================================

CREATE VIEW v_orders AS
SELECT
    o.id,
    o.order_number,
    o.order_date,
    o.delivery_date,
    pp.address AS pickup_address,
    u.full_name AS customer_name,
    o.pickup_code,
    os.name AS status_name,
    -- Список товаров в заказе
    STRING_AGG(p.name || ' (' || oi.quantity || ' шт.)', ', ') AS products_list,
    -- Общая сумма заказа
    SUM(p.price * (1 - p.discount/100) * oi.quantity) AS total_amount
FROM orders o
         LEFT JOIN pickup_points pp ON o.pickup_point_id = pp.id
         LEFT JOIN users u ON o.user_id = u.id
         LEFT JOIN order_statuses os ON o.status_id = os.id
         LEFT JOIN order_items oi ON o.id = oi.order_id
         LEFT JOIN products p ON oi.product_id = p.id
GROUP BY o.id, o.order_number, o.order_date, o.delivery_date,
         pp.address, u.full_name, o.pickup_code, os.name;