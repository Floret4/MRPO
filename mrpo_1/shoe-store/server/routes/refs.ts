import { Router, Request, Response } from 'express'
import { getCategories, getManufacturers, getSuppliers, getUnits } from '../db/products.js'
import { getOrderStatuses, getPickupPoints } from '../db/orders.js'

const router = Router()

// GET /api/refs
router.get('/', async (_req: Request, res: Response) => {
  try {
    const [categories, manufacturers, suppliers, units, orderStatuses, pickupPoints] =
      await Promise.all([
        getCategories(),
        getManufacturers(),
        getSuppliers(),
        getUnits(),
        getOrderStatuses(),
        getPickupPoints(),
      ])
    res.json({
      success: true,
      data: { categories, manufacturers, suppliers, units, orderStatuses, pickupPoints },
    })
  } catch (err) {
    console.error('refs:getAll error:', err)
    res.json({ success: false, error: 'Не удалось загрузить справочники' })
  }
})

export default router
