import { defineEventHandler, readBody } from 'h3'
import { readJSON, writeJSON } from '~/server/utils/jsonStore'
import type { Product, ApiResponse } from '~/types/index'

export default defineEventHandler(async (event): Promise<ApiResponse<Product>> => {
  const body = await readBody<{
    name: string
    category: string
    price: number
    stock: number
    description?: string
  }>(event)

  const { name, category, price, stock, description } = body ?? {}

  // Requirement 6.2: Validate required fields (name, category, price, stock)
  if (!name || !category || price === undefined || price === null || stock === undefined || stock === null) {
    return {
      success: false,
      error: 'Field nama, kategori, harga, dan stok wajib diisi',
    }
  }

  // Requirement 6.3: Reject negative price or stock values
  if (price < 0 || stock < 0) {
    return {
      success: false,
      error: 'Nilai tidak boleh negatif',
    }
  }

  // Read existing products from JSON store
  const products = await readJSON<Product[]>('products.json')

  // Requirement 6.4: Create new product with UUID and createdAt, append and write back
  const newProduct: Product = {
    id: crypto.randomUUID(),
    name,
    category,
    price: Number(price),
    stock: Number(stock),
    ...(description !== undefined && { description }),
    createdAt: new Date().toISOString(),
  }

  products.push(newProduct)
  await writeJSON<Product[]>('products.json', products)

  return {
    success: true,
    data: newProduct,
  }
})
