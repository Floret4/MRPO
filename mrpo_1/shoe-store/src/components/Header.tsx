import { User, UserRole } from '../shared/types'

type Page = 'products' | 'orders'

interface HeaderProps {
  user: User | null
  role: UserRole
  currentPage: Page
  canSeeOrders: boolean
  onNavigate: (page: Page) => void
  onLogout: () => void
}

export default function Header({
  user,
  role,
  currentPage,
  canSeeOrders,
  onNavigate,
  onLogout,
}: HeaderProps) {
  const displayName = user ? user.full_name : 'Гость'

  return (
    <header className="app-header">
      {/* Логотип */}
      <img
        src="./Icon.png"
        alt="Логотип"
        className="app-header__logo"
        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
      />

      {/* Навигация */}
      <nav style={{ display: 'flex', gap: '12px' }}>
        <button
          className={`btn ${currentPage === 'products' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => onNavigate('products')}
        >
          Товары
        </button>

        {canSeeOrders && (
          <button
            className={`btn ${currentPage === 'orders' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => onNavigate('orders')}
          >
            Заказы
          </button>
        )}
      </nav>

      {/* Пользователь + выход */}
      <div className="app-header__user">
        <span>
          <strong>{displayName}</strong>
          {' '}
          <span style={{ fontSize: '12px', opacity: 0.7 }}>({role})</span>
        </span>
        <button className="btn btn-outline" onClick={onLogout}>
          Выйти
        </button>
      </div>
    </header>
  )
}
