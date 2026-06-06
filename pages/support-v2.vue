<template>
  <div data-testid="support-page" class="min-h-screen bg-[#0a0a0c] text-[#e1e1e6] flex flex-col">
    <AppNavbar class="!bg-[#121214] !border-[#202024]" />

    <main class="flex-1 flex items-center justify-center px-6 py-12 relative overflow-hidden">
      <!-- Background Ambient Glow -->
      <div class="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[100px]"></div>
      <div class="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px]"></div>

      <div class="w-full max-w-xl relative z-10">
        <div class="text-center mb-10">
          <h1 class="text-5xl font-black mb-3 tracking-tight">Need Assistance?</h1>
          <p class="text-slate-500 font-medium">Our neural network and support team are at your service.</p>
        </div>

        <div class="bg-[#121214]/80 backdrop-blur-2xl border border-[#202024] p-10 rounded-[2rem] shadow-2xl">
          <form data-testid="support-form" class="space-y-8" @submit.prevent="handleSubmit">
            <!-- Unified Identity Block -->
            <div class="flex flex-col gap-6">
              <div class="relative group">
                <p class="text-[10px] font-bold text-slate-500 mb-1 ml-1 uppercase tracking-widest">Operator Identity</p>
                <div class="flex items-center gap-4 p-4 bg-[#0a0a0c] border border-[#202024] rounded-2xl group-focus-within:border-purple-500/50 transition-colors">
                  <div class="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                    {{ currentUser?.name?.charAt(0) }}
                  </div>
                  <div class="flex-1">
                    <p data-testid="name-display" class="font-bold text-white leading-tight">{{ currentUser?.name }}</p>
                    <p data-testid="email-display" class="text-sm text-slate-500 leading-tight">{{ currentUser?.email }}</p>
                  </div>
                </div>
                <!-- Hidden inputs for name and email to satisfy form logic if needed, but UI is different -->
                <input type="hidden" v-model="form.name" data-testid="name-input">
                <input type="hidden" v-model="form.email" data-testid="email-input">
              </div>

              <!-- Subject & Priority in a modern split row -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="space-y-2">
                  <label class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Case Type</label>
                  <USelect
                    v-model="form.subject"
                    data-testid="subject-select"
                    :options="subjectOptions"
                    size="xl"
                    variant="none"
                    class="bg-[#0a0a0c] border border-[#202024] rounded-2xl focus:ring-1 focus:ring-purple-500/50"
                  />
                  <p v-if="errors.subject" class="text-xs text-rose-500 ml-1">{{ errors.subject }}</p>
                </div>

                <div class="space-y-2">
                  <label class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Urgency</label>
                  <div class="flex bg-[#0a0a0c] p-1 border border-[#202024] rounded-2xl">
                    <button
                      v-for="opt in priorityOptions"
                      :key="opt.value"
                      type="button"
                      :data-testid="`priority-${opt.value}`"
                      class="flex-1 py-2 text-xs font-bold rounded-xl transition-all"
                      :class="form.priority === opt.value ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'"
                      @click="form.priority = opt.value"
                    >
                      {{ opt.label }}
                    </button>
                  </div>
                </div>
              </div>

              <!-- Message -->
              <div class="space-y-2">
                <label class="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Transmission Details</label>
                <UTextarea
                  v-model="form.message"
                  data-testid="message-textarea"
                  placeholder="Describe your request..."
                  size="xl"
                  variant="none"
                  :rows="4"
                  class="bg-[#0a0a0c] border border-[#202024] rounded-2xl focus:ring-1 focus:ring-purple-500/50 resize-none"
                />
                <p v-if="errors.message" class="text-xs text-rose-500 ml-1">{{ errors.message }}</p>
              </div>
            </div>

            <!-- Feedback -->
            <transition name="pop">
              <div v-if="successMessage" data-testid="success-message" class="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex gap-3 text-emerald-400">
                <UIcon name="i-heroicons-check-badge" class="w-6 h-6 flex-shrink-0" />
                <p class="text-sm font-medium">{{ successMessage }}</p>
              </div>
              <div v-else-if="serverError" class="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex gap-3 text-rose-400">
                <UIcon name="i-heroicons-bug-ant" class="w-6 h-6 flex-shrink-0" />
                <p class="text-sm font-medium">{{ serverError }}</p>
              </div>
            </transition>

            <div class="flex items-center gap-4">
              <UButton
                data-testid="submit-btn"
                type="submit"
                size="xl"
                block
                class="rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 border-none transition-all duration-300"
                :loading="loading"
              >
                Dispatch Signal
              </UButton>
              
              <UButton
                data-testid="reset-btn"
                variant="ghost"
                color="gray"
                class="rounded-2xl border border-[#202024] hover:bg-[#202024]"
                @click="handleReset"
              >
                Clear
              </UButton>
            </div>
          </form>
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
  { label: 'General Inquiry', value: 'General Inquiry' }
]

const priorityOptions = [
  { label: 'LOW', value: 'low' },
  { label: 'MED', value: 'medium' },
  { label: 'HIGH', value: 'high' }
]

const form = reactive({
  name: currentUser.value?.name ?? '',
  email: currentUser.value?.email ?? '',
  subject: '',
  priority: 'low' as any,
  message: ''
})

const errors = reactive({ subject: '', message: '' })
const loading = ref(false); const serverError = ref(''); const successMessage = ref('')

watch(() => currentUser.value, (u) => { if(u) { form.name = u.name; form.email = u.email } }, { immediate: true })

function validate() {
  let ok = true; errors.subject = ''; errors.message = ''
  if (!form.subject) { errors.subject = 'Subject required'; ok = false }
  if (form.message.length < 20) { errors.message = 'Detail must be > 20 chars'; ok = false }
  return ok
}

async function handleSubmit() {
  successMessage.value = ''; serverError.value = ''
  if (!validate()) return
  loading.value = true
  try {
    const res = await $fetch<any>('/api/support', { method: 'POST', body: { ...form, userId: currentUser.value?.id } })
    if (res.success) {
      successMessage.value = 'Neural link established. Your signal was received.'
      toast.add({ title: 'Signal Dispatched', color: 'green' })
      form.subject = ''; form.message = ''
    } else serverError.value = res.error ?? 'Transmission failed'
  } catch (e: any) { serverError.value = 'Nexus system error' }
  finally { loading.value = false }
}

function handleReset() {
  form.subject = ''; form.message = ''; form.priority = 'low'
  errors.subject = ''; errors.message = ''; serverError.value = ''; successMessage.value = ''
}
</script>

<style scoped>
.pop-enter-active { animation: pop-in 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
@keyframes pop-in {
  0% { transform: scale(0.9); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}
</style>
