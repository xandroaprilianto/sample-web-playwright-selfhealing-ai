import { defineEventHandler, readBody, getRouterParam } from 'h3'
import { readJSON, writeJSON } from '~/server/utils/jsonStore'
import type { Product, ApiResponse } from '~/types/index'

export default defineEventHandler(async (event): Promise<ApiResponse<Product>> => {
  const id = getRouterParam(event, 'id')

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

  // Requirement 6.5: Find product by id
  const index = products.findIndex((p) => p.id === id)
  if (index === -1) {
    return {
      success: false,
      error: 'Produk tidak ditemukan',
    }
  }

  // Requirement 6.6: Update product, preserving id and createdAt
  const existing = products[index]
  const updatedProduct: Product = {
    id: existing.id,
    name,
    category,
    price: Number(price),
    stock: Number(stock),
    ...(description !== undefined && { description }),
    createdAt: existing.createdAt,
  }

  products[index] = updatedProduct
  await writeJSON<Product[]>('products.json', products)

  return {
    success: true,
    data: updatedProduct,
  }
})
