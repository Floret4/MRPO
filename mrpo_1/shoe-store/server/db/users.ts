import pool from './client.js'

// =============================================
// Запросы для работы с пользователями
// =============================================

export interface User {
  id: number
  full_name: string
  login: string
  role_id: number
  role_name: string
}

/**
 * Авторизация пользователя по логину и паролю
 */
export async function loginUser(login: string, password: string): Promise<User | null> {
  const result = await pool.query<User>(
    `SELECT u.id, u.full_name, u.login, u.role_id, r.name AS role_name
     FROM users u
     JOIN roles r ON u.role_id = r.id
     WHERE u.login = $1 AND u.password = $2`,
    [login, password]
  )
  return result.rows[0] ?? null
}
