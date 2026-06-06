<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 px-4">
    <UCard class="w-full max-w-md">
      <!-- Card header -->
      <template #header>
        <div class="text-center">
          <h1 class="text-2xl font-bold text-gray-900">Masuk</h1>
          <p class="mt-1 text-sm text-gray-500">Masuk ke akun Anda untuk melanjutkan</p>
        </div>
      </template>

      <!-- Server error alert -->
      <div v-if="serverError" class="mb-4">
        <UAlert
          color="red"
          variant="soft"
          icon="i-heroicons-exclamation-circle"
          :description="serverError"
        />
      </div>

      <!-- Login form -->
      <form
        data-testid="login-form"
        class="space-y-4"
        @submit.prevent="handleSubmit"
      >
        <!-- Email field -->
        <UFormGroup
          label="Email"
          :error="emailError"
          required
        >
          <UInput
            v-model="email"
            data-testid="email-input"
            type="email"
            placeholder="admin@example.com"
            autocomplete="email"
            :color="emailError ? 'red' : 'white'"
            @blur="validateEmail"
          />
        </UFormGroup>

        <!-- Password field -->
        <UFormGroup
          label="Password"
          :error="passwordError"
          required
        >
          <UInput
            v-model="password"
            data-testid="password-input"
            type="password"
            placeholder="••••••••"
            autocomplete="current-password"
            :color="passwordError ? 'red' : 'white'"
            @blur="validatePassword"
          />
        </UFormGroup>

        <!-- Forgot password link -->
        <div class="flex justify-end">
          <NuxtLink
            to="/forgot-password"
            data-testid="forgot-password-link"
            class="text-sm text-primary-600 hover:text-primary-700 hover:underline"
          >
            Lupa password?
          </NuxtLink>
        </div>

        <!-- Submit button -->
        <UButton
          data-testid="login-btn"
          type="submit"
          block
          :loading="loading"
          :disabled="loading"
        >
          Masuk
        </UButton>
      </form>

      <!-- Card footer: link to register -->
      <template #footer>
        <p class="text-center text-sm text-gray-600">
          Belum punya akun?
          <NuxtLink
            to="/register"
            data-testid="register-link"
            class="font-medium text-primary-600 hover:text-primary-700 hover:underline"
          >
            Daftar sekarang
          </NuxtLink>
        </p>
      </template>
    </UCard>
  </div>
</template>

<script setup lang="ts">
// Requirements: 1.1, 1.3, 1.4, 1.5, 1.7
// Auth middleware will redirect to /dashboard if already logged in (Requirement 1.8)
import { useAuth } from '~/composables/useAuth'

definePageMeta({ middleware: 'auth' })

const { login } = useAuth()

// Form state
const email = ref('')
const password = ref('')
const loading = ref(false)

// Error state
const emailError = ref('')
const passwordError = ref('')
const serverError = ref('')

// ── Client-side validation ────────────────────────────────────────────────

function validateEmail(): boolean {
  if (!email.value.trim()) {
    emailError.value = 'Email tidak boleh kosong'
    return false
  }
  emailError.value = ''
  return true
}

function validatePassword(): boolean {
  if (!password.value) {
    passwordError.value = 'Password tidak boleh kosong'
    return false
  }
  passwordError.value = ''
  return true
}

function validateForm(): boolean {
  const emailValid = validateEmail()
  const passwordValid = validatePassword()
  return emailValid && passwordValid
}

// ── Form submission ───────────────────────────────────────────────────────

async function handleSubmit(): Promise<void> {
  // Clear previous server error
  serverError.value = ''

  // Run client-side validation first (Requirement 1.3)
  if (!validateForm()) return

  loading.value = true
  try {
    const result = await login(email.value.trim(), password.value)

    if (result.success) {
      // Redirect to dashboard on successful login (Requirement 1.6)
      await navigateTo('/dashboard')
    } else {
      // Show server error inline above the form (Requirements 1.4, 1.5)
      serverError.value = result.error ?? 'Login gagal, coba lagi'
    }
  } finally {
    loading.value = false
  }
}
</script>
