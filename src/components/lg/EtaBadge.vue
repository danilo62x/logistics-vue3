<template>
  <!-- ETA chip — turns red/overdue only for still-open shipments past their ETA. -->
  <span
    class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium"
    :class="
      late
        ? 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
        : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
    "
  >
    <IconBase :name="late ? 'alert-triangle' : 'clock'" :size="13" />
    {{ late ? t('shipments.late') : t('shipments.etaLabel') }}: {{ info.label }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { eta } from '@/lib/format'
import type { ShipmentStatus } from '@/data/types'

const props = defineProps<{ iso: string; status: ShipmentStatus }>()

const { t, locale } = useI18n()

const info = computed(() => eta(props.iso, locale.value))
const late = computed(() => info.value.overdue && props.status !== 'entregue' && props.status !== 'falha')
</script>
