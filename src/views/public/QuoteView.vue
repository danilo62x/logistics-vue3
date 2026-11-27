<template>
  <div class="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('quote.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('quote.subtitle') }}</p>
    </div>

    <div class="mt-10 grid gap-6 md:grid-cols-5">
      <form class="surface-card space-y-4 rounded-2xl border p-6 shadow-theme-sm md:col-span-3" @submit.prevent="handleSubmit">
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('quote.origin') }}</label>
          <input v-model="origin" required placeholder="São Paulo, SP" :class="inputClass" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('quote.destination') }}</label>
          <input v-model="destination" required placeholder="Recife, PE" :class="inputClass" />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('quote.weight') }}</label>
            <input v-model="weight" type="number" min="0.1" step="0.1" :class="inputClass" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('quote.service') }}</label>
            <select v-model="service" :class="inputClass">
              <option value="expresso">{{ t('service.expresso') }}</option>
              <option value="economico">{{ t('service.economico') }}</option>
              <option value="carga">{{ t('service.carga') }}</option>
            </select>
          </div>
        </div>
        <button type="submit" class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600">
          <IconBase name="gauge" :size="16" /> {{ t('quote.cta') }}
        </button>
      </form>

      <div class="md:col-span-2">
        <div
          v-if="estimate"
          class="surface-card flex h-full flex-col justify-center rounded-2xl border border-brand-200 p-6 text-center shadow-theme-sm dark:border-brand-500/30"
        >
          <p class="text-sm text-muted">{{ t('quote.estimateLabel') }}</p>
          <p class="mt-2 text-title-sm font-bold text-brand-600 dark:text-brand-400">{{ formatCurrency(estimate.freight, locale) }}</p>
          <p class="mt-2 inline-flex items-center justify-center gap-1.5 text-sm text-muted">
            <IconBase name="clock" :size="15" /> {{ t('quote.deliveryDays', { count: estimate.days }) }}
          </p>
          <p class="mt-4 text-xs text-muted">{{ t('quote.disclaimer') }}</p>
        </div>
        <div v-else class="surface-card flex h-full flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-center">
          <IconBase name="package" :size="32" class="text-gray-300 dark:text-gray-600" />
          <p class="mt-3 text-sm text-muted">{{ t('quote.empty') }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'
import { formatCurrency } from '@/lib/format'
import type { ServiceType } from '@/data/types'

interface Estimate {
  freight: number
  days: number
  service: ServiceType
}

const BASE: Record<ServiceType, { base: number; perKg: number; days: number }> = {
  expresso: { base: 35, perKg: 4.2, days: 1 },
  economico: { base: 18, perKg: 1.8, days: 5 },
  carga: { base: 120, perKg: 0.9, days: 4 },
}

const { t, locale } = useI18n()
usePageTitle(computed(() => t('nav.quote')))

const origin = ref('')
const destination = ref('')
const weight = ref('5')
const service = ref<ServiceType>('expresso')
const estimate = ref<Estimate | null>(null)

const inputClass = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring'

function handleSubmit() {
  const w = Math.max(0.1, parseFloat(weight.value) || 0)
  const cfg = BASE[service.value]
  // mock distance factor from string length so it varies with input
  const distFactor = 1 + ((origin.value.length + destination.value.length) % 7) * 0.12
  const freight = Math.round((cfg.base + w * cfg.perKg) * distFactor)
  estimate.value = { freight, days: cfg.days, service: service.value }
}
</script>
