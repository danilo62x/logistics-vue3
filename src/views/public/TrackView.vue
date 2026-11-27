<template>
  <div class="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
    <div class="text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('track.title') }}</h1>
      <p class="mt-2 text-muted">{{ t('track.subtitle') }}</p>
    </div>

    <form class="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row" @submit.prevent="handleSubmit">
      <div class="relative flex-1">
        <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
          <IconBase name="search" :size="18" />
        </span>
        <input
          v-model="code"
          :placeholder="t('track.placeholder')"
          class="h-12 w-full rounded-xl border border-themed bg-card-bg pl-11 pr-3 text-sm text-body shadow-theme-xs surface-card focus-ring"
        />
      </div>
      <button type="submit" class="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
        <IconBase name="map-pin" :size="16" /> {{ t('track.cta') }}
      </button>
    </form>

    <div v-if="searched && !shipment" class="mt-10 surface-card rounded-2xl border">
      <EmptyState icon="package" :title="t('track.notFoundTitle')" :description="t('track.notFoundDesc')" />
    </div>

    <div v-if="shipment" class="mt-10 grid gap-6 lg:grid-cols-5">
      <div class="lg:col-span-3 space-y-6">
        <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p class="text-xs text-muted">{{ t('track.code') }}</p>
              <p class="text-lg font-bold text-heading">{{ shipment.code }}</p>
            </div>
            <StatusPill :status="shipment.status" />
          </div>
          <div class="mt-4 flex flex-wrap items-center gap-2">
            <ServiceBadge :service="shipment.service" />
            <EtaBadge :iso="shipment.eta" :status="shipment.status" />
          </div>
          <div class="mt-5 grid grid-cols-2 gap-4 border-t border-themed pt-5 text-sm sm:grid-cols-4">
            <div>
              <p class="text-xs text-muted">{{ t('shipments.fields.origin') }}</p>
              <p class="font-medium text-heading">{{ shipment.origin.city }}</p>
            </div>
            <div>
              <p class="text-xs text-muted">{{ t('shipments.fields.destination') }}</p>
              <p class="font-medium text-heading">{{ shipment.destination.city }}</p>
            </div>
            <div>
              <p class="text-xs text-muted">{{ t('shipments.fields.weight') }}</p>
              <p class="font-medium text-heading">{{ formatWeight(shipment.weight, locale) }}</p>
            </div>
            <div>
              <p class="text-xs text-muted">{{ t('shipments.fields.created') }}</p>
              <p class="font-medium text-heading">{{ formatDate(shipment.createdAt, locale) }}</p>
            </div>
          </div>
        </div>

        <MapPanel
          :pins="pins"
          :path="[shipment.origin.coord, shipment.destination.coord]"
          :current="shipment.currentCoord ?? null"
          :height="300"
        />
      </div>

      <div class="lg:col-span-2">
        <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
          <h3 class="mb-4 text-base font-semibold text-heading">{{ t('shipments.timeline') }}</h3>
          <TrackingTimeline :events="shipment.events" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useTrackStore } from '@/stores/track'
import { useOpsStore } from '@/stores/ops'
import { findByCode } from '@/data/query'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import StatusPill from '@/components/lg/StatusPill.vue'
import ServiceBadge from '@/components/lg/ServiceBadge.vue'
import EtaBadge from '@/components/lg/EtaBadge.vue'
import TrackingTimeline from '@/components/lg/TrackingTimeline.vue'
import MapPanel, { type MapPin } from '@/components/lg/MapPanel.vue'
import { formatWeight, formatDate } from '@/lib/format'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('track.title')))
const route = useRoute()
const ops = useOpsStore()
const track = useTrackStore()

const initial = (route.query.code as string | undefined) ?? track.lastCode ?? ''
const code = ref(initial)
const searched = ref(Boolean(initial))

const shipment = computed(() => findByCode(ops.shipments, searched.value ? code.value : ''))

const pins = computed<MapPin[]>(() =>
  shipment.value
    ? [
        { coord: shipment.value.origin.coord, kind: 'origin', color: 'gray', label: shipment.value.origin.city },
        { coord: shipment.value.destination.coord, kind: 'destination', color: 'success', label: shipment.value.destination.city },
      ]
    : []
)

function handleSubmit() {
  searched.value = true
  if (findByCode(ops.shipments, code.value)) track.setLastCode(code.value.trim())
}

onMounted(() => {
  if (initial) {
    searched.value = true
    if (findByCode(ops.shipments, initial)) track.setLastCode(initial)
  }
})
</script>
