import pool from './client.js'

// =============================================
// Запросы для работы с товарами
// =============================================

export interface Product {
  id: number
  article: string
  product_name: string
  category_name: string | null
  description: string | null
  manufacturer_name: string | null
  supplier_name: string | null
  price: number
  unit_name: string | null
  stock_quantity: number
  discount: number
  photo_path: string | null
  price_with_discount: number
  in_stock: boolean
  highlight_color: string | null
}

export interface ProductFormData {
  article: string
  name: string
  category_id: number | null
  description: string
  manufacturer_id: number | null
  supplier_id: number | null
  price: number
  unit_id: number | null
  stock_quantity: number
  discount: number
  photo_path: string | null
}

export interface Category {
  id: number
  name: string
}

export interface Manufacturer {
  id: number
  name: string
}

export interface Supplier {
  id: number
  name: string
}

export interface Unit {
  id: number
  name: string
}

/**
 * Получить все товары с фильтрацией, поиском и сортировкой
 */
export async function getAllProducts(params: {
  search?: string
  supplierId?: number | null
  sortBy?: string
  sortDir?: 'asc' | 'desc'
}): Promise<Product[]> {
  const { search, supplierId, sortBy = 'id', sortDir = 'asc' } = params

  const conditions: string[] = []
  const values: unknown[] = []
  let idx = 1

  // Полнотекстовый поиск по текстовым полям
  if (search && search.trim()) {
    const searchPattern = `%${search.trim().toLowerCase()}%`
    conditions.push(`(
      LOWER(p.article) LIKE $${idx} OR
      LOWER(p.name) LIKE $${idx} OR
      LOWER(p.description) LIKE $${idx} OR
      LOWER(c.name) LIKE $${idx} OR
      LOWER(m.name) LIKE $${idx} OR
      LOWER(s.name) LIKE $${idx}
    )`)
    values.push(searchPattern)
    idx++
  }

  // Фильтр по поставщику
  if (supplierId != null) {
    conditions.push(`p.supplier_id = $${idx}`)
    values.push(supplierId)
    idx++
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

  // Безопасная сортировка (только допустимые поля)
  const allowedSortFields: Record<string, string> = {
    id: 'p.id',
    name: 'p.name',
    price: 'p.price',
    stock_quantity: 'p.stock_quantity',
    discount: 'p.discount',
    category: 'c.name',
  }
  const safeSortField = allowedSortFields[sortBy] ?? 'p.id'
  const safeSortDir = sortDir === 'desc' ? 'DESC' : 'ASC'

  const result = await pool.query<Product>(
    `SELECT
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
      ROUND(p.price * (1 - p.discount / 100), 2) AS price_with_discount,
      CASE WHEN p.stock_quantity > 0 THEN true ELSE false END AS in_stock,
      CASE
        WHEN p.stock_quantity = 0 THEN '#ADD8E6'
        WHEN p.discount > 15 THEN '#2E8B57'
        ELSE NULL
      END AS highlight_color
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN manufacturers m ON p.manufacturer_id = m.id
    LEFT JOIN suppliers s ON p.supplier_id = s.id
    LEFT JOIN units u ON p.unit_id = u.id
    ${whereClause}
    ORDER BY ${safeSortField} ${safeSortDir}`,
    values
  )
  return result.rows
}

/**
 * Создать новый товар
 */
export async function createProduct(data: ProductFormData): Promise<number> {
  const result = await pool.query<{ id: number }>(
    `INSERT INTO products
      (article, name, category_id, description, manufacturer_id, supplier_id, price, unit_id, stock_quantity, discount, photo_path)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING id`,
    [
      data.article,
      data.name,
      data.category_id,
      data.description,
      data.manufacturer_id,
      data.supplier_id,
      data.price,
      data.unit_id,
      data.stock_quantity,
      data.discount,
      data.photo_path,
    ]
  )
  return result.rows[0].id
}

/**
 * Обновить существующий товар
 */
export async function updateProduct(id: number, data: ProductFormData): Promise<void> {
  await pool.query(
    `UPDATE products SET
      article = $1,
      name = $2,
      category_id = $3,
      description = $4,
      manufacturer_id = $5,
      supplier_id = $6,
      price = $7,
      unit_id = $8,
      stock_quantity = $9,
      discount = $10,
      photo_path = $11
     WHERE id = $12`,
    [
      data.article,
      data.name,
      data.category_id,
      data.description,
      data.manufacturer_id,
      data.supplier_id,
      data.price,
      data.unit_id,
      data.stock_quantity,
      data.discount,
      data.photo_path,
      id,
    ]
  )
}

/**
 * Удалить товар (если не в заказах)
 */
export async function deleteProduct(id: number): Promise<void> {
  await pool.query('DELETE FROM products WHERE id = $1', [id])
}

/**
 * Получить старый путь к фото товара
 */
export async function getProductPhotoPath(id: number): Promise<string | null> {
  const result = await pool.query<{ photo_path: string | null }>(
    'SELECT photo_path FROM products WHERE id = $1',
    [id]
  )
  return result.rows[0]?.photo_path ?? null
}

// =============================================
// Справочники
// =============================================

export async function getCategories(): Promise<Category[]> {
  const result = await pool.query<Category>('SELECT id, name FROM categories ORDER BY name')
  return result.rows
}

export async function getManufacturers(): Promise<Manufacturer[]> {
  const result = await pool.query<Manufacturer>('SELECT id, name FROM manufacturers ORDER BY name')
  return result.rows
}

export async function getSuppliers(): Promise<Supplier[]> {
  const result = await pool.query<Supplier>('SELECT id, name FROM suppliers ORDER BY name')
  return result.rows
}

export async function getUnits(): Promise<Unit[]> {
  const result = await pool.query<Unit>('SELECT id, name FROM units ORDER BY name')
  return result.rows
}
