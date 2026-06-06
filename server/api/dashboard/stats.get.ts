import { readJSON } from '~/server/utils/jsonStore'
import type { Product } from '~/types'

interface DashboardStats {
  totalProducts: number
  totalCategories: number
  lowStockProducts: number
  totalInventoryValue: number
  recentProducts: Product[]
}

export default defineEventHandler(async (): Promise<DashboardStats> => {
  const products = await readJSON<Product[]>('products.json')

  const totalProducts = products.length

  const uniqueCategories = new Set(products.map((p) => p.category))
  const totalCategories = uniqueCategories.size

  const lowStockProducts = products.filter((p) => p.stock < 5).length

  const totalInventoryValue = products.reduce(
    (sum, p) => sum + p.price * p.stock,
    0
  )

  const recentProducts = [...products]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  return {
    totalProducts,
    totalCategories,
    lowStockProducts,
    totalInventoryValue,
    recentProducts,
  }
})
