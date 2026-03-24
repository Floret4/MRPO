import { useState } from 'react'
import { User } from '../shared/types'
import * as api from '../api'

interface LoginPageProps {
  onLogin: (user: User) => void
  onGuestLogin: () => void
}

export default function LoginPage({ onLogin, onGuestLogin }: LoginPageProps) {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!login.trim() || !password.trim()) {
      setError('Введите логин и пароль')
      return
    }

    setLoading(true)
    setError('')

    const result = await api.login(login.trim(), password)
    setLoading(false)

    if (result.success && result.user) {
      onLogin(result.user)
    } else {
      setError(result.error ?? 'Неверный логин или пароль')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit()
  }

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Логотип */}
        <img
          src="./Icon.png"
          alt="Логотип"
          className="login-card__logo"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
        />

        <h1 className="login-card__title">Вход в систему</h1>

        <div className="form-group">
          <label>Логин</label>
          <input
            className="input"
            type="text"
            placeholder="Введите логин"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
          />
        </div>

        <div className="form-group">
          <label>Пароль</label>
          <input
            className="input"
            type="password"
            placeholder="Введите пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        {error && (
          <div className="alert alert-error">{error}</div>
        )}

        <button
          className="btn btn-primary"
          style={{ width: '100%', marginTop: '8px' }}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? 'Вход...' : 'Войти'}
        </button>

        <button
          className="btn btn-secondary"
          style={{ width: '100%', marginTop: '10px' }}
          onClick={onGuestLogin}
        >
          Войти как гость
        </button>
      </div>
    </div>
  )
}
