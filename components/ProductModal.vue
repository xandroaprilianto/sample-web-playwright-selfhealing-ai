<template>
  <!-- Requirements: 6.1, 6.2, 6.3, 6.5 -->
  <UModal
    :model-value="modelValue"
    data-testid="product-modal"
    :ui="{ container: 'items-center' }"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <UCard>
      <!-- Header -->
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-gray-900">
            {{ isEditMode ? 'Edit Produk' : 'Tambah Produk' }}
          </h3>
          <UButton
            color="gray"
            variant="ghost"
            icon="i-heroicons-x-mark"
            size="sm"
            @click="handleClose"
          />
        </div>
      </template>

      <!-- Form -->
      <form
        data-testid="product-form"
        class="space-y-4"
        @submit.prevent="handleSubmit"
      >
        <!-- Global error -->
        <UAlert
          v-if="globalError"
          color="red"
          variant="soft"
          :description="globalError"
          icon="i-heroicons-exclamation-circle"
        />

        <!-- Nama -->
        <UFormGroup
          label="Nama"
          required
          :error="errors.name"
        >
          <UInput
            v-model="form.name"
            data-testid="name-input"
            placeholder="Nama produk"
            :color="errors.name ? 'red' : 'white'"
            @input="clearError('name')"
          />
        </UFormGroup>

        <!-- Kategori -->
        <UFormGroup
          label="Kategori"
          required
          :error="errors.category"
        >
          <USelect
            v-model="form.category"
            data-testid="category-input"
            :options="categoryOptions"
            placeholder="Pilih kategori"
            :color="errors.category ? 'red' : 'white'"
            @change="clearError('category')"
          />
        </UFormGroup>

        <!-- Harga -->
        <UFormGroup
          label="Harga"
          required
          :error="errors.price"
        >
          <UInput
            v-model.number="form.price"
            data-testid="price-input"
            type="number"
            placeholder="0"
            :min="0"
            :color="errors.price ? 'red' : 'white'"
            @input="clearError('price')"
          />
        </UFormGroup>

        <!-- Stok -->
        <UFormGroup
          label="Stok"
          required
          :error="errors.stock"
        >
          <UInput
            v-model.number="form.stock"
            data-testid="stock-input"
            type="number"
            placeholder="0"
            :min="0"
            :color="errors.stock ? 'red' : 'white'"
            @input="clearError('stock')"
          />
        </UFormGroup>

        <!-- Deskripsi -->
        <UFormGroup
          label="Deskripsi"
          :error="errors.description"
        >
          <UTextarea
            v-model="form.description"
            data-testid="description-input"
            placeholder="Deskripsi produk (opsional)"
            :rows="3"
          />
        </UFormGroup>
      </form>

      <!-- Footer -->
      <template #footer>
        <div class="flex justify-end gap-3">
          <UButton
            color="gray"
            variant="outline"
            @click="handleClose"
          >
            Batal
          </UButton>
          <UButton
            data-testid="save-product-btn"
            color="primary"
            :loading="saving"
            @click="handleSubmit"
          >
            Simpan
          </UButton>
        </div>
      </template>
    </UCard>
  </UModal>
</template>

<script setup lang="ts">
// Requirements: 6.1, 6.2, 6.3, 6.5
import type { Product } from '~/types'

// ── Props & Emits ────────────────────────────────────────────────────────────

interface Props {
  modelValue: boolean
  product?: Product | null
}

const props = withDefaults(defineProps<Props>(), {
  product: null,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  saved: [data: ProductFormData]
}>()

// ── Types ────────────────────────────────────────────────────────────────────

interface ProductFormData {
  name: string
  category: string
  price: number
  stock: number
  description?: string
}

interface FormErrors {
  name?: string
  category?: string
  price?: string
  stock?: string
  description?: string
}

// ── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = ['Electronics', 'Clothing', 'Food', 'Books', 'Sports'] as const

const categoryOptions = CATEGORIES.map((c) => ({ label: c, value: c }))

// ── State ────────────────────────────────────────────────────────────────────

const saving = ref(false)
const globalError = ref<string | null>(null)
const errors = ref<FormErrors>({})

const form = ref<ProductFormData>({
  name: '',
  category: '',
  price: 0,
  stock: 0,
  description: '',
})

// ── Computed ─────────────────────────────────────────────────────────────────

const isEditMode = computed(() => !!props.product)

// ── Watchers ─────────────────────────────────────────────────────────────────

// Pre-fill form when modal opens in edit mode, or reset when opening in add mode
watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      resetForm()
    }
  },
)

// Also react to product prop changes while modal is open
watch(
  () => props.product,
  (product) => {
    if (props.modelValue) {
      resetForm(product)
    }
  },
)

// ── Methods ──────────────────────────────────────────────────────────────────

function resetForm(product?: Product | null): void {
  const source = product ?? props.product

  if (source) {
    form.value = {
      name: source.name,
      category: source.category,
      price: source.price,
      stock: source.stock,
      description: source.description ?? '',
    }
  } else {
    form.value = {
      name: '',
      category: '',
      price: 0,
      stock: 0,
      description: '',
    }
  }

  errors.value = {}
  globalError.value = null
}

function clearError(field: keyof FormErrors): void {
  errors.value[field] = undefined
  globalError.value = null
}

/**
 * Client-side validation.
 * Requirements: 6.2 (required fields), 6.3 (no negative values)
 */
function validate(): boolean {
  const newErrors: FormErrors = {}

  // Required fields
  if (!form.value.name.trim()) {
    newErrors.name = 'Nama wajib diisi'
  }

  if (!form.value.category) {
    newErrors.category = 'Kategori wajib diisi'
  }

  if (form.value.price === null || form.value.price === undefined || form.value.price === ('' as unknown as number)) {
    newErrors.price = 'Harga wajib diisi'
  } else if (form.value.price < 0) {
    newErrors.price = 'Nilai tidak boleh negatif'
  }

  if (form.value.stock === null || form.value.stock === undefined || form.value.stock === ('' as unknown as number)) {
    newErrors.stock = 'Stok wajib diisi'
  } else if (form.value.stock < 0) {
    newErrors.stock = 'Nilai tidak boleh negatif'
  }

  errors.value = newErrors
  return Object.keys(newErrors).length === 0
}

async function handleSubmit(): Promise<void> {
  globalError.value = null

  if (!validate()) return

  saving.value = true

  try {
    const payload: ProductFormData = {
      name: form.value.name.trim(),
      category: form.value.category,
      price: Number(form.value.price),
      stock: Number(form.value.stock),
      description: form.value.description?.trim() || undefined,
    }

    emit('saved', payload)
  } finally {
    saving.value = false
  }
}

function handleClose(): void {
  emit('update:modelValue', false)
}
</script>
