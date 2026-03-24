import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import authRouter from './routes/auth.js'
import productsRouter from './routes/products.js'
import ordersRouter from './routes/orders.js'
import refsRouter from './routes/refs.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = Number(process.env.PORT) || 3001

app.use(cors())
app.use(express.json())

// Статические файлы для фото товаров
app.use('/uploads', express.static(path.join(__dirname, '..', 'images')))

// API-роуты
app.use('/api/auth', authRouter)
app.use('/api/products', productsRouter)
app.use('/api/orders', ordersRouter)
app.use('/api/refs', refsRouter)

app.listen(PORT, () => {
  console.log(`[server] Сервер запущен на http://localhost:${PORT}`)
})
