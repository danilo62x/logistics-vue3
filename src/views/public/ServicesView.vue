<template>
  <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-2xl text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('services.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('services.subtitle') }}</p>
    </div>

    <div class="mt-12 grid gap-6 lg:grid-cols-3">
      <div v-for="s in SERVICES" :key="s.key" class="surface-card flex flex-col rounded-2xl border p-7 shadow-theme-sm">
        <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase :name="s.icon" :size="28" />
        </span>
        <h2 class="mt-5 text-xl font-bold text-heading">{{ t(`service.${s.key}`) }}</h2>
        <p class="mt-2 text-sm text-muted">{{ t(`landing.serviceDesc.${s.key}`) }}</p>
        <ul class="mt-5 flex-1 space-y-2.5">
          <li v-for="f in s.features" :key="f" class="flex items-center gap-2 text-sm text-body">
            <IconBase name="check-circle" :size="16" class="text-success-500" />
            {{ t(`services.features.${f}`) }}
          </li>
        </ul>
        <RouterLink to="/cotacao" class="mt-6 flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600">
          {{ t('nav.getQuote') }} <IconBase name="arrow-right" :size="16" />
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { computed } from 'vue'
import IconBase from '@/components/ui/IconBase.vue'

const SERVICES = [
  { key: 'expresso', icon: 'zap', features: ['sameDay', 'priority', 'tracking'] },
  { key: 'economico', icon: 'package', features: ['lowCost', 'scheduled', 'tracking'] },
  { key: 'carga', icon: 'box', features: ['heavy', 'dedicated', 'insurance'] },
] as const

const { t } = useI18n()
usePageTitle(computed(() => t('nav.services')))
</script>
