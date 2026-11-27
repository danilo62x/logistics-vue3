<template>
  <Drawer :open="!!shipment" :title="shipment?.code" width="max-w-lg" @close="emit('close')">
    <div v-if="shipment" class="space-y-5">
      <div class="flex flex-wrap items-center gap-2">
        <StatusPill :status="shipment.status" />
        <ServiceBadge :service="shipment.service" />
        <EtaBadge :iso="shipment.eta" :status="shipment.status" />
      </div>

      <MapPanel
        :pins="pins"
        :path="[shipment.origin.coord, shipment.destination.coord]"
        :current="shipment.currentCoord ?? null"
        :height="200"
      />

      <div class="grid grid-cols-2 gap-4">
        <div>
          <p class="text-xs text-muted">{{ t('shipments.fields.origin') }}</p>
          <p class="text-sm font-medium text-heading">{{ shipment.origin.city }}</p>
        </div>
        <div>
          <p class="text-xs text-muted">{{ t('shipments.fields.destination') }}</p>
          <p class="text-sm font-medium text-heading">{{ shipment.destination.city }}</p>
        </div>
        <div>
          <p class="text-xs text-muted">{{ t('shipments.fields.recipient') }}</p>
          <p class="text-sm font-medium text-heading">{{ shipment.destination.name }}</p>
        </div>
        <div>
          <p class="text-xs text-muted">{{ t('shipments.fields.address') }}</p>
          <p class="text-sm font-medium text-heading">{{ shipment.destination.address }}</p>
        </div>
        <div>
          <p class="text-xs text-muted">{{ t('shipments.fields.weight') }}</p>
          <p class="text-sm font-medium text-heading">{{ formatWeight(shipment.weight, locale) }}</p>
        </div>
        <div>
          <p class="text-xs text-muted">{{ t('shipments.fields.volumes') }}</p>
          <p class="text-sm font-medium text-heading">{{ shipment.volumes }}</p>
        </div>
        <div>
          <p class="text-xs text-muted">{{ t('shipments.fields.freight') }}</p>
          <p class="text-sm font-medium text-heading">{{ formatCurrency(shipment.freight, locale) }}</p>
        </div>
        <div>
          <p class="text-xs text-muted">{{ t('shipments.fields.created') }}</p>
          <p class="text-sm font-medium text-heading">{{ formatDate(shipment.createdAt, locale) }}</p>
        </div>
      </div>

      <button
        v-if="next"
        type="button"
        class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 focus-ring"
        @click="advance"
      >
        <IconBase name="check-circle" :size="16" />
        {{ t('shipments.advanceTo', { status: t(`shipmentStatus.${next}`) }) }}
      </button>

      <div>
        <h4 class="mb-3 text-sm font-semibold text-heading">{{ t('shipments.timeline') }}</h4>
        <TrackingTimeline :events="shipment.events" />
      </div>
    </div>
  </Drawer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Drawer from '@/components/ui/Drawer.vue'
import IconBase from '@/components/ui/IconBase.vue'
import StatusPill from './StatusPill.vue'
import ServiceBadge from './ServiceBadge.vue'
import EtaBadge from './EtaBadge.vue'
import TrackingTimeline from './TrackingTimeline.vue'
import MapPanel, { type MapPin } from './MapPanel.vue'
import { useOpsStore } from '@/stores/ops'
import { useUiStore } from '@/stores/ui'
import { formatWeight, formatCurrency, formatDate } from '@/lib/format'
import type { Shipment, ShipmentStatus } from '@/data/types'

const props = defineProps<{ shipment: Shipment | null }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const { t, locale } = useI18n()
const ops = useOpsStore()
const ui = useUiStore()

const NEXT_STATUS: Partial<Record<ShipmentStatus, ShipmentStatus>> = {
  criado: 'coletado',
  coletado: 'em_transito',
  em_transito: 'saiu_entrega',
  saiu_entrega: 'entregue',
}

const next = computed(() => (props.shipment ? NEXT_STATUS[props.shipment.status] : undefined))

const pins = computed<MapPin[]>(() =>
  props.shipment
    ? [
        { coord: props.shipment.origin.coord, kind: 'origin', color: 'gray', label: props.shipment.origin.city },
        { coord: props.shipment.destination.coord, kind: 'destination', color: 'success', label: props.shipment.destination.city },
      ]
    : []
)

function advance() {
  if (!props.shipment || !next.value) return
  ops.setShipmentStatus(props.shipment.id, next.value)
  ui.notifySuccess(t('shipments.statusUpdated', { status: t(`shipmentStatus.${next.value}`) }))
}
</script>
