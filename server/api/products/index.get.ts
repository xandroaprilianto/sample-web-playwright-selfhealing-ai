import { getQuery } from 'h3'
import { readJSON } from '~/server/utils/jsonStore'
import type { Product } from '~/types/index'

export interface ProductListResponse {
  data: Product[]
  total: number
  page: number
  pageSize: number
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event)

  // Parse query params with defaults
  const page = Math.max(1, parseInt(String(query.page ?? '1'), 10) || 1)
  const pageSize = Math.max(1, parseInt(String(query.pageSize ?? '10'), 10) || 10)
  const search = query.search ? String(query.search).trim() : ''
  const category = query.category ? String(query.category).trim() : ''
  const sortBy = (['name', 'price'].includes(String(query.sortBy)) ? String(query.sortBy) : '') as 'name' | 'price' | ''
  const sortOrder = String(query.sortOrder ?? 'asc') === 'desc' ? 'desc' : 'asc'

  // Read all products from JSON store
  let products = await readJSON<Product[]>('products.json')

  // 1. Filter by search (case-insensitive contains on name)
  if (search) {
    const lowerSearch = search.toLowerCase()
    products = products.filter(p => p.name.toLowerCase().includes(lowerSearch))
  }

  // 2. Filter by exact category match
  if (category) {
    products = products.filter(p => p.category === category)
  }

  // 3. Sort
  if (sortBy) {
    products = [...products].sort((a, b) => {
      let aVal: string | number = a[sortBy]
      let bVal: string | number = b[sortBy]

      if (sortBy === 'price') {
        aVal = Number(aVal)
        bVal = Number(bVal)
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal
      } else {
        // name: string comparison
        aVal = String(aVal).toLowerCase()
        bVal = String(bVal).toLowerCase()
        if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1
        if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1
        return 0
      }
    })
  }

  // 4. Paginate
  const total = products.length
  const start = (page - 1) * pageSize
  const paginatedData = products.slice(start, start + pageSize)

  return {
    data: paginatedData,
    total,
    page,
    pageSize,
  } satisfies ProductListResponse
})
