<template>
  <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-3xl text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('about.title') }}</h1>
      <p class="mt-4 text-muted">{{ t('about.lead') }}</p>
    </div>

    <div class="mt-12 grid grid-cols-2 gap-6 lg:grid-cols-4">
      <div v-for="s in STATS" :key="s.key" class="surface-card rounded-2xl border p-6 text-center shadow-theme-sm">
        <p class="text-title-sm font-bold text-brand-600 dark:text-brand-400">{{ s.value }}</p>
        <p class="mt-1 text-sm text-muted">{{ t(`about.stats.${s.key}`) }}</p>
      </div>
    </div>

    <div class="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <div v-for="v in VALUES" :key="v.key" class="surface-card rounded-2xl border p-6 shadow-theme-sm">
        <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase :name="v.icon" :size="22" />
        </span>
        <h3 class="mt-4 text-base font-semibold text-heading">{{ t(`about.values.${v.key}.title`) }}</h3>
        <p class="mt-2 text-sm text-muted">{{ t(`about.values.${v.key}.desc`) }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'

const VALUES = [
  { key: 'reliability', icon: 'shield-check' },
  { key: 'speed', icon: 'zap' },
  { key: 'coverage', icon: 'globe' },
  { key: 'tech', icon: 'navigation' },
]

const STATS = [
  { value: '2014', key: 'founded' },
  { value: '380', key: 'fleet' },
  { value: '1.2k', key: 'cities' },
  { value: '650', key: 'team' },
]

const { t } = useI18n()
usePageTitle(computed(() => t('nav.about')))
</script>
