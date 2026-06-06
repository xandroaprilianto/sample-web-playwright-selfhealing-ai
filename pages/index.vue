<script setup lang="ts">
/**
 * Root index page.
 * Redirects the user to /dashboard if logged in, or /login if not.
 */
definePageMeta({
  middleware: 'auth'
})

// Since the auth middleware is applied, it will handle the redirection.
// If the user lands here, we should proactively push them to /dashboard
// just in case, as / is not in the PROTECTED_ROUTES list in the middleware.
onMounted(() => {
  navigateTo('/dashboard')
})
</script>

<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-50">
    <div class="text-center">
      <UIcon name="i-heroicons-arrow-path" class="w-10 h-10 animate-spin text-primary-600 mx-auto" />
      <p class="mt-4 text-sm text-gray-500">Redirecting...</p>
    </div>
  </div>
</template>
