-- Очистка таблиц перед импортом (в правильном порядке из-за внешних ключей)
TRUNCATE TABLE order_items CASCADE;
TRUNCATE TABLE orders CASCADE;
TRUNCATE TABLE products CASCADE;
TRUNCATE TABLE users CASCADE;
TRUNCATE TABLE roles CASCADE;
TRUNCATE TABLE categories CASCADE;
TRUNCATE TABLE manufacturers CASCADE;
TRUNCATE TABLE suppliers CASCADE;
TRUNCATE TABLE units CASCADE;
TRUNCATE TABLE pickup_points CASCADE;
TRUNCATE TABLE order_statuses CASCADE;

-- Сброс последовательностей
ALTER SEQUENCE roles_id_seq RESTART WITH 1;
ALTER SEQUENCE users_id_seq RESTART WITH 1;
ALTER SEQUENCE categories_id_seq RESTART WITH 1;
ALTER SEQUENCE manufacturers_id_seq RESTART WITH 1;
ALTER SEQUENCE suppliers_id_seq RESTART WITH 1;
ALTER SEQUENCE units_id_seq RESTART WITH 1;
ALTER SEQUENCE products_id_seq RESTART WITH 1;
ALTER SEQUENCE pickup_points_id_seq RESTART WITH 1;
ALTER SEQUENCE order_statuses_id_seq RESTART WITH 1;
ALTER SEQUENCE orders_id_seq RESTART WITH 1;
ALTER SEQUENCE order_items_id_seq RESTART WITH 1;

-- =============================================
-- 1. Роли (из user_import.xlsx)
-- =============================================
INSERT INTO roles (name) VALUES
                             ('Администратор'),
                             ('Менеджер'),
                             ('Клиент')
    ON CONFLICT (name) DO NOTHING;

-- =============================================
-- 2. Статусы заказов (из Заказ_import.xlsx)
-- =============================================
INSERT INTO order_statuses (name) VALUES
                                      ('Новый'),
                                      ('Завершен'),
                                      ('Отменен'),
                                      ('В обработке')
    ON CONFLICT (name) DO NOTHING;

-- =============================================
-- 3. Единицы измерения (из Tovar.xlsx)
-- =============================================
INSERT INTO units (name) VALUES
    ('шт.')
    ON CONFLICT (name) DO NOTHING;

-- =============================================
-- 4. Категории товаров (из Tovar.xlsx)
-- =============================================
INSERT INTO categories (name) VALUES
                                  ('Женская обувь'),
                                  ('Мужская обувь')
    ON CONFLICT (name) DO NOTHING;

-- =============================================
-- 5. Производители (из Tovar.xlsx)
-- =============================================
INSERT INTO manufacturers (name) VALUES
                                     ('Kari'),
                                     ('Marco Tozzi'),
                                     ('Рос'),
                                     ('Rieker'),
                                     ('Alessio Nesca'),
                                     ('CROSBY')
    ON CONFLICT (name) DO NOTHING;

-- =============================================
-- 6. Поставщики (из Tovar.xlsx)
-- =============================================
INSERT INTO suppliers (name) VALUES
                                 ('Kari'),
                                 ('Обувь для вас')
    ON CONFLICT (name) DO NOTHING;

