<template>
  <PageHeader
    :title="t('liveMap.title')"
    :subtitle="t('liveMap.subtitle')"
    :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('liveMap.title') }]"
  >
    <template #action>
      <select
        v-model="statusFilter"
        class="h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring"
      >
        <option value="all">{{ t('liveMap.allStatuses') }}</option>
        <option v-for="s in LIVE_STATUSES" :key="s" :value="s">{{ t(`shipmentStatus.${s}`) }}</option>
      </select>
    </template>
  </PageHeader>

  <div class="grid gap-5 lg:grid-cols-3">
    <div class="lg:col-span-2">
      <MapPanel :pins="pins" :current="null" :height="560" />
      <div class="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted">
        <span class="inline-flex items-center gap-1.5"><span class="h-3 w-3 rounded-full bg-brand-500" /> {{ t('shipmentStatus.em_transito') }}</span>
        <span class="inline-flex items-center gap-1.5"><span class="h-3 w-3 rounded-full bg-warning-500" /> {{ t('shipmentStatus.saiu_entrega') }}</span>
        <span>{{ t('liveMap.vehiclesShown', { count: live.length }) }}</span>
      </div>
    </div>

    <div class="surface-card flex max-h-[600px] flex-col overflow-hidden rounded-2xl border">
      <div class="border-b border-themed px-4 py-3">
        <h3 class="text-sm font-semibold text-heading">{{ t('liveMap.activeList') }}</h3>
      </div>
      <ul class="flex-1 divide-y divide-themed overflow-y-auto">
        <li v-for="s in live" :key="s.id">
          <div
            class="flex w-full cursor-pointer flex-col gap-1.5 px-4 py-3 text-left transition hover:bg-gray-50 dark:hover:bg-white/5"
            :class="s.id === selectedId ? 'bg-brand-50/60 dark:bg-brand-500/10' : ''"
            @click="selectedId = s.id"
            @dblclick="drawerId = s.id"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm font-semibold text-brand-600 dark:text-brand-400">{{ s.code }}</span>
              <StatusPill :status="s.status" />
            </div>
            <p class="flex items-center gap-1.5 text-xs text-muted">
              <IconBase name="navigation" :size="12" /> {{ s.destination.city }}
            </p>
            <EtaBadge :iso="s.eta" :status="s.status" />
            <button
              type="button"
              class="mt-1 inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
              @click.stop="drawerId = s.id"
            >
              {{ t('liveMap.details') }} <IconBase name="chevron-right" :size="12" />
            </button>
          </div>
        </li>
        <li v-if="live.length === 0" class="px-4 py-10 text-center text-sm text-muted">{{ t('liveMap.empty') }}</li>
      </ul>
    </div>
  </div>

  <ShipmentDrawer :shipment="drawerShipment" @close="drawerId = null" />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useOpsStore } from '@/stores/ops'
import PageHeader from '@/components/app/PageHeader.vue'
import MapPanel, { type MapPin } from '@/components/lg/MapPanel.vue'
import StatusPill from '@/components/lg/StatusPill.vue'
import EtaBadge from '@/components/lg/EtaBadge.vue'
import ShipmentDrawer from '@/components/lg/ShipmentDrawer.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { ShipmentStatus } from '@/data/types'

// On the live map we only care about shipments that are actually moving.
const LIVE_STATUSES: ShipmentStatus[] = ['em_transito', 'saiu_entrega']

const STATUS_COLOR: Record<string, MapPin['color']> = {
  em_transito: 'brand',
  saiu_entrega: 'warning',
}

const { t } = useI18n()
usePageTitle(computed(() => t('liveMap.title')))
const ops = useOpsStore()

const statusFilter = ref<ShipmentStatus | 'all'>('all')
const selectedId = ref<number | null>(null)
const drawerId = ref<number | null>(null)

const live = computed(() =>
  ops.shipments.filter(
    (s) => LIVE_STATUSES.includes(s.status) && s.currentCoord && (statusFilter.value === 'all' || s.status === statusFilter.value)
  )
)

const pins = computed<MapPin[]>(() =>
  live.value.map((s) => ({
    coord: s.currentCoord!,
    kind: 'vehicle',
    color: STATUS_COLOR[s.status] ?? 'brand',
    label: s.code,
    selected: s.id === selectedId.value,
    onClick: () => (selectedId.value = s.id),
  }))
)

const drawerShipment = computed(() => ops.shipments.find((s) => s.id === drawerId.value) ?? null)
</script>
