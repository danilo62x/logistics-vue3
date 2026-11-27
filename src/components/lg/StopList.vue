<template>
  <!-- Ordered list of stops on a route, with sequence connectors. -->
  <ol class="space-y-0">
    <li v-for="(stop, i) in stops" :key="stop.seq" class="relative flex gap-3 pb-5 last:pb-0">
      <span
        v-if="i !== stops.length - 1"
        class="absolute left-[15px] top-8 h-[calc(100%-1.25rem)] w-px"
        :style="{ backgroundColor: 'var(--tx-border)' }"
      />
      <span
        class="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
        :class="
          stop.done
            ? 'bg-success-500 text-white'
            : 'border-2 border-brand-500 bg-card-bg text-brand-600 surface-card dark:text-brand-400'
        "
      >
        <IconBase v-if="stop.done" name="check" :size="15" />
        <template v-else>{{ stop.seq }}</template>
      </span>
      <button
        type="button"
        class="flex-1 rounded-lg p-2 text-left transition"
        :class="hasSelect ? 'hover:bg-gray-50 dark:hover:bg-white/5' : ''"
        @click="stop.shipment && emit('selectShipment', stop.shipment.id)"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="text-sm font-medium text-heading">{{ stop.shipment?.destination.name ?? '—' }}</p>
          <span class="text-xs text-muted">{{ stop.window }}</span>
        </div>
        <p class="text-xs text-muted">{{ stop.shipment?.destination.address }}</p>
        <div class="mt-1 flex items-center gap-2">
          <span class="text-xs font-medium text-brand-600 dark:text-brand-400">{{ stop.shipment?.code }}</span>
          <StatusPill v-if="stop.shipment" :status="stop.shipment.status" />
        </div>
      </button>
    </li>
    <li v-if="stops.length === 0" class="py-4 text-center text-sm text-muted">{{ t('routes.noStops') }}</li>
  </ol>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import StatusPill from './StatusPill.vue'
import type { DeliveryRoute, Shipment } from '@/data/types'
import { routeStops } from '@/data/query'

const props = defineProps<{
  route: DeliveryRoute
  shipments: Shipment[]
}>()

const emit = defineEmits<{ (e: 'selectShipment', id: number): void }>()

const { t } = useI18n()
const hasSelect = true

const stops = computed(() => routeStops(props.route, props.shipments))
</script>
