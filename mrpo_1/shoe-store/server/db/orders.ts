import pool from './client.js'

// =============================================
// Запросы для работы с заказами
// =============================================

export interface Order {
  id: number
  order_number: string
  order_date: string
  delivery_date: string | null
  pickup_address: string | null
  customer_name: string | null
  pickup_code: string | null
  status_name: string | null
  products_list: string | null
  total_amount: number | null
}

export interface OrderFormData {
  order_number: string
  order_date: string
  delivery_date: string | null
  pickup_point_id: number | null
  user_id: number | null
  pickup_code: string | null
  status_id: number | null
  items: { product_id: number; quantity: number }[]
}

export interface OrderStatus {
  id: number
  name: string
}

export interface PickupPoint {
  id: number
  address: string
}

/**
 * Получить все заказы
 */
export async function getAllOrders(): Promise<Order[]> {
  const result = await pool.query<Order>(
    `SELECT
      o.id,
      o.order_number,
      o.order_date::text,
      o.delivery_date::text,
      pp.address AS pickup_address,
      u.full_name AS customer_name,
      o.pickup_code,
      os.name AS status_name,
      STRING_AGG(p.name || ' (' || oi.quantity || ' шт.)', ', ') AS products_list,
      SUM(p.price * (1 - p.discount / 100) * oi.quantity) AS total_amount
    FROM orders o
    LEFT JOIN pickup_points pp ON o.pickup_point_id = pp.id
    LEFT JOIN users u ON o.user_id = u.id
    LEFT JOIN order_statuses os ON o.status_id = os.id
    LEFT JOIN order_items oi ON o.id = oi.order_id
    LEFT JOIN products p ON oi.product_id = p.id
    GROUP BY o.id, o.order_number, o.order_date, o.delivery_date,
             pp.address, u.full_name, o.pickup_code, os.name
    ORDER BY o.order_date DESC`
  )
  return result.rows
}

/**
 * Создать новый заказ
 */
export async function createOrder(data: OrderFormData): Promise<number> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const orderResult = await client.query<{ id: number }>(
      `INSERT INTO orders (order_number, order_date, delivery_date, pickup_point_id, user_id, pickup_code, status_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [
        data.order_number,
        data.order_date,
        data.delivery_date,
        data.pickup_point_id,
        data.user_id,
        data.pickup_code,
        data.status_id,
      ]
    )

    const orderId = orderResult.rows[0].id

    // Добавляем позиции заказа
    for (const item of data.items) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity) VALUES ($1, $2, $3)',
        [orderId, item.product_id, item.quantity]
      )
    }

    await client.query('COMMIT')
    return orderId
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

/**
 * Обновить заказ
 */
export async function updateOrder(id: number, data: OrderFormData): Promise<void> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    await client.query(
      `UPDATE orders SET
        order_number = $1,
        order_date = $2,
        delivery_date = $3,
        pickup_point_id = $4,
        user_id = $5,
        pickup_code = $6,
        status_id = $7
       WHERE id = $8`,
      [
        data.order_number,
        data.order_date,
        data.delivery_date,
        data.pickup_point_id,
        data.user_id,
        data.pickup_code,
        data.status_id,
        id,
      ]
    )

    // Пересоздаём позиции заказа
    await client.query('DELETE FROM order_items WHERE order_id = $1', [id])
    for (const item of data.items) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity) VALUES ($1, $2, $3)',
        [id, item.product_id, item.quantity]
      )
    }

    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

/**
 * Удалить заказ
 */
export async function deleteOrder(id: number): Promise<void> {
  await pool.query('DELETE FROM orders WHERE id = $1', [id])
}

/**
 * Получить статусы заказов
 */
export async function getOrderStatuses(): Promise<OrderStatus[]> {
  const result = await pool.query<OrderStatus>('SELECT id, name FROM order_statuses ORDER BY id')
  return result.rows
}

/**
 * Получить пункты выдачи
 */
export async function getPickupPoints(): Promise<PickupPoint[]> {
  const result = await pool.query<PickupPoint>('SELECT id, address FROM pickup_points ORDER BY address')
  return result.rows
}
