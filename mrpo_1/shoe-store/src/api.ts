// =============================================
// API-клиент: замена window.electronAPI
// Все вызовы идут на Express-бэкенд через fetch
// =============================================

import type {
  User,
  Product,
  ProductFormData,
  Order,
  OrderFormData,
  Category,
  Manufacturer,
  Supplier,
  Unit,
  OrderStatus,
  PickupPoint,
} from './shared/types'

interface Refs {
  categories: Category[]
  manufacturers: Manufacturer[]
  suppliers: Supplier[]
  units: Unit[]
  orderStatuses: OrderStatus[]
  pickupPoints: PickupPoint[]
}

type ApiResult<T = void> = { success: boolean; error?: string } & T

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return res.json()
}

async function put<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return res.json()
}

async function del<T>(url: string): Promise<T> {
  const res = await fetch(url, { method: 'DELETE' })
  return res.json()
}

async function get<T>(url: string): Promise<T> {
  const res = await fetch(url)
  return res.json()
}

// =============================================
// Авторизация
// =============================================

export async function login(
  loginStr: string,
  password: string
): Promise<ApiResult<{ user?: User }>> {
  return post('/api/auth/login', { login: loginStr, password })
}

// =============================================
// Товары
// =============================================

export async function getProducts(params?: {
  search?: string
  supplierId?: number | null
  sortBy?: string
  sortDir?: 'asc' | 'desc'
}): Promise<ApiResult<{ data?: Product[] }>> {
  const query = new URLSearchParams()
  if (params?.search) query.set('search', params.search)
  if (params?.supplierId != null) query.set('supplierId', String(params.supplierId))
  if (params?.sortBy) query.set('sortBy', params.sortBy)
  if (params?.sortDir) query.set('sortDir', params.sortDir)
  const qs = query.toString()
  return get(`/api/products${qs ? `?${qs}` : ''}`)
}

export async function createProduct(
  data: ProductFormData
): Promise<ApiResult> {
  return post('/api/products', data)
}

export async function updateProduct(
  id: number,
  data: ProductFormData
): Promise<ApiResult> {
  return put(`/api/products/${id}`, data)
}

export async function deleteProduct(id: number): Promise<ApiResult> {
  return del(`/api/products/${id}`)
}

export async function uploadPhoto(
  file: File,
  oldPath: string | null
): Promise<ApiResult<{ path?: string }>> {
  const formData = new FormData()
  formData.append('photo', file)
  if (oldPath) formData.append('oldPath', oldPath)
  const res = await fetch('/api/products/upload-photo', {
    method: 'POST',
    body: formData,
  })
  return res.json()
}

// =============================================
// Справочники
// =============================================

export async function getRefs(): Promise<ApiResult<{ data?: Refs }>> {
  return get('/api/refs')
}

// =============================================
// Заказы
// =============================================

export async function getOrders(): Promise<ApiResult<{ data?: Order[] }>> {
  return get('/api/orders')
}

export async function createOrder(data: OrderFormData): Promise<ApiResult> {
  return post('/api/orders', data)
}

export async function updateOrder(
  id: number,
  data: OrderFormData
): Promise<ApiResult> {
  return put(`/api/orders/${id}`, data)
}

export async function deleteOrder(id: number): Promise<ApiResult> {
  return del(`/api/orders/${id}`)
}
