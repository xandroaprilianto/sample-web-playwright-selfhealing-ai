<template>
  <div class="min-h-screen bg-gray-50">
    <AppNavbar />

    <main class="max-w-7xl mx-auto px-6 py-8">
      <div class="header-container-wrapper flex items-center justify-between mb-6 section-v1-prod">
        <div class="left-side-inner-wrap">
          <div class="inner-title-box">
            <h1 class="text-2xl font-bold text-gray-900">Katalog Produk</h1>
          </div>
          <div class="subtitle-wrap-generic">
            <p class="mt-1 text-sm text-gray-500">Kelola daftar produk Anda</p>
          </div>
        </div>
        <div class="action-btn-wrapper-v1">
          <UButton
            color="primary"
            icon="i-heroicons-plus"
            @click="openAddModal"
          >
            <span>Tambah Produk</span>
          </UButton>
        </div>
      </div>

      <UCard class="mb-6">
        <div class="flex flex-col sm:flex-row gap-4">
          <div class="flex-1">
            <UInput
              v-model="searchQuery"
              placeholder="Cari produk berdasarkan nama..."
              icon="i-heroicons-magnifying-glass"
              :trailing="searchQuery.length > 0"
              @input="onSearchInput"
            >
              <template v-if="searchQuery.length > 0" #trailing>
                <UButton
                  color="gray"
                  variant="ghost"
                  icon="i-heroicons-x-mark"
                  size="xs"
                  @click="clearSearch"
                />
              </template>
            </UInput>
          </div>

          <div class="sm:w-56">
            <USelect
              v-model="selectedCategory"
              :options="categoryOptions"
              @change="onCategoryChange"
            />
          </div>
        </div>
      </UCard>

      <UCard>
        <template v-if="loading">
          <div class="space-y-3">
            <USkeleton v-for="i in 10" :key="i" class="h-12 w-full" />
          </div>
        </template>

        <template v-else-if="!loading && products.length === 0">
          <div class="py-16 text-center">
            <UIcon
              name="i-heroicons-inbox"
              class="w-12 h-12 text-gray-300 mx-auto mb-4"
            />
            <h3 class="text-base font-semibold text-gray-900 mb-1">
              Tidak ada produk ditemukan
            </h3>
            <p class="text-sm text-gray-500">
              <template v-if="searchQuery || selectedCategory !== ''">
                Tidak ada produk yang cocok dengan filter yang dipilih.
                <UButton
                  variant="link"
                  color="primary"
                  size="sm"
                  class="ml-1 p-0"
                  @click="clearFilters"
                >
                  Hapus filter
                </UButton>
              </template>
              <template v-else>
                Belum ada produk. Klik "Tambah Produk" untuk menambahkan produk baru.
              </template>
            </p>
          </div>
        </template>

        <template v-else>
          <div class="overflow-x-auto">
            <table class="w-full text-sm text-left">
              <thead>
                <tr class="border-b border-gray-200">
                  <th
                    class="py-3 px-4 font-semibold text-gray-600 cursor-pointer select-none hover:text-gray-900 transition-colors"
                    @click="toggleSort('name')"
                  >
                    <div class="flex items-center gap-1">
                      Nama
                      <span class="inline-flex flex-col">
                        <UIcon
                          name="i-heroicons-chevron-up"
                          class="w-3 h-3 -mb-1"
                          :class="sortBy === 'name' && sortOrder === 'asc' ? 'text-primary-600' : 'text-gray-300'"
                        />
                        <UIcon
                          name="i-heroicons-chevron-down"
                          class="w-3 h-3"
                          :class="sortBy === 'name' && sortOrder === 'desc' ? 'text-primary-600' : 'text-gray-300'"
                        />
                      </span>
                    </div>
                  </th>

                  <th class="py-3 px-4 font-semibold text-gray-600">Kategori</th>

                  <th
                    class="py-3 px-4 font-semibold text-gray-600 cursor-pointer select-none hover:text-gray-900 transition-colors"
                    @click="toggleSort('price')"
                  >
                    <div class="flex items-center gap-1">
                      Harga
                      <span class="inline-flex flex-col">
                        <UIcon
                          name="i-heroicons-chevron-up"
                          class="w-3 h-3 -mb-1"
                          :class="sortBy === 'price' && sortOrder === 'asc' ? 'text-primary-600' : 'text-gray-300'"
                        />
                        <UIcon
                          name="i-heroicons-chevron-down"
                          class="w-3 h-3"
                          :class="sortBy === 'price' && sortOrder === 'desc' ? 'text-primary-600' : 'text-gray-300'"
                        />
                      </span>
                    </div>
                  </th>

                  <th class="py-3 px-4 font-semibold text-gray-600">Stok</th>
                  <th class="py-3 px-4 font-semibold text-gray-600 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="product in products"
                  :key="product.id"
                  class="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td class="py-3 px-4 font-medium text-gray-900">
                    {{ product.name }}
                  </td>
                  <td class="py-3 px-4">
                    <UBadge color="gray" variant="soft" size="sm">
                      {{ product.category }}
                    </UBadge>
                  </td>
                  <td class="py-3 px-4 text-gray-700">
                    {{ formatRupiah(product.price) }}
                  </td>
                  <td class="py-3 px-4">
                    <span
                      :class="product.stock < 5 ? 'text-red-600 font-semibold' : 'text-gray-700'"
                    >
                      {{ product.stock }}
                    </span>
                  </td>
                  <td class="py-3 px-4 text-right">
                    <div class="flex items-center justify-end gap-2">
                      <UButton
                        color="gray"
                        variant="ghost"
                        icon="i-heroicons-pencil-square"
                        size="xs"
                        @click="openEditModal(product)"
                      >
                        Edit
                      </UButton>
                      <UButton
                        color="red"
                        variant="ghost"
                        icon="i-heroicons-trash"
                        size="xs"
                        @click="openDeleteModal(product)"
                      >
                        Hapus
                      </UButton>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div
            v-if="totalPages > 1"
            class="flex items-center justify-between mt-4 pt-4 border-t border-gray-100"
          >
            <p class="text-sm text-gray-500">
              Menampilkan {{ paginationStart }}–{{ paginationEnd }} dari {{ total }} produk
            </p>

            <div class="flex items-center gap-1">
              <UButton
                color="gray"
                variant="ghost"
                icon="i-heroicons-chevron-left"
                size="sm"
                :disabled="currentPage === 1"
                @click="goToPage(currentPage - 1)"
              >
                Previous
              </UButton>

              <template v-for="page in visiblePages" :key="page">
                <span
                  v-if="page === '...'"
                  class="px-2 py-1 text-sm text-gray-400"
                >
                  …
                </span>
                <UButton
                  v-else
                  :color="page === currentPage ? 'primary' : 'gray'"
                  :variant="page === currentPage ? 'solid' : 'ghost'"
                  size="sm"
                  @click="goToPage(page as number)"
                >
                  {{ page }}
                </UButton>
              </template>

              <UButton
                color="gray"
                variant="ghost"
                icon="i-heroicons-chevron-right"
                icon-right
                size="sm"
                :disabled="currentPage === totalPages"
                @click="goToPage(currentPage + 1)"
              >
                Next
              </UButton>
            </div>
          </div>

          <div
            v-else-if="total > 0"
            class="mt-4 pt-4 border-t border-gray-100"
          >
            <p class="text-sm text-gray-500">
              Menampilkan {{ total }} produk
            </p>
          </div>
        </template>
      </UCard>
    </main>

    <ProductModal
      v-model="showProductModal"
      :product="selectedProduct"
      @saved="handleProductSaved"
    />

    <DeleteConfirmModal
      v-model="showDeleteModal"
      :product-name="selectedProduct?.name"
      @confirm="handleDeleteConfirm"
      @cancel="handleDeleteCancel"
    />
  </div>
