<template>
  <div data-testid="products-page" class="min-h-screen bg-slate-950 text-slate-200 selection:bg-cyan-500/30">
    <!-- Navbar (V1 Navbar used for now, styled dark via global or local overrides if needed) -->
    <AppNavbar class="!bg-slate-900 !border-slate-800 !text-slate-100" />

    <!-- Main content -->
    <main class="max-w-7xl mx-auto px-6 py-12">
      <!-- Cyberpunk Header -->
      <div class="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div class="text-center md:text-left">
          <h1 class="text-4xl font-black uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500">
            Nexus Catalog
          </h1>
          <p class="mt-2 text-slate-400 font-mono text-sm">SYSTEM_ID: PRODUCT_MANAGEMENT_V2</p>
        </div>
        
        <UButton
          data-testid="add-product-btn"
          size="xl"
          class="bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 border-none shadow-[0_0_15px_rgba(6,182,212,0.4)]"
          icon="i-heroicons-plus-circle"
          @click="openAddModal"
        >
          Initialize New Asset
        </UButton>
      </div>

      <!-- Futuristic Search Bar -->
      <div class="mb-10 p-6 bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl">
        <div class="flex flex-col lg:flex-row gap-6">

          <div class="flex-1 relative group">
            <div class="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-fuchsia-500 rounded-xl blur opacity-10 group-focus-within:opacity-30 transition duration-500"></div>
            <UInput
              v-model="dummySearchQuery"
              data-testid="dummy-search-input"
              color="gray"
              variant="none"
              size="xl"
              class="relative bg-slate-900 border-slate-700 focus:border-cyan-500 placeholder-slate-500"
              placeholder="Search assets..."
              icon="i-heroicons-cpu-chip"
              @input="onDummySearchInput"
            />
          </div>

          <div class="flex-1 relative group">
            <div class="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-fuchsia-500 rounded-xl blur opacity-10 group-focus-within:opacity-30 transition duration-500"></div>
            <UInput
              v-model="searchQuery"
              data-testid="search-input"
              color="gray"
              variant="none"
              size="xl"
              class="relative bg-slate-900 border-slate-700 focus:border-cyan-500 placeholder-slate-500"
              placeholder="Search Products..."
              icon="i-heroicons-cpu-chip"
              @input="onSearchInput"
            />
          </div>  

          <div class="lg:w-72">
            <USelect
              v-model="selectedCategory"
              data-testid="category-filter"
              size="xl"
              class="bg-slate-900 border-slate-700 text-slate-300"
              :options="categoryOptions"
              @change="onCategoryChange"
            />
          </div>
        </div>
      </div>

      <!-- Content Area -->
      <div class="relative">
        <template v-if="loading">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            <div v-for="i in 8" :key="i" class="p-4 bg-slate-900/50 border border-slate-800 rounded-3xl animate-pulse">
              <div class="aspect-square bg-slate-800 rounded-2xl mb-4"></div>
              <div class="h-6 bg-slate-800 rounded-lg mb-2"></div>
              <div class="h-4 bg-slate-800 rounded-lg w-1/2"></div>
            </div>
          </div>
        </template>

        <template v-else-if="products.length === 0">
          <div class="py-24 text-center bg-slate-900/30 border-2 border-dashed border-slate-800 rounded-3xl">
            <UIcon name="i-heroicons-signal-slash" class="w-20 h-20 text-slate-700 mx-auto mb-6" />
            <h3 class="text-xl font-bold text-slate-300">NO DATA STREAM FOUND</h3>
            <p class="text-slate-500 mt-2 font-mono">Current filters returned null results.</p>
            <UButton v-if="searchQuery || selectedCategory" variant="ghost" color="cyan" class="mt-6" @click="clearFilters">
              Reset Signal
            </UButton>
          </div>
        </template>

        <template v-else>
          <!-- Sort Controls (Minimalist) -->
          <div class="flex items-center gap-4 mb-6 px-2 font-mono text-xs uppercase tracking-widest text-slate-500">
            <span>Sort by:</span>
            <button 
              class="hover:text-cyan-400 transition-colors"
              :class="sortBy === 'name' ? 'text-cyan-400' : ''"
              @click="toggleSort('name')"
            >
              Label {{ sortBy === 'name' ? (sortOrder === 'asc' ? '↑' : '↓') : '' }}
            </button>
            <button 
              class="hover:text-cyan-400 transition-colors"
              :class="sortBy === 'price' ? 'text-cyan-400' : ''"
              @click="toggleSort('price')"
            >
              Value {{ sortBy === 'price' ? (sortOrder === 'asc' ? '↑' : '↓') : '' }}
            </button>
          </div>

          <!-- The Grid Layout (Different from V1 table) -->
          <div data-testid="products-table" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            <div
              v-for="product in products"
              :key="product.id"
              class="group relative bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden hover:border-cyan-500/50 transition-all duration-300 hover:-translate-y-2 shadow-xl hover:shadow-cyan-500/10"
            >
              <!-- Card Header / Category -->
              <div class="absolute top-4 left-4 z-10">
                <span class="px-3 py-1 bg-slate-950/80 backdrop-blur rounded-full text-[10px] font-black uppercase tracking-widest text-cyan-400 border border-cyan-500/30">
                  {{ product.category }}
                </span>
              </div>

              <!-- Placeholder Visual -->
              <div class="aspect-video bg-gradient-to-br from-slate-800 to-slate-950 flex items-center justify-center overflow-hidden">
                <UIcon :name="getIconForCategory(product.category)" class="w-16 h-16 text-slate-800 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500" />
              </div>

              <!-- Card Body -->
              <div class="p-6">
                <h3 class="text-xl font-bold text-white mb-1 truncate">{{ product.name }}</h3>
                <p class="text-2xl font-black text-cyan-400 mb-4">{{ formatRupiah(product.price) }}</p>
                
                <div class="flex items-center justify-between mt-auto pt-4 border-t border-slate-800">
                  <div class="flex items-center gap-2">
                    <div :class="product.stock < 5 ? 'bg-rose-500' : 'bg-emerald-500'" class="w-2 h-2 rounded-full animate-pulse"></div>
                    <span class="font-mono text-sm text-slate-400">Stock: {{ product.stock }}</span>
                  </div>
                  
                  <div class="flex gap-2">
                    <UButton
                      :data-testid="`edit-btn-${product.id}`"
                      icon="i-heroicons-pencil-square"
                      size="sm"
                      variant="ghost"
                      color="cyan"
                      @click="openEditModal(product)"
                    />
                    <UButton
                      :data-testid="`delete-btn-${product.id}`"
                      icon="i-heroicons-trash"
                      size="sm"
                      variant="ghost"
                      color="rose"
                      @click="openDeleteModal(product)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Pagination (Futuristic) -->
          <div v-if="totalPages > 1" data-testid="pagination" class="flex flex-col items-center gap-6 mt-16 p-8 bg-slate-900/30 rounded-3xl border border-slate-800/50">
            <div class="flex items-center gap-2">
              <UButton
                color="gray"
                variant="solid"
                icon="i-heroicons-chevron-double-left"
                :disabled="currentPage === 1"
                class="rounded-xl bg-slate-800"
                @click="goToPage(currentPage - 1)"
              />
              
              <div class="flex gap-1">
                <UButton
                  v-for="page in visiblePages"
                  :key="page"
                  :color="page === currentPage ? 'cyan' : 'gray'"
                  :variant="page === currentPage ? 'solid' : 'ghost'"
                  class="w-10 h-10 flex items-center justify-center rounded-xl font-mono"
                  :disabled="page === '...'"
                  @click="page !== '...' ? goToPage(page) : null"
                >
                  {{ page === '...' ? '·' : page }}
                </UButton>
              </div>

              <UButton
                color="gray"
                variant="solid"
                icon="i-heroicons-chevron-double-right"
                :disabled="currentPage === totalPages"
                class="rounded-xl bg-slate-800"
                @click="goToPage(currentPage + 1)"
              />
            </div>
            <p class="text-xs font-mono text-slate-500 uppercase tracking-widest">
              Record {{ paginationStart }}-{{ paginationEnd }} // Total {{ total }}
            </p>
          </div>
        </template>
      </div>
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
// Logic identical to V1 but style is radically different
import type { Product } from '~/types'
import type { ProductQueryParams, ProductPayload } from '~/composables/useProducts'

