import { useState, useEffect } from 'react'
import { OrderFormData, OrderStatus, PickupPoint } from '../shared/types'
import * as api from '../api'

interface OrderFormModalProps {
  orderId: number | null
  onClose: () => void
  onSave: () => void
}

const today = new Date().toISOString().split('T')[0]

const emptyForm: OrderFormData = {
  order_number: '',
  order_date: today,
  delivery_date: null,
  pickup_point_id: null,
  user_id: null,
  pickup_code: null,
  status_id: null,
  items: [],
}

export default function OrderFormModal({ orderId, onClose, onSave }: OrderFormModalProps) {
  const isEdit = orderId !== null

  const [form, setForm] = useState<OrderFormData>(emptyForm)
  const [statuses, setStatuses] = useState<OrderStatus[]>([])
  const [pickupPoints, setPickupPoints] = useState<PickupPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)

      const refsRes = await api.getRefs()
      if (refsRes.success && refsRes.data) {
        setStatuses(refsRes.data.orderStatuses)
        setPickupPoints(refsRes.data.pickupPoints)
      }

      // При редактировании загружаем данные заказа
      if (isEdit && orderId) {
        const ordersRes = await api.getOrders()
        if (ordersRes.success && ordersRes.data) {
          const order = ordersRes.data.find((o) => o.id === orderId)
          if (order) {
            setForm({
              order_number: order.order_number,
              order_date: order.order_date,
              delivery_date: order.delivery_date,
              pickup_point_id: null,
              user_id: null,
              pickup_code: order.pickup_code,
              status_id: null,
              items: [],
            })
          }
        }
      }

      setLoading(false)
    }

    loadData()
  }, [isEdit, orderId])

  const handleChange = (field: keyof OrderFormData, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    setError('')

    if (!form.order_number.trim()) return setError('Введите номер заказа')
    if (!form.order_date) return setError('Укажите дату заказа')

    setSaving(true)

    let res
    if (isEdit && orderId) {
      res = await api.updateOrder(orderId, form)
    } else {
      res = await api.createOrder(form)
    }

    setSaving(false)

    if (res.success) {
      onSave()
    } else {
      setError(res.error ?? 'Произошла ошибка при сохранении')
    }
  }

  if (loading) {
    return (
      <div className="modal-overlay">
        <div className="modal"><p>Загрузка...</p></div>
      </div>
    )
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal__title">
          {isEdit ? `Редактирование заказа` : 'Новый заказ'}
        </h2>

        {/* Номер заказа */}
        <div className="form-group">
          <label>Номер заказа *</label>
          <input
            className="input"
            value={form.order_number}
            onChange={(e) => handleChange('order_number', e.target.value)}
            placeholder="Например: ORD-0001"
          />
        </div>

        {/* Статус */}
        <div className="form-group">
          <label>Статус заказа</label>
          <select
            className="select"
            value={form.status_id ?? ''}
            onChange={(e) => handleChange('status_id', e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">— Не выбрано —</option>
            {statuses.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        {/* Пункт выдачи */}
        <div className="form-group">
          <label>Адрес пункта выдачи</label>
          <select
            className="select"
            value={form.pickup_point_id ?? ''}
            onChange={(e) => handleChange('pickup_point_id', e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">— Не выбрано —</option>
            {pickupPoints.map((pp) => (
              <option key={pp.id} value={pp.id}>{pp.address}</option>
            ))}
          </select>
        </div>

        {/* Код получения */}
        <div className="form-group">
          <label>Код получения</label>
          <input
            className="input"
            value={form.pickup_code ?? ''}
            onChange={(e) => handleChange('pickup_code', e.target.value || null)}
            placeholder="Код для получения заказа"
          />
        </div>

        {/* Даты */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div className="form-group">
            <label>Дата заказа *</label>
            <input
              className="input"
              type="date"
              value={form.order_date}
              onChange={(e) => handleChange('order_date', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Дата выдачи</label>
            <input
              className="input"
              type="date"
              value={form.delivery_date ?? ''}
              onChange={(e) => handleChange('delivery_date', e.target.value || null)}
            />
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="modal__actions">
          <button className="btn btn-outline" onClick={onClose}>Отмена</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Сохранение...' : 'Сохранить'}
          </button>
        </div>
      </div>
    </div>
  )
}
