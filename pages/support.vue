<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <AppNavbar />

    <main class="flex-1 py-12 px-6">
      <div class="support-form-wrapper-v1 max-w-2xl mx-auto">
        <div class="header-v1-support mb-8">
          <h1 class="text-2xl font-bold text-gray-900">Bantuan & Dukungan</h1>
          <p class="mt-2 text-gray-500">
            Hubungi tim dukungan kami jika Anda memiliki kendala atau pertanyaan.
          </p>
        </div>

        <div class="form-container-box-v1">
          <UCard>
            <form class="space-y-6" @submit.prevent="handleSubmit">
              <div class="input-row-v1-wrap">
                <div class="field-item">
                  <UFormGroup label="Nama" required>
                    <div class="input-inner-wrap">
                      <UInput
                        v-model="form.name"
                        placeholder="Nama Lengkap"
                        disabled
                      />
                    </div>
                  </UFormGroup>
                </div>
              </div>

              <div class="input-row-v1-wrap">
                <div class="field-item">
                  <UFormGroup label="Email" required>
                    <UInput
                      v-model="form.email"
                      type="email"
                      placeholder="Email Anda"
                      disabled
                    />
                  </UFormGroup>
                </div>
              </div>

              <div class="grid-layout-v1 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="field-item">
                  <UFormGroup label="Subjek" required>
                    <div class="field-inner">
                      <USelect
                        v-model="form.subject"
                        :options="subjectOptions"
                        placeholder="Pilih Subjek"
                      />
                    </div>
                  </UFormGroup>
                </div>

                <div class="field-item">
                  <UFormGroup label="Prioritas" required>
                    <div class="radio-wrap flex gap-4">
                      <URadio
                        v-for="opt in priorityOptions"
                        :key="opt.value"
                        v-model="form.priority"
                        v-bind="opt"
                      />
                    </div>
                  </UFormGroup>
                </div>

                <div class="field-item md:col-span-2">
                  <UFormGroup label="Pesan" required>
                    <div class="textarea-wrap">
                      <UTextarea
                        v-model="form.message"
                        placeholder="Tulis pesan Anda di sini (minimal 20 karakter)..."
                        :rows="5"
                      />
                    </div>
                  </UFormGroup>
                </div>
              </div>

              <div class="btn-group flex items-center gap-4">
                <UButton
                  type="submit"
                  color="primary"
                  :loading="loading"
                >
                  Kirim Pesan
                </UButton>
                <UButton
                  variant="ghost"
                  color="gray"
                  @click="handleReset"
                >
                  Reset
                </UButton>
              </div>

              <div v-if="successMessage" class="p-4 bg-green-50 text-green-700 rounded-lg text-sm border border-green-200">
                {{ successMessage }}
              </div>
              <div v-if="serverError" class="p-4 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200">
                {{ serverError }}
              </div>
            </form>
          </UCard>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '~/composables/useAuth'

definePageMeta({ middleware: 'auth' })

const { currentUser } = useAuth()
const toast = useToast()

const subjectOptions = [
  { label: 'Technical Issue', value: 'Technical Issue' },
  { label: 'Billing', value: 'Billing' },
  { label: 'General Inquiry', value: 'General Inquiry' },
]

const priorityOptions = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
]

const form = reactive({
  name: currentUser.value?.name ?? '',
  email: currentUser.value?.email ?? '',
  subject: '',
  priority: 'low' as 'low' | 'medium' | 'high',
  message: '',
})

const loading = ref(false)
const serverError = ref('')
const successMessage = ref('')

watch(() => currentUser.value, (u) => {
  if (u) {
    form.name = u.name
    form.email = u.email
  }
}, { immediate: true })

async function handleSubmit() {
  successMessage.value = ''
  serverError.value = ''

  if (!form.subject || !form.priority || !form.message) {
    serverError.value = 'Semua field wajib diisi'
    return
  }

  if (form.message.length < 20) {
    serverError.value = 'Pesan minimal 20 karakter'
    return
  }

  loading.value = true
  try {
    const res = await $fetch<any>('/api/support', {
      method: 'POST',
      body: {
        ...form,
        userId: currentUser.value?.id,
      },
    })

    if (res.success) {
      successMessage.value = 'Pesan Anda telah berhasil dikirim. Terima kasih!'
      toast.add({ title: 'Pesan Terkirim', color: 'green' })
      form.subject = ''
      form.message = ''
      form.priority = 'low'
    } else {
      serverError.value = res.error ?? 'Gagal mengirim pesan'
    }
  } catch (e: any) {
    serverError.value = 'Terjadi kesalahan sistem'
  } finally {
    loading.value = false
  }
}

function handleReset() {
  form.subject = ''
  form.message = ''
  form.priority = 'low'
  serverError.value = ''
  successMessage.value = ''
}
</script>
