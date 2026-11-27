<template>
  <span class="inline-flex items-center gap-1.5">
    <span class="h-2.5 w-2.5 rounded-full" :class="DOT[status]" />
    <span v-if="withLabel" class="text-xs font-medium" :class="TEXT[status]">{{ t(`driverStatus.${status}`) }}</span>
  </span>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { DriverStatus } from '@/data/types'

withDefaults(defineProps<{ status: DriverStatus; withLabel?: boolean }>(), { withLabel: false })

const { t } = useI18n()

const DOT: Record<DriverStatus, string> = {
  disponivel: 'bg-success-500',
  em_rota: 'bg-brand-500',
  folga: 'bg-gray-400',
}

const TEXT: Record<DriverStatus, string> = {
  disponivel: 'text-success-600',
  em_rota: 'text-brand-600 dark:text-brand-400',
  folga: 'text-muted',
}
</script>