-- =============================================
-- 7. Пункты выдачи (из Пункты выдачи_import.xlsx)
-- =============================================
INSERT INTO pickup_points (address) VALUES
                                        ('420151, г. Лесной, ул. Вишневая, 32'),
                                        ('125061, г. Лесной, ул. Подгорная, 8'),
                                        ('630370, г. Лесной, ул. Шоссейная, 24'),
                                        ('400562, г. Лесной, ул. Зеленая, 32'),
                                        ('614510, г. Лесной, ул. Маяковского, 47'),
                                        ('410542, г. Лесной, ул. Светлая, 46'),
                                        ('620839, г. Лесной, ул. Цветочная, 8'),
                                        ('443890, г. Лесной, ул. Коммунистическая, 1'),
                                        ('603379, г. Лесной, ул. Спортивная, 46'),
                                        ('603721, г. Лесной, ул. Гоголя, 41'),
                                        ('410172, г. Лесной, ул. Северная, 13'),
                                        ('614611, г. Лесной, ул. Молодежная, 50'),
                                        ('454311, г.Лесной, ул. Новая, 19'),
                                        ('660007, г.Лесной, ул. Октябрьская, 19'),
                                        ('603036, г. Лесной, ул. Садовая, 4'),
                                        ('394060, г.Лесной, ул. Фрунзе, 43'),
                                        ('410661, г. Лесной, ул. Школьная, 50'),
                                        ('625590, г. Лесной, ул. Коммунистическая, 20'),
                                        ('625683, г. Лесной, ул. 8 Марта'),
                                        ('450983, г.Лесной, ул. Комсомольская, 26'),
                                        ('394782, г. Лесной, ул. Чехова, 3'),
                                        ('603002, г. Лесной, ул. Дзержинского, 28'),
                                        ('450558, г. Лесной, ул. Набережная, 30'),
                                        ('344288, г. Лесной, ул. Чехова, 1'),
                                        ('614164, г.Лесной, ул. Степная, 30'),
                                        ('394242, г. Лесной, ул. Коммунистическая, 43'),
                                        ('660540, г. Лесной, ул. Солнечная, 25'),
                                        ('125837, г. Лесной, ул. Шоссейная, 40'),
                                        ('125703, г. Лесной, ул. Партизанская, 49'),
                                        ('625283, г. Лесной, ул. Победы, 46'),
                                        ('614753, г. Лесной, ул. Полевая, 35'),
                                        ('426030, г. Лесной, ул. Маяковского, 44'),
                                        ('450375, г. Лесной ул. Клубная, 44'),
                                        ('625560, г. Лесной, ул. Некрасова, 12'),
                                        ('630201, г. Лесной, ул. Комсомольская, 17'),
                                        ('190949, г. Лесной, ул. Мичурина, 26')
    ON CONFLICT (address) DO NOTHING;

-- =============================================
-- 8. Пользователи (из user_import.xlsx)
-- =============================================
WITH role_ids AS (
    SELECT id, name FROM roles
)
INSERT INTO users (full_name, login, password, role_id) VALUES
    -- Администраторы
    ('Никифорова Весения Николаевна', '94d5ous@gmail.com', 'uzWC67', (SELECT id FROM roles WHERE name = 'Администратор')),
    ('Сазонов Руслан Германович', 'uth4iz@mail.com', '2L6KZG', (SELECT id FROM roles WHERE name = 'Администратор')),
    ('Одинцов Серафим Артёмович', 'yzls62@outlook.com', 'JlFRCZ', (SELECT id FROM roles WHERE name = 'Администратор')),

    -- Менеджеры
    ('Степанов Михаил Артёмович', '1diph5e@tutanota.com', '8ntwUp', (SELECT id FROM roles WHERE name = 'Менеджер')),
    ('Ворсин Петр Евгеньевич', 'tjde7c@yahoo.com', 'YOyhfR', (SELECT id FROM roles WHERE name = 'Менеджер')),
    ('Старикова Елена Павловна', 'wpmrc3do@tutanota.com', 'RSbvHv', (SELECT id FROM roles WHERE name = 'Менеджер')),

    -- Клиенты
    ('Михайлюк Анна Вячеславовна', '5d4zbu@tutanota.com', 'rwVDh9', (SELECT id FROM roles WHERE name = 'Клиент')),
    ('Ситдикова Елена Анатольевна', 'ptec8ym@yahoo.com', 'LdNyos', (SELECT id FROM roles WHERE name = 'Клиент')),
    ('Ворсин Петр Евгеньевич', '1qz4kw@mail.com', 'gynQMT', (SELECT id FROM roles WHERE name = 'Клиент')),
    ('Старикова Елена Павловна', '4np6se@mail.com', 'AtnDjr', (SELECT id FROM roles WHERE name = 'Клиент'))
ON CONFLICT (login) DO NOTHING;

-- =============================================
-- 9. Товары (из Tovar.xlsx)
-- =============================================
WITH
    unit_id AS (SELECT id FROM units WHERE name = 'шт.'),
    category_ids AS (SELECT id, name FROM categories),
    manufacturer_ids AS (SELECT id, name FROM manufacturers),
    supplier_ids AS (SELECT id, name FROM suppliers)