definePageMeta({ middleware: 'auth' })

const { products, loading, total, fetchProducts, addProduct, updateProduct, deleteProduct } = useProducts()

const PAGE_SIZE = 10
const CATEGORIES = ['Electronics', 'Clothing', 'Food', 'Books', 'Sports'] as const
const categoryOptions = [
  { label: 'ALL_CATEGORIES', value: '' },
  ...CATEGORIES.map((c) => ({ label: c.toUpperCase(), value: c })),
]

const searchQuery = ref('')
const dummySearchQuery = ref('')
const selectedCategory = ref('')
const currentPage = ref(1)
const sortBy = ref<'name' | 'price' | undefined>(undefined)
const sortOrder = ref<'asc' | 'desc'>('asc')
const showProductModal = ref(false)
const showDeleteModal = ref(false)
const selectedProduct = ref<Product | null>(null)
let searchDebounceTimer: any = null
const toast = useToast()

const totalPages = computed(() => Math.ceil(total.value / PAGE_SIZE))
const paginationStart = computed(() => (currentPage.value - 1) * PAGE_SIZE + 1)
const paginationEnd = computed(() => Math.min(currentPage.value * PAGE_SIZE, total.value))

const visiblePages = computed(() => {
  const total = totalPages.value
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages: any[] = [1]
  const cur = currentPage.value
  if (cur > 3) pages.push('...')
  const start = Math.max(2, cur - 1); const end = Math.min(total - 1, cur + 1)
  for (let i = start; i <= end; i++) pages.push(i)
  if (cur < total - 2) pages.push('...')
  pages.push(total)
  return pages
})

