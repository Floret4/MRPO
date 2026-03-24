import { Router, Request, Response } from 'express'
import {
  getAllOrders,
  createOrder,
  updateOrder,
  deleteOrder,
} from '../db/orders.js'

const router = Router()

// GET /api/orders
router.get('/', async (_req: Request, res: Response) => {
  try {
    const data = await getAllOrders()
    res.json({ success: true, data })
  } catch (err) {
    console.error('orders:getAll error:', err)
    res.json({ success: false, error: 'Не удалось загрузить список заказов' })
  }
})

// POST /api/orders
router.post('/', async (req: Request, res: Response) => {
  try {
    await createOrder(req.body)
    res.json({ success: true })
  } catch (err: unknown) {
    console.error('orders:create error:', err)
    const message = err instanceof Error ? err.message : String(err)
    if (message.includes('duplicate key') || message.includes('unique')) {
      res.json({ success: false, error: 'Заказ с таким номером уже существует' })
      return
    }
    res.json({ success: false, error: 'Не удалось создать заказ' })
  }
})

// PUT /api/orders/:id
router.put('/:id', async (req: Request, res: Response) => {
  try {
    await updateOrder(Number(req.params.id), req.body)
    res.json({ success: true })
  } catch (err) {
    console.error('orders:update error:', err)
    res.json({ success: false, error: 'Не удалось обновить заказ' })
  }
})

// DELETE /api/orders/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    await deleteOrder(Number(req.params.id))
    res.json({ success: true })
  } catch (err) {
    console.error('orders:delete error:', err)
    res.json({ success: false, error: 'Не удалось удалить заказ' })
  }
})

export default router
