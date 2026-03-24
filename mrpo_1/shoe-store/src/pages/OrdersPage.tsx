import { useState, useEffect, useCallback } from 'react'
import { Order, UserRole } from '../shared/types'
import OrderFormModal from '../components/OrderFormModal'
import * as api from '../api'

interface OrdersPageProps {
  role: UserRole
}

export default function OrdersPage({ role }: OrdersPageProps) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingOrderId, setEditingOrderId] = useState<number | null>(null)

  const canEdit = role === 'Администратор'

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError('')
    const res = await api.getOrders()
    if (res.success && res.data) {
      setOrders(res.data)
    } else {
      setError(res.error ?? 'Не удалось загрузить заказы')
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  const handleAdd = () => {
    setEditingOrderId(null)
    setFormOpen(true)
  }

  const handleEdit = (orderId: number) => {
    if (!canEdit) return
    setEditingOrderId(orderId)
    setFormOpen(true)
  }

  const handleFormClose = () => {
    setFormOpen(false)
    setEditingOrderId(null)
  }

  const handleFormSave = () => {
    handleFormClose()
    loadOrders()
  }

  const handleDelete = async (order: Order) => {
    const confirmed = window.confirm(
      `Вы уверены, что хотите удалить заказ №${order.order_number}?\nЭто действие необратимо.`
    )
    if (!confirmed) return
    const res = await api.deleteOrder(order.id)
    if (res.success) {
      loadOrders()
    } else {
      alert(`Ошибка: ${res.error}`)
    }
  }

  return (
    <div className="page-container">
      <h1 className="page-title">Заказы</h1>

      {canEdit && (
        <div className="toolbar">
          <button className="btn btn-primary" onClick={handleAdd}>
            + Добавить заказ
          </button>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Загрузка...</p>
      ) : orders.length === 0 ? (
        <p>Заказы не найдены</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="orders-table">
            <thead>
              <tr>
                <th>Номер заказа</th>
                <th>Дата заказа</th>
                <th>Дата выдачи</th>
                <th>Клиент</th>
                <th>Пункт выдачи</th>
                <th>Код получения</th>
                <th>Статус</th>
                <th>Товары</th>
                <th>Сумма</th>
                {canEdit && <th>Действия</th>}
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  onClick={canEdit ? () => handleEdit(order.id) : undefined}
                >
                  <td><strong>{order.order_number}</strong></td>
                  <td>{order.order_date}</td>
                  <td>{order.delivery_date ?? '—'}</td>
                  <td>{order.customer_name ?? '—'}</td>
                  <td>{order.pickup_address ?? '—'}</td>
                  <td>{order.pickup_code ?? '—'}</td>
                  <td>{order.status_name ?? '—'}</td>
                  <td style={{ maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {order.products_list ?? '—'}
                  </td>
                  <td>{order.total_amount != null ? `${Number(order.total_amount).toFixed(2)} ₽` : '—'}</td>
                  {canEdit && (
                    <td onClick={(e) => e.stopPropagation()}>
                      <button
                        className="btn btn-danger"
                        style={{ fontSize: '12px', padding: '4px 10px' }}
                        onClick={() => handleDelete(order)}
                      >
                        Удалить
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formOpen && (
        <OrderFormModal
          orderId={editingOrderId}
          onClose={handleFormClose}
          onSave={handleFormSave}
        />
      )}
    </div>
  )
}
