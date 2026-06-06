<template>
  <div data-testid="dashboard-page" class="min-h-screen bg-gray-50">
    <!-- Navbar -->
    <AppNavbar />

    <!-- Main content -->
    <main class="max-w-7xl mx-auto px-6 py-8">
      <!-- Page title -->
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p class="mt-1 text-sm text-gray-500">Ringkasan inventori dan produk terbaru</p>
      </div>

      <!-- Stat cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <!-- Total Produk -->
        <UCard data-testid="stat-total-products" class="relative overflow-hidden">
          <template v-if="pending">
            <USkeleton class="h-4 w-24 mb-3" />
            <USkeleton class="h-8 w-16" />
          </template>
          <template v-else>
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-500">Total Produk</p>
                <p class="mt-1 text-3xl font-bold text-gray-900">
                  {{ stats?.totalProducts ?? 0 }}
                </p>
              </div>
              <div class="p-3 bg-blue-50 rounded-full">
                <UIcon name="i-heroicons-cube" class="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </template>
        </UCard>

        <!-- Total Kategori -->
        <UCard data-testid="stat-total-categories" class="relative overflow-hidden">
          <template v-if="pending">
            <USkeleton class="h-4 w-24 mb-3" />
            <USkeleton class="h-8 w-16" />
          </template>
          <template v-else>
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-500">Total Kategori</p>
                <p class="mt-1 text-3xl font-bold text-gray-900">
                  {{ stats?.totalCategories ?? 0 }}
                </p>
              </div>
              <div class="p-3 bg-green-50 rounded-full">
                <UIcon name="i-heroicons-tag" class="w-6 h-6 text-green-600" />
              </div>
            </div>
          </template>
        </UCard>

        <!-- Produk Stok Rendah -->
        <UCard data-testid="stat-low-stock" class="relative overflow-hidden">
          <template v-if="pending">
            <USkeleton class="h-4 w-24 mb-3" />
            <USkeleton class="h-8 w-16" />
          </template>
          <template v-else>
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-500">Stok Rendah</p>
                <p
                  class="mt-1 text-3xl font-bold"
                  :class="(stats?.lowStockProducts ?? 0) > 0 ? 'text-red-600' : 'text-gray-900'"
                >
                  {{ stats?.lowStockProducts ?? 0 }}
                </p>
              </div>
              <div class="p-3 bg-red-50 rounded-full">
                <UIcon name="i-heroicons-exclamation-triangle" class="w-6 h-6 text-red-600" />
              </div>
            </div>
          </template>
        </UCard>

        <!-- Total Nilai Inventori -->
        <UCard data-testid="stat-total-value" class="relative overflow-hidden">
          <template v-if="pending">
            <USkeleton class="h-4 w-24 mb-3" />
            <USkeleton class="h-8 w-32" />
          </template>
          <template v-else>
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-500">Nilai Inventori</p>
                <p class="mt-1 text-2xl font-bold text-gray-900 break-all">
                  {{ formatRupiah(stats?.totalInventoryValue ?? 0) }}
                </p>
              </div>
              <div class="p-3 bg-yellow-50 rounded-full">
                <UIcon name="i-heroicons-banknotes" class="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </template>
        </UCard>
      </div>

      <!-- Recent Products table -->
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-gray-900">Produk Terbaru</h2>
            <NuxtLink
              to="/products"
              class="text-sm font-medium text-primary-600 hover:text-primary-700 hover:underline"
            >
              Lihat semua
            </NuxtLink>
          </div>
        </template>

        <!-- Loading skeleton for table -->
        <template v-if="pending">
          <div class="space-y-3">
            <USkeleton v-for="i in 5" :key="i" class="h-10 w-full" />
          </div>
        </template>

        <!-- Error state -->
        <template v-else-if="error">
          <div class="py-8 text-center">
            <UIcon name="i-heroicons-exclamation-circle" class="w-10 h-10 text-red-400 mx-auto mb-2" />
            <p class="text-sm text-gray-500">Gagal memuat data. Coba muat ulang halaman.</p>
          </div>
        </template>

        <!-- Table -->
        <template v-else>
          <div data-testid="recent-products-table" class="overflow-x-auto">
            <table class="w-full text-sm text-left">
              <thead>
                <tr class="border-b border-gray-200">
                  <th class="py-3 px-4 font-semibold text-gray-600">Nama</th>
                  <th class="py-3 px-4 font-semibold text-gray-600">Kategori</th>
                  <th class="py-3 px-4 font-semibold text-gray-600">Harga</th>
                  <th class="py-3 px-4 font-semibold text-gray-600">Stok</th>
                </tr>
              </thead>
              <tbody>
                <template v-if="stats?.recentProducts?.length">
                  <tr
                    v-for="product in stats.recentProducts"
                    :key="product.id"
                    class="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td class="py-3 px-4 font-medium text-gray-900">{{ product.name }}</td>
                    <td class="py-3 px-4">
                      <UBadge color="gray" variant="soft" size="sm">
                        {{ product.category }}
                      </UBadge>
                    </td>
                    <td class="py-3 px-4 text-gray-700">{{ formatRupiah(product.price) }}</td>
                    <td class="py-3 px-4">
                      <span
                        :class="product.stock < 5 ? 'text-red-600 font-semibold' : 'text-gray-700'"
                      >
                        {{ product.stock }}
                      </span>
                    </td>
                  </tr>
                </template>
                <template v-else>
                  <tr>
                    <td colspan="4" class="py-8 text-center text-sm text-gray-500">
                      Belum ada produk
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>
        </template>
      </UCard>
    </main>
  </div>
</template>

<script setup lang="ts">
// Requirements: 4.1, 4.2, 4.3, 4.4, 4.6, 9.3
import type { Product } from '~/types'

definePageMeta({ middleware: 'auth' })

interface DashboardStats {
  totalProducts: number
  totalCategories: number
  lowStockProducts: number
  totalInventoryValue: number
  recentProducts: Product[]
}

// Fetch dashboard stats from the API
const { data: stats, pending, error } = await useFetch<DashboardStats>('/api/dashboard/stats')

// Format number as Indonesian Rupiah
function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}
</script>