</template>

<script setup lang="ts">
import type { Product } from '~/types'
import type { ProductQueryParams, ProductPayload } from '~/composables/useProducts'

definePageMeta({ middleware: 'auth' })

const { products, loading, total, fetchProducts, addProduct, updateProduct, deleteProduct } =
  useProducts()

const PAGE_SIZE = 10
const CATEGORIES = ['Electronics', 'Clothing', 'Food', 'Books', 'Sports'] as const
const categoryOptions = [
  { label: 'Semua Kategori', value: '' },
  ...CATEGORIES.map((c) => ({ label: c, value: c })),
]

const searchQuery = ref('')
const selectedCategory = ref('')
const currentPage = ref(1)
const sortBy = ref<'name' | 'price' | undefined>(undefined)
const sortOrder = ref<'asc' | 'desc'>('asc')
const showProductModal = ref(false)
const showDeleteModal = ref(false)
const selectedProduct = ref<Product | null>(null)
let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null
const toast = useToast()

const totalPages = computed(() => Math.ceil(total.value / PAGE_SIZE))
const paginationStart = computed(() => (currentPage.value - 1) * PAGE_SIZE + 1)
const paginationEnd = computed(() => Math.min(currentPage.value * PAGE_SIZE, total.value))

const visiblePages = computed<(number | '...')[]>(() => {
  const total = totalPages.value
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  const pages: (number | '...')[] = []
  const cur = currentPage.value
  pages.push(1)
  if (cur > 3) pages.push('...')
  const start = Math.max(2, cur - 1)
  const end = Math.min(total - 1, cur + 1)
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  if (cur < total - 2) pages.push('...')
  pages.push(total)
  return pages
})

