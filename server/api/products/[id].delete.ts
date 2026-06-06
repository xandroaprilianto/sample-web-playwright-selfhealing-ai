import { defineEventHandler, getRouterParam } from 'h3'
import { readJSON, writeJSON } from '~/server/utils/jsonStore'
import type { Product, ApiResponse } from '~/types/index'

export default defineEventHandler(async (event): Promise<ApiResponse<null>> => {
  const id = getRouterParam(event, 'id')

  // Read existing products from JSON store
  const products = await readJSON<Product[]>('products.json')

  // Requirement 6.7: Find product by id, return error if not found
  const index = products.findIndex((p) => p.id === id)
  if (index === -1) {
    return {
      success: false,
      error: 'Produk tidak ditemukan',
    }
  }

  // Requirement 6.8: Remove product from array and write back
  products.splice(index, 1)
  await writeJSON<Product[]>('products.json', products)

  return {
    success: true,
  }
})
