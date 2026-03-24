import { Router, Request, Response } from 'express'
import { loginUser } from '../db/users.js'

const router = Router()

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { login, password } = req.body
    const user = await loginUser(login, password)
    if (user) {
      res.json({ success: true, user })
    } else {
      res.json({ success: false, error: 'Неверный логин или пароль' })
    }
  } catch (err) {
    console.error('auth:login error:', err)
    res.json({ success: false, error: 'Ошибка подключения к базе данных' })
  }
})

export default router
