<template>
  <!-- Requirements: 6.7, 6.9 -->
  <UModal
    :model-value="modelValue"
    data-testid="delete-confirm-modal"
    :ui="{ container: 'items-center' }"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <UCard>
      <!-- Header -->
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-gray-900">
            Konfirmasi Hapus
          </h3>
          <UButton
            color="gray"
            variant="ghost"
            icon="i-heroicons-x-mark"
            size="sm"
            @click="handleCancel"
          />
        </div>
      </template>

      <!-- Body -->
      <div class="flex items-start gap-3">
        <div class="flex-shrink-0 mt-0.5">
          <UIcon
            name="i-heroicons-exclamation-triangle"
            class="w-6 h-6 text-red-500"
          />
        </div>
        <div>
          <p class="text-sm text-gray-700">
            Apakah Anda yakin ingin menghapus produk ini?
          </p>
          <p
            v-if="productName"
            class="mt-1 text-sm font-medium text-gray-900"
          >
            "{{ productName }}"
          </p>
          <p class="mt-2 text-xs text-gray-500">
            Tindakan ini tidak dapat dibatalkan.
          </p>
        </div>
      </div>

      <!-- Footer -->
      <template #footer>
        <div class="flex justify-end gap-3">
          <UButton
            data-testid="cancel-delete-btn"
            color="gray"
            variant="outline"
            @click="handleCancel"
          >
            Batal
          </UButton>
          <UButton
            data-testid="confirm-delete-btn"
            color="red"
            @click="handleConfirm"
          >
            Hapus
          </UButton>
        </div>
      </template>
    </UCard>
  </UModal>
</template>

<script setup lang="ts">
// Requirements: 6.7, 6.9

// ── Props & Emits ────────────────────────────────────────────────────────────

interface Props {
  modelValue: boolean
  productName?: string
}

withDefaults(defineProps<Props>(), {
  productName: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  confirm: []
  cancel: []
}>()

// ── Methods ──────────────────────────────────────────────────────────────────

function handleConfirm(): void {
  emit('confirm')
  emit('update:modelValue', false)
}

function handleCancel(): void {
  emit('cancel')
  emit('update:modelValue', false)
}
</script>
