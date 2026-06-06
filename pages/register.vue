<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 px-4">
    <UCard class="w-full max-w-md">
      <!-- Card header -->
      <template #header>
        <div class="text-center">
          <h1 class="text-2xl font-bold text-gray-900">Daftar Akun</h1>
          <p class="mt-1 text-sm text-gray-500">Buat akun baru untuk mulai menggunakan aplikasi</p>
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

      <!-- Register form -->
      <form
        data-testid="register-form"
        class="space-y-4"
        @submit.prevent="handleSubmit"
      >
        <!-- Name field -->
        <UFormGroup
          label="Nama Lengkap"
          :error="nameError"
          required
        >
          <UInput
            v-model="name"
            data-testid="name-input"
            type="text"
            placeholder="Nama lengkap Anda"
            autocomplete="name"
            :color="nameError ? 'red' : 'white'"
            @blur="validateName"
          />
        </UFormGroup>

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
            placeholder="Minimal 8 karakter"
            autocomplete="new-password"
            :color="passwordError ? 'red' : 'white'"
            @blur="validatePassword"
          />
        </UFormGroup>

        <!-- Confirm password field -->
        <UFormGroup
          label="Konfirmasi Password"
          :error="confirmPasswordError"
          required
        >
          <UInput
            v-model="confirmPassword"
            data-testid="confirm-password-input"
            type="password"
            placeholder="Ulangi password Anda"
            autocomplete="new-password"
            :color="confirmPasswordError ? 'red' : 'white'"
            @blur="validateConfirmPassword"
          />
        </UFormGroup>

        <!-- Submit button -->
        <UButton
          data-testid="register-btn"
          type="submit"
          block
          :loading="loading"
          :disabled="loading"
        >
          Daftar
        </UButton>
      </form>

      <!-- Card footer: link to login -->
      <template #footer>
        <p class="text-center text-sm text-gray-600">
          Sudah punya akun?
          <NuxtLink
            to="/login"
            data-testid="login-link"
            class="font-medium text-primary-600 hover:text-primary-700 hover:underline"
          >
            Masuk sekarang
          </NuxtLink>
        </p>
      </template>
    </UCard>
  </div>
</template>

<script setup lang="ts">
// Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.8
// Auth middleware will redirect to /dashboard if already logged in (Requirement 1.8)
import { useAuth } from '~/composables/useAuth'

definePageMeta({ middleware: 'auth' })

const { register } = useAuth()

// Form state
const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)

// Error state
const nameError = ref('')
const emailError = ref('')
const passwordError = ref('')
const confirmPasswordError = ref('')
const serverError = ref('')

// ── Client-side validation ────────────────────────────────────────────────

function validateName(): boolean {
  if (!name.value.trim()) {
    nameError.value = 'Nama tidak boleh kosong'
    return false
  }
  nameError.value = ''
  return true
}

function validateEmail(): boolean {
  const val = email.value.trim()
  if (!val) {
    emailError.value = 'Email tidak boleh kosong'
    return false
  }
  // Requirement 2.3: must contain @ and a domain part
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

function validatePassword(): boolean {
  if (!password.value) {
    passwordError.value = 'Password tidak boleh kosong'
    return false
  }
  // Requirement 2.4: minimum 8 characters
  if (password.value.length < 8) {
    passwordError.value = 'Password minimal 8 karakter'
    return false
  }
  passwordError.value = ''
  // Re-validate confirm password if it was already touched
  if (confirmPassword.value) {
    validateConfirmPassword()
  }
  return true
}

function validateConfirmPassword(): boolean {
  if (!confirmPassword.value) {
    confirmPasswordError.value = 'Konfirmasi password tidak boleh kosong'
    return false
  }
  // Requirement 2.5: must match password
  if (confirmPassword.value !== password.value) {
    confirmPasswordError.value = 'Konfirmasi password tidak cocok'
    return false
  }
  confirmPasswordError.value = ''
  return true
}

function validateForm(): boolean {
  const nameValid = validateName()
  const emailValid = validateEmail()
  const passwordValid = validatePassword()
  const confirmValid = validateConfirmPassword()
  return nameValid && emailValid && passwordValid && confirmValid
}

// ── Form submission ───────────────────────────────────────────────────────

async function handleSubmit(): Promise<void> {
  // Clear previous server error
  serverError.value = ''

  // Run client-side validation first (Requirement 2.2)
  if (!validateForm()) return

  loading.value = true
  try {
    const result = await register({
      name: name.value.trim(),
      email: email.value.trim(),
      password: password.value,
      confirmPassword: confirmPassword.value,
    })

    if (result.success) {
      // Redirect to dashboard on successful registration (Requirement 2.7)
      await navigateTo('/dashboard')
    } else {
      // Show server error above the form (Requirement 2.6)
      serverError.value = result.error ?? 'Registrasi gagal, coba lagi'
    }
  } finally {
    loading.value = false
  }
}
</script>
