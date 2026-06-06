<template>
  <nav
    
    class="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200 shadow-sm"
  >
    <!-- Left: App name/logo -->
    <div class="flex items-center gap-2">
      <NuxtLink to="/dashboard" class="text-lg font-bold text-primary-600 hover:text-primary-700">
        Practice Site
      </NuxtLink>
    </div>

    <!-- Middle: Navigation links -->
    <div class="flex items-center gap-6">
      <NuxtLink
        to="/products"
        class="text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors"
        active-class="text-primary-600 font-semibold"
      >
        Produk
      </NuxtLink>
      <NuxtLink
        to="/support"
        class="text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors"
        active-class="text-primary-600 font-semibold"
      >
        Support
      </NuxtLink>

      <!-- V2 Pages Dropdown -->
      <UDropdown :items="v2Items" :popper="{ placement: 'bottom-start' }">
        <UButton
          color="gray"
          variant="ghost"
          label="Test V2"
          trailing-icon="i-heroicons-chevron-down"
          size="sm"
        />
      </UDropdown>
    </div>

    <!-- Right: User name + Logout button -->
    <div class="flex items-center gap-4">
      <span
        
        class="text-sm font-medium text-gray-700"
      >
        {{ currentUser?.name }}
      </span>
      <UButton
        
        color="gray"
        variant="outline"
        size="sm"
        icon="i-heroicons-arrow-right-on-rectangle"
        @click="handleLogout"
      >
        Logout
      </UButton>
    </div>
  </nav>
</template>

<script setup lang="ts">
// Requirements: 4.4, 4.5, 4.6
import { useAuth } from '~/composables/useAuth'

const { currentUser, logout } = useAuth()

const v2Items = [
  [{
    label: 'Version 2 (Self-Healing)',
    disabled: true
  }],
  [{
    label: 'Products V2',
    icon: 'i-heroicons-squares-plus',
    click: () => navigateTo('/products-v2')
  }, {
    label: 'Support V2',
    icon: 'i-heroicons-chat-bubble-left-right',
    click: () => navigateTo('/support-v2')
  }]
]

async function handleLogout(): Promise<void> {
  logout()
  await navigateTo('/login')
}
</script>
