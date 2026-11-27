<template>
  <PageHeader
    :title="t('routes.title')"
    :subtitle="t('routes.subtitle')"
    :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('routes.title') }]"
  >
    <template #action>
      <button
        type="button"
        class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="modalOpen = true"
      >
        <IconBase name="plus" :size="16" /> {{ t('routes.create') }}
      </button>
    </template>
  </PageHeader>

  <div class="grid gap-5 lg:grid-cols-5">
    <div class="space-y-3 lg:col-span-2">
      <RouteCard
        v-for="r in ops.routes"
        :key="r.id"
        :route="r"
        :drivers="ops.drivers"
        :vehicles="ops.vehicles"
        :selected="r.id === route?.id"
        @click="selectedRouteId = r.id"
      />
    </div>

    <div class="lg:col-span-3">
      <div v-if="route" class="space-y-5">
        <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-lg font-bold text-heading">{{ route.code }}</h3>
              <p class="text-sm text-muted">
                {{ driverName(ops.drivers, route.driverId) }} · {{ vehiclePlate(ops.vehicles, route.vehicleId) }}
              </p>
            </div>
            <RouteStatusPill :status="route.status" />
          </div>
          <div class="mt-4 flex flex-wrap gap-4 text-sm text-muted">
            <span class="inline-flex items-center gap-1.5"><IconBase name="route" :size="15" /> {{ formatKm(route.distanceKm, locale) }}</span>
            <span class="inline-flex items-center gap-1.5"><IconBase name="clock" :size="15" /> {{ formatDuration(route.durationMin) }}</span>
            <span class="inline-flex items-center gap-1.5"><IconBase name="map-pin" :size="15" /> {{ t('routes.stopsCount', { count: route.stops.length }) }}</span>
          </div>
          <div v-if="route.status !== 'concluida'" class="mt-4 flex gap-2">
            <button
              v-if="route.status === 'planejada'"
              type="button"
              class="flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white transition hover:bg-brand-600"
              @click="startRoute(route.id)"
            >
              <IconBase name="truck" :size="15" /> {{ t('routes.start') }}
            </button>
            <button
              v-if="route.status === 'em_andamento'"
              type="button"
              class="flex h-9 items-center gap-1.5 rounded-lg bg-success-500 px-3 text-sm font-medium text-white transition hover:bg-success-600"
              @click="completeRoute(route.id)"
            >
              <IconBase name="check" :size="15" /> {{ t('routes.complete') }}
            </button>
          </div>
        </div>

        <MapPanel :pins="pins" :path="route.stops.map((s) => s.coord)" :current="route.currentCoord ?? null" :height="300" />

        <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <h4 class="mb-4 text-sm font-semibold text-heading">{{ t('routes.stopsTitle') }}</h4>
          <StopList :route="route" :shipments="ops.shipments" @select-shipment="shipmentId = $event" />
        </div>
      </div>
      <p v-else class="text-muted">{{ t('routes.selectPrompt') }}</p>
    </div>
  </div>

  <ModalBase v-model="modalOpen" :title="t('routes.create')" :subtitle="t('routes.createDesc')">
    <div class="space-y-4">
      <div>
        <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('routes.driver') }}</label>
        <select v-model.number="form.driverId" class="h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring">
          <option v-for="d in ops.drivers" :key="d.id" :value="d.id">{{ d.name }}</option>
        </select>
      </div>
      <div>
        <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('routes.vehicle') }}</label>
        <select v-model.number="form.vehicleId" class="h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring">
          <option v-for="v in ops.vehicles" :key="v.id" :value="v.id">{{ v.plate }} — {{ v.model }}</option>
        </select>
      </div>
      <div>
        <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('routes.stopsField') }}</label>
        <input
          v-model.number="form.count"
          type="number"
          min="1"
          max="8"
          class="h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring"
        />
      </div>
    </div>
    <template #footer="{ close }">
      <button
        type="button"
        class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="close"
      >
        {{ t('common.cancel') }}
      </button>
      <button type="button" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600" @click="handleCreate">
        {{ t('routes.create') }}
      </button>
    </template>
  </ModalBase>

  <ShipmentDrawer :shipment="selectedShipment" @close="shipmentId = null" />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useOpsStore } from '@/stores/ops'
import { useUiStore } from '@/stores/ui'
import { routeStops, driverName, vehiclePlate } from '@/data/query'
import PageHeader from '@/components/app/PageHeader.vue'
import RouteCard from '@/components/lg/RouteCard.vue'
import StopList from '@/components/lg/StopList.vue'
import MapPanel, { type MapPin } from '@/components/lg/MapPanel.vue'
import RouteStatusPill from '@/components/lg/RouteStatusPill.vue'
import ShipmentDrawer from '@/components/lg/ShipmentDrawer.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'
import { formatKm, formatDuration } from '@/lib/format'
import { TODAY } from '@/data/mock'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('routes.title')))
const ops = useOpsStore()
const ui = useUiStore()

const selectedRouteId = ref<number | null>(ops.routes[0]?.id ?? null)
const shipmentId = ref<number | null>(null)
const modalOpen = ref(false)
const form = ref({ driverId: ops.drivers[0]?.id ?? 1, vehicleId: ops.vehicles[0]?.id ?? 1, count: 3 })

const route = computed(() => ops.routes.find((r) => r.id === selectedRouteId.value) ?? ops.routes[0] ?? null)
const selectedShipment = computed(() => ops.shipments.find((s) => s.id === shipmentId.value) ?? null)

const pins = computed<MapPin[]>(() =>
  route.value
    ? routeStops(route.value, ops.shipments).map((stop) => ({
        coord: stop.coord,
        seq: stop.seq,
        color: stop.done ? 'success' : 'brand',
        label: stop.shipment?.destination.name,
        onClick: () => stop.shipment && (shipmentId.value = stop.shipment.id),
      }))
    : []
)

function startRoute(id: number) {
  ops.setRouteStatus(id, 'em_andamento')
  ui.notifySuccess(t('routes.started'))
}

function completeRoute(id: number) {
  ops.setRouteStatus(id, 'concluida')
  ui.notifySuccess(t('routes.completed'))
}

function handleCreate() {
  const count = Math.max(1, Math.min(8, form.value.count))
  const ids = ops.shipments.slice(0, count).map((s) => s.id)
  const created = ops.createRoute({ driverId: form.value.driverId, vehicleId: form.value.vehicleId, date: TODAY, shipmentIds: ids })
  selectedRouteId.value = created.id
  modalOpen.value = false
  ui.notifySuccess(t('routes.created', { code: created.code }))
}
</script>
