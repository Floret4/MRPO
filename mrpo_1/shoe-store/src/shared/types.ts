// =============================================
// Общие типы для клиента и сервера
// =============================================

export interface User {
  id: number
  full_name: string
  login: string
  role_id: number
  role_name: string
}

export type UserRole = 'Администратор' | 'Менеджер' | 'Клиент' | 'Гость'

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
  id?: number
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
  id?: number
  order_number: string
  order_date: string
  delivery_date: string | null
  pickup_point_id: number | null
  user_id: number | null
  pickup_code: string | null
  status_id: number | null
  items: OrderItem[]
}

export interface OrderItem {
  product_id: number
  quantity: number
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

export interface PickupPoint {
  id: number
  address: string
}

export interface OrderStatus {
  id: number
  name: string
}
