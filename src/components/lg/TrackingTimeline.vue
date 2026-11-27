<template>
  <!-- Vertical timeline of tracking events, newest at the top. -->
  <ol class="relative space-y-0">
    <li v-for="(ev, i) in ordered" :key="`${ev.at}-${i}`" class="relative flex gap-4 pb-6 last:pb-0">
      <span
        v-if="i !== ordered.length - 1"
        class="absolute left-[18px] top-9 h-[calc(100%-1.5rem)] w-px"
        :style="{ backgroundColor: 'var(--tx-border)' }"
      />
      <span
        class="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
        :class="[ACCENT[ev.status], i === 0 ? 'ring-4 ring-brand-500/10' : '']"
      >
        <IconBase :name="ICON[ev.status]" :size="16" />
      </span>
      <div class="flex-1 pt-0.5">
        <p class="text-sm font-medium" :class="i === 0 ? 'text-heading' : 'text-body'">
          {{ t(`shipmentStatus.${ev.status}`) }}
        </p>
        <p class="text-xs text-muted">{{ ev.location }}</p>
        <p v-if="ev.note" class="mt-0.5 text-xs text-error-500">{{ ev.note }}</p>
        <p class="mt-0.5 text-xs text-muted">{{ formatDateTime(ev.at, locale) }}</p>
      </div>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { formatDateTime } from '@/lib/format'
import type { TrackingEvent, ShipmentStatus } from '@/data/types'

const props = defineProps<{ events: TrackingEvent[] }>()

const { t, locale } = useI18n()

const ICON: Record<ShipmentStatus, string> = {
  criado: 'package',
  coletado: 'box',
  em_transito: 'truck',
  saiu_entrega: 'navigation',
  entregue: 'check-circle',
  falha: 'alert-triangle',
}

const ACCENT: Record<ShipmentStatus, string> = {
  criado: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  coletado: 'bg-brand-50 text-brand-500 dark:bg-brand-500/15',
  em_transito: 'bg-brand-50 text-brand-500 dark:bg-brand-500/15',
  saiu_entrega: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15',
  entregue: 'bg-success-50 text-success-600 dark:bg-success-500/15',
  falha: 'bg-error-50 text-error-500 dark:bg-error-500/15',
}

const ordered = computed(() => [...props.events].reverse())
</script>
