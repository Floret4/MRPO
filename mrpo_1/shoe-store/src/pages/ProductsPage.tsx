import { useState, useEffect, useCallback, useRef } from 'react'
import { Product, Supplier, UserRole } from '../shared/types'
import ProductFormModal from '../components/ProductFormModal'
import * as api from '../api'

interface ProductsPageProps {
  role: UserRole
}

export default function ProductsPage({ role }: ProductsPageProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Параметры поиска/сортировки/фильтрации (только для менеджера и админа)
  const [search, setSearch] = useState('')
  const [supplierId, setSupplierId] = useState<number | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  // Форма товара (только для админа)
  const [formOpen, setFormOpen] = useState(false)
  const [editingProductId, setEditingProductId] = useState<number | null>(null)

  // Предотвращаем открытие нескольких окон редактирования
  const formOpenRef = useRef(false)

  const canFilter = role === 'Администратор' || role === 'Менеджер'
  const canEdit = role === 'Администратор'

  // Загрузка поставщиков для фильтра
  useEffect(() => {
    if (!canFilter) return
    api.getRefs().then((res) => {
      if (res.success && res.data) setSuppliers(res.data.suppliers)
    })
  }, [canFilter])

  // Загрузка товаров
  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')
    const params = canFilter
      ? { search, supplierId, sortBy: 'stock_quantity', sortDir }
      : {}
    const res = await api.getProducts(params)
    if (res.success && res.data) {
      setProducts(res.data)
    } else {
      setError(res.error ?? 'Не удалось загрузить товары')
    }
    setLoading(false)
  }, [search, supplierId, sortDir, canFilter])

  // Реалтайм: перезагружаем при изменении фильтров
  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  // Открыть форму добавления
  const handleAdd = () => {
    if (formOpenRef.current) return
    formOpenRef.current = true
    setEditingProductId(null)
    setFormOpen(true)
  }

  // Открыть форму редактирования
  const handleEdit = (productId: number) => {
    if (formOpenRef.current) return
    formOpenRef.current = true
    setEditingProductId(productId)
    setFormOpen(true)
  }

  // Закрыть форму
  const handleFormClose = () => {
    formOpenRef.current = false
    setFormOpen(false)
    setEditingProductId(null)
  }

  // После сохранения — обновить список
  const handleFormSave = () => {
    handleFormClose()
    loadProducts()
  }

  // Удаление товара
  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `Вы уверены, что хотите удалить товар «${product.product_name}»?\nЭто действие необратимо.`
    )
    if (!confirmed) return

    const res = await api.deleteProduct(product.id)
    if (res.success) {
      loadProducts()
    } else {
      alert(`Ошибка: ${res.error}`)
    }
  }

  // Хелпер для построения URL фото
  const getPhotoUrl = (photoPath: string | null): string => {
    if (!photoPath) return './picture.png'
    // Если это просто имя файла (новый формат) — строим URL через /uploads/
    if (!photoPath.includes('/') && !photoPath.includes('\\')) {
      return `/uploads/${photoPath}`
    }
    // Если это полный путь (старый формат из Electron) — пробуем по имени файла
    const fileName = photoPath.split(/[\\/]/).pop()
    return `/uploads/${fileName}`
  }

  return (
    <div className="page-container">
      <h1 className="page-title">Список товаров</h1>

      {/* Панель инструментов (только для менеджера и админа) */}
      {canFilter && (
        <div className="toolbar">
          <input
            className="input toolbar__search"
            type="text"
            placeholder="Поиск по товарам..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="select"
            style={{ width: '200px' }}
            value={supplierId ?? ''}
            onChange={(e) => setSupplierId(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">Все поставщики</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          <button
            className="btn btn-secondary"
            onClick={() => setSortDir((d) => d === 'asc' ? 'desc' : 'asc')}
          >
            По кол-ву: {sortDir === 'asc' ? '↑' : '↓'}
          </button>

          {canEdit && (
            <button className="btn btn-primary" onClick={handleAdd}>
              + Добавить товар
            </button>
          )}
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Загрузка...</p>
      ) : products.length === 0 ? (
        <p>Товары не найдены</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="products-table">
            <thead>
              <tr>
                <th>Фото</th>
                <th>Наименование</th>
                <th>Категория</th>
                <th>Описание</th>
                <th>Производитель</th>
                <th>Поставщик</th>
                <th>Цена</th>
                <th>Ед. изм.</th>
                <th>На складе</th>
                <th>Скидка</th>
                {canEdit && <th>Действия</th>}
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const rowClass = product.stock_quantity === 0
                  ? 'row-out-of-stock'
                  : product.discount > 15
                  ? 'row-big-discount'
                  : ''

                return (
                  <tr
                    key={product.id}
                    className={rowClass}
                    onClick={canEdit ? () => handleEdit(product.id) : undefined}
                  >
                    {/* Фото */}
                    <td>
                      <img
                        src={getPhotoUrl(product.photo_path)}
                        alt={product.product_name}
                        className="product-thumb"
                        onError={(e) => { (e.target as HTMLImageElement).src = './picture.png' }}
                      />
                    </td>

                    {/* Наименование */}
                    <td><strong>{product.product_name}</strong></td>

                    {/* Категория */}
                    <td>{product.category_name ?? '—'}</td>

                    {/* Описание */}
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {product.description ?? '—'}
                    </td>

                    {/* Производитель */}
                    <td>{product.manufacturer_name ?? '—'}</td>

                    {/* Поставщик */}
                    <td>{product.supplier_name ?? '—'}</td>

                    {/* Цена */}
                    <td>
                      {product.discount > 0 ? (
                        <>
                          <span className="price-original">{product.price} ₽</span>
                          <span className="price-discounted">{product.price_with_discount} ₽</span>
                        </>
                      ) : (
                        <span>{product.price} ₽</span>
                      )}
                    </td>

                    {/* Единица измерения */}
                    <td>{product.unit_name ?? '—'}</td>

                    {/* Количество на складе */}
                    <td>{product.stock_quantity}</td>

                    {/* Скидка */}
                    <td>{product.discount > 0 ? `${product.discount}%` : '—'}</td>

                    {/* Кнопки действий (только для админа) */}
                    {canEdit && (
                      <td onClick={(e) => e.stopPropagation()}>
                        <button
                          className="btn btn-danger"
                          style={{ fontSize: '12px', padding: '4px 10px' }}
                          onClick={() => handleDelete(product)}
                        >
                          Удалить
                        </button>
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Форма добавления/редактирования */}
      {formOpen && (
        <ProductFormModal
          productId={editingProductId}
          onClose={handleFormClose}
          onSave={handleFormSave}
        />
      )}
    </div>
  )
}
