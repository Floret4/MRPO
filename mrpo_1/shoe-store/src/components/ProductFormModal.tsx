import { useState, useEffect, useRef } from 'react'
import { ProductFormData, Category, Manufacturer, Supplier, Unit } from '../shared/types'
import * as api from '../api'

interface ProductFormModalProps {
  productId: number | null  // null = новый товар
  onClose: () => void
  onSave: () => void
}

const emptyForm: ProductFormData = {
  article: '',
  name: '',
  category_id: null,
  description: '',
  manufacturer_id: null,
  supplier_id: null,
  price: 0,
  unit_id: null,
  stock_quantity: 0,
  discount: 0,
  photo_path: null,
}

// Хелпер для построения URL фото
function getPhotoUrl(photoPath: string | null): string | null {
  if (!photoPath) return null
  if (!photoPath.includes('/') && !photoPath.includes('\\')) {
    return `/uploads/${photoPath}`
  }
  const fileName = photoPath.split(/[\\/]/).pop()
  return `/uploads/${fileName}`
}

export default function ProductFormModal({ productId, onClose, onSave }: ProductFormModalProps) {
  const isEdit = productId !== null

  const [form, setForm] = useState<ProductFormData>(emptyForm)
  const [displayId, setDisplayId] = useState<number | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [units, setUnits] = useState<Unit[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [newPhotoFile, setNewPhotoFile] = useState<File | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Загружаем справочники и данные товара
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)

      // Справочники
      const refsRes = await api.getRefs()
      if (refsRes.success && refsRes.data) {
        setCategories(refsRes.data.categories)
        setManufacturers(refsRes.data.manufacturers)
        setSuppliers(refsRes.data.suppliers)
        setUnits(refsRes.data.units)
      }

      // Если редактирование — загружаем товар
      if (isEdit && productId) {
        const prodRes = await api.getProducts({ search: '' })
        if (prodRes.success && prodRes.data) {
          const product = prodRes.data.find((p) => p.id === productId)
          if (product) {
            setDisplayId(product.id)
            setForm({
              article: product.article,
              name: product.product_name,
              category_id: null, // заполним ниже через справочник
              description: product.description ?? '',
              manufacturer_id: null,
              supplier_id: null,
              price: product.price,
              unit_id: null,
              stock_quantity: product.stock_quantity,
              discount: product.discount,
              photo_path: product.photo_path,
            })
            setPhotoPreview(getPhotoUrl(product.photo_path))
          }
        }
      }

      setLoading(false)
    }

    loadData()
  }, [isEdit, productId])

  const handleChange = (field: keyof ProductFormData, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  // Выбор фото через стандартный input[type=file]
  const handlePickPhoto = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setNewPhotoFile(file)
    // Превью через URL.createObjectURL
    setPhotoPreview(URL.createObjectURL(file))
  }

  // Сохранение
  const handleSave = async () => {
    setError('')

    // Валидация
    if (!form.article.trim()) return setError('Введите артикул товара')
    if (!form.name.trim()) return setError('Введите наименование товара')
    if (form.price < 0) return setError('Цена не может быть отрицательной')
    if (form.stock_quantity < 0) return setError('Количество на складе не может быть отрицательным')
    if (form.discount < 0 || form.discount > 100) return setError('Скидка должна быть от 0 до 100%')

    setSaving(true)

    // Загружаем новое фото если выбрано
    let finalPhotoPath = form.photo_path
    if (newPhotoFile) {
      const photoRes = await api.uploadPhoto(newPhotoFile, form.photo_path)
      if (photoRes.success && photoRes.path) {
        finalPhotoPath = photoRes.path
      } else {
        setError(photoRes.error ?? 'Не удалось сохранить изображение')
        setSaving(false)
        return
      }
    }

    const dataToSave: ProductFormData = { ...form, photo_path: finalPhotoPath }

    let res
    if (isEdit && productId) {
      res = await api.updateProduct(productId, dataToSave)
    } else {
      res = await api.createProduct(dataToSave)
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
        <div className="modal">
          <p>Загрузка...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal__title">
          {isEdit ? `Редактирование товара (ID: ${displayId})` : 'Добавление товара'}
        </h2>

        {/* Фото */}
        <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <img
            src={photoPreview ?? './picture.png'}
            alt="Фото товара"
            style={{ width: '100px', height: '67px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #ccc' }}
            onError={(e) => { (e.target as HTMLImageElement).src = './picture.png' }}
          />
          <button className="btn btn-secondary" onClick={handlePickPhoto}>
            {form.photo_path || newPhotoFile ? 'Заменить фото' : 'Добавить фото'}
          </button>
          {/* Скрытый input для выбора файла */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            style={{ display: 'none' }}
            onChange={handleFileSelected}
          />
        </div>

        {/* Артикул */}
        <div className="form-group">
          <label>Артикул *</label>
          <input
            className="input"
            value={form.article}
            onChange={(e) => handleChange('article', e.target.value)}
            placeholder="Введите артикул"
          />
        </div>

        {/* Наименование */}
        <div className="form-group">
          <label>Наименование *</label>
          <input
            className="input"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Введите наименование"
          />
        </div>

        {/* Категория */}
        <div className="form-group">
          <label>Категория</label>
          <select
            className="select"
            value={form.category_id ?? ''}
            onChange={(e) => handleChange('category_id', e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">— Не выбрано —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Описание */}
        <div className="form-group">
          <label>Описание</label>
          <textarea
            className="textarea"
            rows={3}
            value={form.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Описание товара"
          />
        </div>

        {/* Производитель */}
        <div className="form-group">
          <label>Производитель</label>
          <select
            className="select"
            value={form.manufacturer_id ?? ''}
            onChange={(e) => handleChange('manufacturer_id', e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">— Не выбрано —</option>
            {manufacturers.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>

        {/* Поставщик */}
        <div className="form-group">
          <label>Поставщик</label>
          <select
            className="select"
            value={form.supplier_id ?? ''}
            onChange={(e) => handleChange('supplier_id', e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">— Не выбрано —</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        {/* Цена и единица измерения */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div className="form-group">
            <label>Цена (₽) *</label>
            <input
              className="input"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => handleChange('price', parseFloat(e.target.value) || 0)}
            />
          </div>
          <div className="form-group">
            <label>Единица измерения</label>
            <select
              className="select"
              value={form.unit_id ?? ''}
              onChange={(e) => handleChange('unit_id', e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">— Не выбрано —</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Количество и скидка */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div className="form-group">
            <label>Кол-во на складе</label>
            <input
              className="input"
              type="number"
              min="0"
              value={form.stock_quantity}
              onChange={(e) => handleChange('stock_quantity', parseInt(e.target.value) || 0)}
            />
          </div>
          <div className="form-group">
            <label>Скидка (%)</label>
            <input
              className="input"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={form.discount}
              onChange={(e) => handleChange('discount', parseFloat(e.target.value) || 0)}
            />
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="modal__actions">
          <button className="btn btn-outline" onClick={onClose}>
            Отмена
          </button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Сохранение...' : 'Сохранить'}
          </button>
        </div>
      </div>
    </div>
  )
}