function buildParams(): ProductQueryParams {
  const params: ProductQueryParams = {
    page: currentPage.value,
    pageSize: PAGE_SIZE,
  }
  if (searchQuery.value.trim()) params.search = searchQuery.value.trim()
  if (selectedCategory.value) params.category = selectedCategory.value
  if (sortBy.value) {
    params.sortBy = sortBy.value
    params.sortOrder = sortOrder.value
  }
  return params
}

async function loadProducts(): Promise<void> {
  await fetchProducts(buildParams())
}

function onSearchInput(): void {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  searchDebounceTimer = setTimeout(() => {
    currentPage.value = 1
    loadProducts()
  }, 300)
}

function onCategoryChange(): void {
  currentPage.value = 1
  loadProducts()
}

function clearSearch(): void {
  searchQuery.value = ''
  currentPage.value = 1
  loadProducts()
}

function clearFilters(): void {
  searchQuery.value = ''
  selectedCategory.value = ''
  currentPage.value = 1
  loadProducts()
}

function goToPage(page: number): void {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  loadProducts()
}

function toggleSort(column: 'name' | 'price'): void {
  if (sortBy.value === column) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortBy.value = column
    sortOrder.value = 'asc'
  }
  currentPage.value = 1
  loadProducts()
}

function openAddModal(): void {
  selectedProduct.value = null
  showProductModal.value = true
}

function openEditModal(product: Product): void {
  selectedProduct.value = product
  showProductModal.value = true
}

function openDeleteModal(product: Product): void {
  selectedProduct.value = product
  showDeleteModal.value = true
}

async function handleProductSaved(data: ProductPayload): Promise<void> {
  if (selectedProduct.value) {
    const result = await updateProduct(selectedProduct.value.id, data)
    if (result.success) {
      showProductModal.value = false
      toast.add({ title: 'Produk berhasil diperbarui', color: 'green' })
      await loadProducts()
    } else {
      toast.add({ title: result.error ?? 'Gagal memperbarui produk', color: 'red' })
    }
  } else {
    const result = await addProduct(data)
    if (result.success) {
      showProductModal.value = false
      toast.add({ title: 'Produk berhasil ditambahkan', color: 'green' })
      await loadProducts()
    } else {
      toast.add({ title: result.error ?? 'Gagal menambahkan produk', color: 'red' })
    }
  }
}

async function handleDeleteConfirm(): Promise<void> {
  if (!selectedProduct.value) return
  const result = await deleteProduct(selectedProduct.value.id)
  if (result.success) {
    toast.add({ title: 'Produk berhasil dihapus', color: 'green' })
    if (products.value.length === 1 && currentPage.value > 1) {
      currentPage.value -= 1
    }
    await loadProducts()
  } else {
    toast.add({ title: 'Gagal menghapus produk', color: 'red' })
  }
  selectedProduct.value = null
}

function handleDeleteCancel(): void {
  selectedProduct.value = null
}

function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

onMounted(() => {
  loadProducts()
})

onUnmounted(() => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
})
</script>
