<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 px-4">
    <UCard class="w-full max-w-md">
      <!-- Card header -->
      <template #header>
        <div class="text-center">
          <h1 class="text-2xl font-bold text-gray-900">Lupa Password</h1>
          <p class="mt-1 text-sm text-gray-500">
            Masukkan email Anda dan kami akan mengirimkan instruksi reset password
          </p>
        </div>
      </template>

      <!-- Success message (Requirement 3.4) -->
      <div
        v-if="successMessage"
        data-testid="success-message"
        class="mb-4"
      >
        <UAlert
          color="green"
          variant="soft"
          icon="i-heroicons-check-circle"
          :description="successMessage"
        />
      </div>

      <!-- Server error alert -->
      <div v-if="serverError" class="mb-4">
        <UAlert
          color="red"
          variant="soft"
          icon="i-heroicons-exclamation-circle"
          :description="serverError"
        />
      </div>

      <!-- Forgot password form -->
      <form
        data-testid="forgot-password-form"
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
            placeholder="email@contoh.com"
            autocomplete="email"
            :color="emailError ? 'red' : 'white'"
            @blur="validateEmail"
          />
        </UFormGroup>

        <!-- Submit button -->
        <UButton
          data-testid="submit-btn"
          type="submit"
          block
          :loading="loading"
          :disabled="loading"
        >
          Kirim Instruksi Reset
        </UButton>
      </form>

      <!-- Card footer: link back to login (Requirement 3.5) -->
      <template #footer>
        <p class="text-center text-sm text-gray-600">
          Ingat password Anda?
          <NuxtLink
            to="/login"
            data-testid="login-link"
            class="font-medium text-primary-600 hover:text-primary-700 hover:underline"
          >
            Kembali ke halaman masuk
          </NuxtLink>
        </p>
      </template>
    </UCard>
  </div>
</template>

<script setup lang="ts">
// Requirements: 3.1, 3.2, 3.3, 3.4, 3.5
// Auth middleware will redirect to /dashboard if already logged in
import { useAuth } from '~/composables/useAuth'

definePageMeta({ middleware: 'auth' })

const { forgotPassword } = useAuth()

// Form state
const email = ref('')
const loading = ref(false)

// Error / success state
const emailError = ref('')
const serverError = ref('')
const successMessage = ref('')

// ── Client-side validation ────────────────────────────────────────────────

function validateEmail(): boolean {
  const val = email.value.trim()

  // Requirement 3.2: field must not be empty
  if (!val) {
    emailError.value = 'Email tidak boleh kosong'
    return false
  }

  // Requirement 3.2: must contain @ and a domain part
  const atIndex = val.indexOf('@')
  if (atIndex < 1 || atIndex === val.length - 1) {
    emailError.value = 'Format email tidak valid'
    return false
  }

  const domain = val.slice(atIndex + 1)
  if (!domain.includes('.') || domain.startsWith('.') || domain.endsWith('.')) {
    emailError.value = 'Format email tidak valid'
    return false
  }

  emailError.value = ''
  return true
}

// ── Form submission ───────────────────────────────────────────────────────

async function handleSubmit(): Promise<void> {
  // Clear previous messages
  serverError.value = ''
  successMessage.value = ''

  // Run client-side validation first (Requirement 3.2)
  if (!validateEmail()) return

  loading.value = true
  try {
    const result = await forgotPassword(email.value.trim())

    if (result.success) {
      // Requirement 3.4: show success message, stay on the same page
      successMessage.value = 'Instruksi reset password telah dikirim ke email Anda'
      email.value = ''
      emailError.value = ''
    } else {
      // Requirement 3.3: show server error above the form
      serverError.value = result.error ?? 'Terjadi kesalahan, coba lagi'
    }
  } finally {
    loading.value = false
  }
}
</script>