function buildParams(): ProductQueryParams {
  const params: any = { page: currentPage.value, pageSize: PAGE_SIZE }
  if (searchQuery.value.trim()) params.search = searchQuery.value.trim()
  if (selectedCategory.value) params.category = selectedCategory.value
  if (sortBy.value) { params.sortBy = sortBy.value; params.sortOrder = sortOrder.value }
  return params
}

async function loadProducts() { await fetchProducts(buildParams()) }

function onSearchInput() {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  searchDebounceTimer = setTimeout(() => { currentPage.value = 1; loadProducts() }, 300)
}

function onDummySearchInput() {
  // Dummy function for testing AI self-healing
  console.log('Anomaly scan triggered: ', dummySearchQuery.value)
}

function onCategoryChange() { currentPage.value = 1; loadProducts() }
function clearFilters() { searchQuery.value = ''; selectedCategory.value = ''; currentPage.value = 1; loadProducts() }
function goToPage(page: number) { if (page < 1 || page > totalPages.value) return; currentPage.value = page; loadProducts() }

function toggleSort(column: 'name' | 'price') {
  if (sortBy.value === column) sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  else { sortBy.value = column; sortOrder.value = 'asc' }
  currentPage.value = 1; loadProducts()
}

function openAddModal() { selectedProduct.value = null; showProductModal.value = true }
function openEditModal(product: Product) { selectedProduct.value = product; showProductModal.value = true }
function openDeleteModal(product: Product) { selectedProduct.value = product; showDeleteModal.value = true }

async function handleProductSaved(data: ProductPayload) {
  const op = selectedProduct.value ? updateProduct(selectedProduct.value.id, data) : addProduct(data)
  const result = await op
  if (result.success) {
    showProductModal.value = false
    toast.add({ title: 'System asset updated successfully', color: 'green' })
    await loadProducts()
  } else toast.add({ title: result.error ?? 'Asset update failed', color: 'red' })
}

async function handleDeleteConfirm() {
  if (!selectedProduct.value) return
  const result = await deleteProduct(selectedProduct.value.id)
  if (result.success) {
    toast.add({ title: 'Asset purged from nexus', color: 'green' })
    if (products.value.length === 1 && currentPage.value > 1) currentPage.value -= 1
    await loadProducts()
  } else toast.add({ title: 'Purge operation failed', color: 'red' })
  selectedProduct.value = null
}

function handleDeleteCancel() { selectedProduct.value = null }
function formatRupiah(value: number) { return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value) }

function getIconForCategory(cat: string) {
  const icons: any = { 'Electronics': 'i-heroicons-bolt', 'Clothing': 'i-heroicons-shopping-bag', 'Food': 'i-heroicons-cake', 'Books': 'i-heroicons-book-open', 'Sports': 'i-heroicons-trophy' }
  return icons[cat] || 'i-heroicons-cube'
}

onMounted(loadProducts)
</script>
