import { Router, Request, Response } from 'express'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductPhotoPath,
} from '../db/products.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const router = Router()

// Настройка multer для загрузки фото
const imagesDir = path.join(__dirname, '..', '..', 'images')
if (!fs.existsSync(imagesDir)) fs.mkdirSync(imagesDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, imagesDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname)
    const fileName = `product_${Date.now()}${ext}`
    cb(null, fileName)
  },
})

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp']
    const ext = path.extname(file.originalname).toLowerCase()
    cb(null, allowed.includes(ext))
  },
})

// GET /api/products
router.get('/', async (req: Request, res: Response) => {
  try {
    const { search, supplierId, sortBy, sortDir } = req.query
    const data = await getAllProducts({
      search: search as string | undefined,
      supplierId: supplierId ? Number(supplierId) : undefined,
      sortBy: sortBy as string | undefined,
      sortDir: sortDir as 'asc' | 'desc' | undefined,
    })
    res.json({ success: true, data })
  } catch (err) {
    console.error('products:getAll error:', err)
    res.json({ success: false, error: 'Не удалось загрузить список товаров' })
  }
})

// POST /api/products
router.post('/', async (req: Request, res: Response) => {
  try {
    await createProduct(req.body)
    res.json({ success: true })
  } catch (err: unknown) {
    console.error('products:create error:', err)
    const message = err instanceof Error ? err.message : String(err)
    if (message.includes('duplicate key') || message.includes('unique')) {
      res.json({ success: false, error: 'Товар с таким артикулом уже существует' })
      return
    }
    res.json({ success: false, error: 'Не удалось создать товар' })
  }
})

// PUT /api/products/:id
router.put('/:id', async (req: Request, res: Response) => {
  try {
    await updateProduct(Number(req.params.id), req.body)
    res.json({ success: true })
  } catch (err: unknown) {
    console.error('products:update error:', err)
    const message = err instanceof Error ? err.message : String(err)
    if (message.includes('duplicate key') || message.includes('unique')) {
      res.json({ success: false, error: 'Товар с таким артикулом уже существует' })
      return
    }
    res.json({ success: false, error: 'Не удалось обновить товар' })
  }
})

// DELETE /api/products/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id)
    // Удаляем старое фото
    const photoPath = await getProductPhotoPath(id)
    await deleteProduct(id)
    if (photoPath) {
      const fullPath = path.join(imagesDir, path.basename(photoPath))
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath)
      }
    }
    res.json({ success: true })
  } catch (err: unknown) {
    console.error('products:delete error:', err)
    const message = err instanceof Error ? err.message : String(err)
    if (message.includes('заказ') || message.includes('order')) {
      res.json({ success: false, error: 'Нельзя удалить товар, который присутствует в заказах' })
      return
    }
    res.json({ success: false, error: 'Не удалось удалить товар' })
  }
})

// POST /api/products/upload-photo
router.post('/upload-photo', upload.single('photo'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.json({ success: false, error: 'Файл не был загружен' })
      return
    }

    // Удаляем старое фото если передано
    const oldPath = req.body.oldPath as string | undefined
    if (oldPath) {
      const fullOldPath = path.join(imagesDir, path.basename(oldPath))
      if (fs.existsSync(fullOldPath)) {
        fs.unlinkSync(fullOldPath)
      }
    }

    // Возвращаем относительный путь для хранения в БД
    const photoPath = req.file.filename
    res.json({ success: true, path: photoPath })
  } catch (err) {
    console.error('products:uploadPhoto error:', err)
    res.json({ success: false, error: 'Не удалось сохранить изображение' })
  }
})

export default router
