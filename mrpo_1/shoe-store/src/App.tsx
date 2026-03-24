import { useState } from 'react'
import { User, UserRole } from './shared/types'
import LoginPage from './pages/LoginPage'
import ProductsPage from './pages/ProductsPage'
import OrdersPage from './pages/OrdersPage'
import Header from './components/Header'

// =============================================
// Типы навигации
// =============================================

type Page = 'products' | 'orders'

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [isGuest, setIsGuest] = useState(false)
  const [currentPage, setCurrentPage] = useState<Page>('products')

  // Определяем роль
  const role: UserRole = isGuest
    ? 'Гость'
    : (user?.role_name as UserRole) ?? 'Гость'

  const isLoggedIn = isGuest || user !== null
  const canSeeOrders = role === 'Администратор' || role === 'Менеджер'

  // Обработчик входа
  const handleLogin = (loggedUser: User) => {
    setUser(loggedUser)
    setIsGuest(false)
    setCurrentPage('products')
  }

  // Обработчик входа как гость
  const handleGuestLogin = () => {
    setUser(null)
    setIsGuest(true)
    setCurrentPage('products')
  }

  // Выход из системы
  const handleLogout = () => {
    setUser(null)
    setIsGuest(false)
    setCurrentPage('products')
  }

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} onGuestLogin={handleGuestLogin} />
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header
        user={user}
        role={role}
        currentPage={currentPage}
        canSeeOrders={canSeeOrders}
        onNavigate={setCurrentPage}
        onLogout={handleLogout}
      />

      {currentPage === 'products' && (
        <ProductsPage role={role} />
      )}

      {currentPage === 'orders' && canSeeOrders && (
        <OrdersPage role={role} />
      )}
    </div>
  )
}