INSERT INTO products (
    article, name, unit_id, price, supplier_id, manufacturer_id,
    category_id, discount, stock_quantity, description, photo_path
) VALUES
    -- Артикул: А112Т4
    ('А112Т4', 'Ботинки', (SELECT id FROM unit_id), 4990,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Kari'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     3, 6, 'Женские Ботинки демисезонные kari', '1.jpg'),

    -- Артикул: F635R4
    ('F635R4', 'Ботинки', (SELECT id FROM unit_id), 3244,
     (SELECT id FROM supplier_ids WHERE name = 'Обувь для вас'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Marco Tozzi'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     2, 13, 'Ботинки Marco Tozzi женские демисезонные, размер 39, цвет бежевый', '2.jpg'),

    -- Артикул: H782T5
    ('H782T5', 'Туфли', (SELECT id FROM unit_id), 4499,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Kari'),
     (SELECT id FROM category_ids WHERE name = 'Мужская обувь'),
     4, 5, 'Туфли kari мужские классика MYZ21AW-450A, размер 43, цвет: черный', '3.jpg'),

    -- Артикул: G783F5
    ('G783F5', 'Ботинки', (SELECT id FROM unit_id), 5900,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Рос'),
     (SELECT id FROM category_ids WHERE name = 'Мужская обувь'),
     2, 8, 'Мужские ботинки Рос-Обувь кожаные с натуральным мехом', '4.jpg'),

    -- Артикул: J384T6
    ('J384T6', 'Ботинки', (SELECT id FROM unit_id), 3800,
     (SELECT id FROM supplier_ids WHERE name = 'Обувь для вас'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Rieker'),
     (SELECT id FROM category_ids WHERE name = 'Мужская обувь'),
     2, 16, 'B3430/14 Полуботинки мужские Rieker', '5.jpg'),

    -- Артикул: D572U8
    ('D572U8', 'Кроссовки', (SELECT id FROM unit_id), 4100,
     (SELECT id FROM supplier_ids WHERE name = 'Обувь для вас'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Рос'),
     (SELECT id FROM category_ids WHERE name = 'Мужская обувь'),
     3, 6, '129615-4 Кроссовки мужские', '6.jpg'),

    -- Артикул: F572H7
    ('F572H7', 'Туфли', (SELECT id FROM unit_id), 2700,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Marco Tozzi'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     2, 14, 'Туфли Marco Tozzi женские летние, размер 39, цвет черный', '7.jpg'),

    -- Артикул: D329H3
    ('D329H3', 'Полуботинки', (SELECT id FROM unit_id), 1890,
     (SELECT id FROM supplier_ids WHERE name = 'Обувь для вас'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Alessio Nesca'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     4, 4, 'Полуботинки Alessio Nesca женские 3-30797-47, размер 37, цвет: бордовый', '8.jpg'),

    -- Артикул: B320R5
    ('B320R5', 'Туфли', (SELECT id FROM unit_id), 4300,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Rieker'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     2, 6, 'Туфли Rieker женские демисезонные, размер 41, цвет коричневый', '9.jpg'),

    -- Артикул: G432E4
    ('G432E4', 'Туфли', (SELECT id FROM unit_id), 2800,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Kari'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     3, 15, 'Туфли kari женские TR-YR-413017, размер 37, цвет: черный', '10.jpg'),

    -- Артикул: S213E3
    ('S213E3', 'Полуботинки', (SELECT id FROM unit_id), 2156,
     (SELECT id FROM supplier_ids WHERE name = 'Обувь для вас'),
     (SELECT id FROM manufacturer_ids WHERE name = 'CROSBY'),
     (SELECT id FROM category_ids WHERE name = 'Мужская обувь'),
     3, 6, '407700/01-01 Полуботинки мужские CROSBY', NULL),

    -- Артикул: E482R4
    ('E482R4', 'Полуботинки', (SELECT id FROM unit_id), 1800,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Kari'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     2, 14, 'Полуботинки kari женские MYZ20S-149, размер 41, цвет: черный', NULL),

    -- Артикул: S634B5
    ('S634B5', 'Кеды', (SELECT id FROM unit_id), 5500,
     (SELECT id FROM supplier_ids WHERE name = 'Обувь для вас'),
     (SELECT id FROM manufacturer_ids WHERE name = 'CROSBY'),
     (SELECT id FROM category_ids WHERE name = 'Мужская обувь'),
     3, 0, 'Кеды Caprice мужские демисезонные, размер 42, цвет черный', NULL),

    -- Артикул: K345R4
    ('K345R4', 'Полуботинки', (SELECT id FROM unit_id), 2100,
     (SELECT id FROM supplier_ids WHERE name = 'Обувь для вас'),
     (SELECT id FROM manufacturer_ids WHERE name = 'CROSBY'),
     (SELECT id FROM category_ids WHERE name = 'Мужская обувь'),
     2, 3, '407700/01-02 Полуботинки мужские CROSBY', NULL),

    -- Артикул: O754F4
    ('O754F4', 'Туфли', (SELECT id FROM unit_id), 5400,
     (SELECT id FROM supplier_ids WHERE name = 'Обувь для вас'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Rieker'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     4, 18, 'Туфли женские демисезонные Rieker артикул 55073-68/37', NULL),

    -- Артикул: G531F4
    ('G531F4', 'Ботинки', (SELECT id FROM unit_id), 6600,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Kari'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     12, 9, 'Ботинки женские зимние ROMER арт. 893167-01 Черный', NULL),

    -- Артикул: J542F5
    ('J542F5', 'Тапочки', (SELECT id FROM unit_id), 500,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Kari'),
     (SELECT id FROM category_ids WHERE name = 'Мужская обувь'),
     13, 0, 'Тапочки мужские Арт.70701-55-67син р.41', NULL),

    -- Артикул: B431R5
    ('B431R5', 'Ботинки', (SELECT id FROM unit_id), 2700,
     (SELECT id FROM supplier_ids WHERE name = 'Обувь для вас'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Rieker'),
     (SELECT id FROM category_ids WHERE name = 'Мужская обувь'),
     2, 5, 'Мужские кожаные ботинки/мужские ботинки', NULL),

    -- Артикул: P764G4
    ('P764G4', 'Туфли', (SELECT id FROM unit_id), 6800,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'CROSBY'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     15, 15, 'Туфли женские, ARGO, размер 38', NULL),

    -- Артикул: C436G5
    ('C436G5', 'Ботинки', (SELECT id FROM unit_id), 10200,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Alessio Nesca'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     15, 9, 'Ботинки женские, ARGO, размер 40', NULL),

    -- Артикул: F427R5
    ('F427R5', 'Ботинки', (SELECT id FROM unit_id), 11800,
     (SELECT id FROM supplier_ids WHERE name = 'Обувь для вас'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Rieker'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     15, 11, 'Ботинки на молнии с декоративной пряжкой FRAU', NULL),

    -- Артикул: N457T5
    ('N457T5', 'Полуботинки', (SELECT id FROM unit_id), 4600,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'CROSBY'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     3, 13, 'Полуботинки Ботинки черные зимние, мех', NULL),

    -- Артикул: D364R4
    ('D364R4', 'Туфли', (SELECT id FROM unit_id), 12400,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Kari'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     16, 5, 'Туфли Luiza Belly женские Kate-lazo черные из натуральной замши', NULL),

    -- Артикул: S326R5
    ('S326R5', 'Тапочки', (SELECT id FROM unit_id), 9900,
     (SELECT id FROM supplier_ids WHERE name = 'Обувь для вас'),
     (SELECT id FROM manufacturer_ids WHERE name = 'CROSBY'),
     (SELECT id FROM category_ids WHERE name = 'Мужская обувь'),
     17, 15, 'Мужские кожаные тапочки "Профиль С.Дали"', NULL),

    -- Артикул: L754R4
    ('L754R4', 'Полуботинки', (SELECT id FROM unit_id), 1700,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Kari'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     2, 7, 'Полуботинки kari женские WB2020SS-26, размер 38, цвет: черный', NULL),

    -- Артикул: M542T5
    ('M542T5', 'Кроссовки', (SELECT id FROM unit_id), 2800,
     (SELECT id FROM supplier_ids WHERE name = 'Обувь для вас'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Rieker'),
     (SELECT id FROM category_ids WHERE name = 'Мужская обувь'),
     18, 3, 'Кроссовки мужские TOFA', NULL),

    -- Артикул: D268G5
    ('D268G5', 'Туфли', (SELECT id FROM unit_id), 4399,
     (SELECT id FROM supplier_ids WHERE name = 'Обувь для вас'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Rieker'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     3, 12, 'Туфли Rieker женские демисезонные, размер 36, цвет коричневый', NULL),

    -- Артикул: T324F5
    ('T324F5', 'Сапоги', (SELECT id FROM unit_id), 4699,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'CROSBY'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     2, 5, 'Сапоги замша Цвет: синий', NULL),

    -- Артикул: K358H6
    ('K358H6', 'Тапочки', (SELECT id FROM unit_id), 599,
     (SELECT id FROM supplier_ids WHERE name = 'Kari'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Rieker'),
     (SELECT id FROM category_ids WHERE name = 'Мужская обувь'),
     20, 2, 'Тапочки мужские син р.41', NULL),

    -- Артикул: H535R5
    ('H535R5', 'Ботинки', (SELECT id FROM unit_id), 2300,
     (SELECT id FROM supplier_ids WHERE name = 'Обувь для вас'),
     (SELECT id FROM manufacturer_ids WHERE name = 'Rieker'),
     (SELECT id FROM category_ids WHERE name = 'Женская обувь'),
     2, 7, 'Женские Ботинки демисезонные', NULL)
ON CONFLICT (article) DO NOTHING;

-- =============================================
-- 10. Заказы (из Заказ_import.xlsx)
-- =============================================
WITH
    user_ids AS (SELECT id, full_name FROM users),
    pickup_ids AS (SELECT id, address FROM pickup_points),
    status_ids AS (SELECT id, name FROM order_statuses)
INSERT INTO orders (
    order_number, order_date, delivery_date, pickup_point_id,
    user_id, pickup_code, status_id
) VALUES
    -- Заказ 1
    ('1', '2025-02-27', '2025-04-20',
     (SELECT id FROM pickup_ids WHERE address LIKE '%1' LIMIT 1),
     (SELECT id FROM user_ids WHERE full_name = 'Степанов Михаил Артёмович'),
     '901', (SELECT id FROM status_ids WHERE name = 'Завершен')),

    -- Заказ 2
    ('2', '2022-09-28', '2025-04-21',
     (SELECT id FROM pickup_ids WHERE address LIKE '%11' LIMIT 1),
     (SELECT id FROM user_ids WHERE full_name = 'Никифорова Весения Николаевна'),
     '902', (SELECT id FROM status_ids WHERE name = 'Завершен')),

    -- Заказ 3
    ('3', '2025-03-21', '2025-04-22',
     (SELECT id FROM pickup_ids WHERE address LIKE '%2' LIMIT 1),
     (SELECT id FROM user_ids WHERE full_name = 'Сазонов Руслан Германович'),
     '903', (SELECT id FROM status_ids WHERE name = 'Завершен')),

    -- Заказ 4
    ('4', '2025-02-20', '2025-04-23',
     (SELECT id FROM pickup_ids WHERE address LIKE '%11' LIMIT 1),
     (SELECT id FROM user_ids WHERE full_name = 'Одинцов Серафим Артёмович'),
     '904', (SELECT id FROM status_ids WHERE name = 'Завершен')),

    -- Заказ 5
    ('5', '2025-03-17', '2025-04-24',
     (SELECT id FROM pickup_ids WHERE address LIKE '%2' LIMIT 1),
     (SELECT id FROM user_ids WHERE full_name = 'Степанов Михаил Артёмович'),
     '905', (SELECT id FROM status_ids WHERE name = 'Завершен')),

    -- Заказ 6
    ('6', '2025-03-01', '2025-04-25',
     (SELECT id FROM pickup_ids WHERE address LIKE '%15' LIMIT 1),
     (SELECT id FROM user_ids WHERE full_name = 'Никифорова Весения Николаевна'),
     '906', (SELECT id FROM status_ids WHERE name = 'Завершен')),

    -- Заказ 7
    ('7', '2025-02-28', '2025-04-26', -- исправлено 30.02.2025 -> 28.02.2025
     (SELECT id FROM pickup_ids WHERE address LIKE '%3' LIMIT 1),
     (SELECT id FROM user_ids WHERE full_name = 'Сазонов Руслан Германович'),
     '907', (SELECT id FROM status_ids WHERE name = 'Завершен')),

    -- Заказ 8
    ('8', '2025-03-31', '2025-04-27',
     (SELECT id FROM pickup_ids WHERE address LIKE '%19' LIMIT 1),
     (SELECT id FROM user_ids WHERE full_name = 'Одинцов Серафим Артёмович'),
     '908', (SELECT id FROM status_ids WHERE name = 'Новый')),

    -- Заказ 9
    ('9', '2025-04-02', '2025-04-28',
     (SELECT id FROM pickup_ids WHERE address LIKE '%5' LIMIT 1),
     (SELECT id FROM user_ids WHERE full_name = 'Степанов Михаил Артёмович'),
     '909', (SELECT id FROM status_ids WHERE name = 'Новый')),

    -- Заказ 10
    ('10', '2025-04-03', '2025-04-29',
     (SELECT id FROM pickup_ids WHERE address LIKE '%19' LIMIT 1),
     (SELECT id FROM user_ids WHERE full_name = 'Степанов Михаил Артёмович'),
     '910', (SELECT id FROM status_ids WHERE name = 'Новый'))
ON CONFLICT (order_number) DO NOTHING;

-- =============================================
-- 11. Состав заказов (из Заказ_import.xlsx)
-- =============================================
WITH
    order_ids AS (SELECT id, order_number FROM orders),
    product_ids AS (SELECT id, article FROM products)
INSERT INTO order_items (order_id, product_id, quantity) VALUES
    -- Заказ 1: А112Т4, 2, F635R4, 2
    ((SELECT id FROM order_ids WHERE order_number = '1'),
     (SELECT id FROM product_ids WHERE article = 'А112Т4'), 2),
    ((SELECT id FROM order_ids WHERE order_number = '1'),
     (SELECT id FROM product_ids WHERE article = 'F635R4'), 2),

    -- Заказ 2: H782T5, 1, G783F5, 1
    ((SELECT id FROM order_ids WHERE order_number = '2'),
     (SELECT id FROM product_ids WHERE article = 'H782T5'), 1),
    ((SELECT id FROM order_ids WHERE order_number = '2'),
     (SELECT id FROM product_ids WHERE article = 'G783F5'), 1),

    -- Заказ 3: J384T6, 10, D572U8, 10
    ((SELECT id FROM order_ids WHERE order_number = '3'),
     (SELECT id FROM product_ids WHERE article = 'J384T6'), 10),
    ((SELECT id FROM order_ids WHERE order_number = '3'),
     (SELECT id FROM product_ids WHERE article = 'D572U8'), 10),

    -- Заказ 4: F572H7, 5, D329H3, 4
    ((SELECT id FROM order_ids WHERE order_number = '4'),
     (SELECT id FROM product_ids WHERE article = 'F572H7'), 5),
    ((SELECT id FROM order_ids WHERE order_number = '4'),
     (SELECT id FROM product_ids WHERE article = 'D329H3'), 4),

    -- Заказ 5: А112Т4, 2, F635R4, 2
    ((SELECT id FROM order_ids WHERE order_number = '5'),
     (SELECT id FROM product_ids WHERE article = 'А112Т4'), 2),
    ((SELECT id FROM order_ids WHERE order_number = '5'),
     (SELECT id FROM product_ids WHERE article = 'F635R4'), 2),

    -- Заказ 6: H782T5, 1, G783F5, 1
    ((SELECT id FROM order_ids WHERE order_number = '6'),
     (SELECT id FROM product_ids WHERE article = 'H782T5'), 1),
    ((SELECT id FROM order_ids WHERE order_number = '6'),
     (SELECT id FROM product_ids WHERE article = 'G783F5'), 1),

    -- Заказ 7: J384T6, 10, D572U8, 10
    ((SELECT id FROM order_ids WHERE order_number = '7'),
     (SELECT id FROM product_ids WHERE article = 'J384T6'), 10),
    ((SELECT id FROM order_ids WHERE order_number = '7'),
     (SELECT id FROM product_ids WHERE article = 'D572U8'), 10),

    -- Заказ 8: F572H7, 5, D329H3, 4
    ((SELECT id FROM order_ids WHERE order_number = '8'),
     (SELECT id FROM product_ids WHERE article = 'F572H7'), 5),
    ((SELECT id FROM order_ids WHERE order_number = '8'),
     (SELECT id FROM product_ids WHERE article = 'D329H3'), 4),

    -- Заказ 9: B320R5, 5, G432E4, 1
    ((SELECT id FROM order_ids WHERE order_number = '9'),
     (SELECT id FROM product_ids WHERE article = 'B320R5'), 5),
    ((SELECT id FROM order_ids WHERE order_number = '9'),
     (SELECT id FROM product_ids WHERE article = 'G432E4'), 1),

    -- Заказ 10: S213E3, 5, E482R4, 5
    ((SELECT id FROM order_ids WHERE order_number = '10'),
     (SELECT id FROM product_ids WHERE article = 'S213E3'), 5),
    ((SELECT id FROM order_ids WHERE order_number = '10'),
     (SELECT id FROM product_ids WHERE article = 'E482R4'), 5);
