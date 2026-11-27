<template>
  <div class="surface-card rounded-2xl border p-4">
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div class="relative flex-1">
        <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
          <IconBase name="search" :size="16" />
        </span>
        <input
          :value="filters.query"
          :placeholder="t('shipments.searchPlaceholder')"
          class="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body"
          @input="emit('change', { query: ($event.target as HTMLInputElement).value })"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select
          :class="selectClass"
          :value="filters.status"
          @change="emit('change', { status: ($event.target as HTMLSelectElement).value as ShipmentFilters['status'] })"
        >
          <option value="">{{ t('shipments.filters.allStatuses') }}</option>
          <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`shipmentStatus.${s}`) }}</option>
        </select>

        <select
          :class="selectClass"
          :value="filters.service"
          @change="emit('change', { service: ($event.target as HTMLSelectElement).value as ShipmentFilters['service'] })"
        >
          <option value="">{{ t('shipments.filters.allServices') }}</option>
          <option v-for="s in SERVICES" :key="s" :value="s">{{ t(`service.${s}`) }}</option>
        </select>

        <select
          :class="selectClass"
          :value="filters.region"
          @change="emit('change', { region: ($event.target as HTMLSelectElement).value })"
        >
          <option value="">{{ t('shipments.filters.allRegions') }}</option>
          <option v-for="r in REGIONS" :key="r" :value="r">{{ r }}</option>
        </select>

        <select
          :class="selectClass"
          :value="filters.period"
          @change="emit('change', { period: ($event.target as HTMLSelectElement).value as ShipmentFilters['period'] })"
        >
          <option value="all">{{ t('shipments.filters.allPeriods') }}</option>
          <option value="7d">{{ t('shipments.filters.last7') }}</option>
          <option value="30d">{{ t('shipments.filters.last30') }}</option>
          <option value="90d">{{ t('shipments.filters.last90') }}</option>
        </select>

        <button
          v-if="hasFilters"
          type="button"
          class="flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="emit('reset')"
        >
          <IconBase name="x" :size="15" /> {{ t('shipments.filters.clear') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { EMPTY_SHIPMENT_FILTERS, type ShipmentFilters } from '@/data/query'
import type { ShipmentStatus, ServiceType } from '@/data/types'

const props = defineProps<{ filters: ShipmentFilters }>()
const emit = defineEmits<{
  (e: 'change', patch: Partial<ShipmentFilters>): void
  (e: 'reset'): void
}>()

const { t } = useI18n()

const STATUSES: ShipmentStatus[] = ['criado', 'coletado', 'em_transito', 'saiu_entrega', 'entregue', 'falha']
const SERVICES: ServiceType[] = ['expresso', 'economico', 'carga']
const REGIONS = ['Sudeste', 'Sul', 'Nordeste', 'Centro-Oeste', 'Norte']

const selectClass = 'h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

const hasFilters = computed(() => JSON.stringify(props.filters) !== JSON.stringify(EMPTY_SHIPMENT_FILTERS))
</script>
