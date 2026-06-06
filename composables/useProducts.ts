// Composable for product state and CRUD operations.
// Manages products list, loading state, and error handling.
// All operations go through Nuxt server API routes.

import type { Product } from '~/types'

export interface ProductQueryParams {
  page?: number
  pageSize?: number
  search?: string
  category?: string
  sortBy?: 'name' | 'price'
  sortOrder?: 'asc' | 'desc'
}

export interface ProductPayload {
  name: string
  category: string
  price: number
  stock: number
  description?: string
}

interface ProductListResponse {
  data: Product[]
  total: number
  page: number
  pageSize: number
}

export const useProducts = () => {
  // Reactive state
  const products = ref<Product[]>([])
  const loading = ref<boolean>(false)
  const total = ref<number>(0)

  // ── Fetch ────────────────────────────────────────────────────────────────

  /**
   * GET /api/products
   * Fetches products with optional filtering, sorting, and pagination.
   * Sets `products.value` and `total.value`.
   * Requirements: 5.2
   */
  async function fetchProducts(params?: ProductQueryParams): Promise<void> {
    loading.value = true

    try {
      const query: Record<string, string | number> = {}

      if (params?.page !== undefined) query.page = params.page
      if (params?.pageSize !== undefined) query.pageSize = params.pageSize
      if (params?.search) query.search = params.search
      if (params?.category) query.category = params.category
      if (params?.sortBy) query.sortBy = params.sortBy
      if (params?.sortOrder) query.sortOrder = params.sortOrder

      const response = await $fetch<ProductListResponse>('/api/products', {
        method: 'GET',
        query,
      })

      products.value = response.data
      total.value = response.total
    } catch (err: unknown) {
      // On error, keep existing products intact but surface the failure
      console.error('[useProducts] fetchProducts error:', err)
      products.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }

  // ── Add ──────────────────────────────────────────────────────────────────

  /**
   * POST /api/products
   * Creates a new product. Returns `{ success, error? }`.
   * Requirement: 6.4
   */
  async function addProduct(
    data: ProductPayload,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await $fetch<{ success: boolean; data?: Product; error?: string }>(
        '/api/products',
        {
          method: 'POST',
          body: data,
        },
      )

      if (response.success) {
        return { success: true }
      }

      return { success: false, error: response.error ?? 'Gagal menambahkan produk' }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Terjadi kesalahan, coba lagi'
      return { success: false, error: message }
    }
  }

  // ── Update ───────────────────────────────────────────────────────────────

  /**
   * PUT /api/products/{id}
   * Updates an existing product by ID. Returns `{ success, error? }`.
   * Requirement: 6.6
   */
  async function updateProduct(
    id: string,
    data: ProductPayload,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await $fetch<{ success: boolean; data?: Product; error?: string }>(
        `/api/products/${id}`,
        {
          method: 'PUT',
          body: data,
        },
      )

      if (response.success) {
        return { success: true }
      }

      return { success: false, error: response.error ?? 'Gagal memperbarui produk' }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Terjadi kesalahan, coba lagi'
      return { success: false, error: message }
    }
  }

  // ── Delete ───────────────────────────────────────────────────────────────

  /**
   * DELETE /api/products/{id}
   * Removes a product by ID. Returns `{ success }`.
   * Requirement: 6.8
   */
  async function deleteProduct(id: string): Promise<{ success: boolean }> {
    try {
      const response = await $fetch<{ success: boolean; error?: string }>(
        `/api/products/${id}`,
        {
          method: 'DELETE',
        },
      )

      return { success: response.success }
    } catch (err: unknown) {
      console.error('[useProducts] deleteProduct error:', err)
      return { success: false }
    }
  }

  return {
    products,
    loading,
    total,
    fetchProducts,
    addProduct,
    updateProduct,
    deleteProduct,
  }
}
