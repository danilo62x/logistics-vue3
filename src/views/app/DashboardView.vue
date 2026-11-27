<template>
  <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.welcome', { name: user?.name ?? '' })" />

  <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
    <KpiCard :title="t('dashboard.kpis.deliveriesToday')" :value="m.deliveriesToday" icon="package" accent="brand" trend="up" trend-value="8%" />
    <KpiCard :title="t('dashboard.kpis.inRoute')" :value="m.inRoute" icon="truck" accent="info" />
    <KpiCard :title="t('dashboard.kpis.late')" :value="m.late" icon="alert-triangle" :accent="m.late > 0 ? 'error' : 'success'" />
    <KpiCard :title="t('dashboard.kpis.onTime')" :value="`${m.onTimeRate}%`" icon="check-circle" accent="success" trend="up" trend-value="2%" />
  </div>

  <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
    <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
      <h3 class="text-base font-semibold text-heading">{{ t('dashboard.deliveryTrend') }}</h3>
      <div class="mt-4">
        <ApexChart
          type="area"
          :height="300"
          :series="[
            { name: t('dashboard.legend.delivered'), data: DELIVERY_SERIES.delivered },
            { name: t('dashboard.legend.dispatched'), data: DELIVERY_SERIES.dispatched },
          ]"
          :options="deliveryOptions"
        />
      </div>
    </div>

    <div class="surface-card rounded-2xl border p-5">
      <h3 class="text-base font-semibold text-heading">{{ t('dashboard.byStatus') }}</h3>
      <div class="mt-4">
        <ApexChart type="donut" :height="300" :series="STATUS_KEYS.map((s) => statusCounts[s])" :options="statusDonutOptions" />
      </div>
    </div>
  </div>

  <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
    <div class="surface-card rounded-2xl border p-5">
      <h3 class="text-base font-semibold text-heading">{{ t('dashboard.byRegion') }}</h3>
      <div class="mt-4">
        <ApexChart type="bar" :height="300" :series="[{ name: t('dashboard.shipments'), data: regions.map((r) => r.count) }]" :options="regionOptions" />
      </div>
    </div>

    <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.recentDeliveries') }}</h3>
        <RouterLink to="/app/pedidos" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</RouterLink>
      </div>
      <div class="mt-4 overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-themed text-muted">
              <th class="pb-2 pr-4 font-medium">{{ t('shipments.columns.code') }}</th>
              <th class="pb-2 pr-4 font-medium">{{ t('shipments.columns.destination') }}</th>
              <th class="pb-2 pr-4 font-medium">{{ t('shipments.columns.status') }}</th>
              <th class="pb-2 font-medium">{{ t('shipments.columns.eta') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in recent" :key="s.id" class="border-b border-themed last:border-0">
              <td class="py-3 pr-4 font-medium text-brand-600 dark:text-brand-400">{{ s.code }}</td>
              <td class="py-3 pr-4 text-body">{{ s.destination.city }}</td>
              <td class="py-3 pr-4"><StatusPill :status="s.status" /></td>
              <td class="py-3"><EtaBadge :iso="s.eta" :status="s.status" /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="mt-5 surface-card rounded-2xl border p-5">
    <div class="flex items-center justify-between">
      <h3 class="text-base font-semibold text-heading">{{ t('dashboard.activeRoutes') }}</h3>
      <RouterLink to="/app/rotas" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</RouterLink>
    </div>
    <div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <RouterLink
        v-for="r in active"
        :key="r.id"
        to="/app/rotas"
        class="rounded-xl border border-themed p-4 transition hover:border-brand-300"
      >
        <div class="flex items-center justify-between">
          <span class="font-semibold text-heading">{{ r.code }}</span>
          <RouteStatusPill :status="r.status" />
        </div>
        <p class="mt-2 flex items-center gap-1.5 text-sm text-body">
          <IconBase name="wheel" :size="14" /> {{ driverName(drivers, r.driverId) }}
        </p>
        <p class="mt-1 flex items-center gap-1.5 text-xs text-muted">
          <IconBase name="truck" :size="13" /> {{ vehiclePlate(vehicles, r.vehicleId) }} ·
          {{ r.stops.filter((s) => s.done).length }}/{{ r.stops.length }} {{ t('routes.stops') }}
        </p>
      </RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useOpsStore } from '@/stores/ops'
import { DELIVERY_SERIES } from '@/data/mock'
import { computeMetrics, byStatus, byRegion, activeRoutes, driverName, vehiclePlate } from '@/data/query'
import PageHeader from '@/components/app/PageHeader.vue'
import KpiCard from '@/components/lg/KpiCard.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import StatusPill from '@/components/lg/StatusPill.vue'
import RouteStatusPill from '@/components/lg/RouteStatusPill.vue'
import EtaBadge from '@/components/lg/EtaBadge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { ShipmentStatus } from '@/data/types'

const STATUS_KEYS: ShipmentStatus[] = ['criado', 'coletado', 'em_transito', 'saiu_entrega', 'entregue', 'falha']
const STATUS_COLORS = ['#667085', '#9cb9ff', '#465fff', '#f79009', '#12b76a', '#f04438']

const { t } = useI18n()
usePageTitle(computed(() => t('dashboard.title')))
const auth = useAuthStore()
const ops = useOpsStore()

const user = computed(() => auth.user)
const drivers = computed(() => ops.drivers)
const vehicles = computed(() => ops.vehicles)

const m = computed(() => computeMetrics(ops.shipments))
const statusCounts = computed(() => byStatus(ops.shipments))
const regions = computed(() => byRegion(ops.shipments))
const active = computed(() => activeRoutes(ops.routes))
const recent = computed(() =>
  [...ops.shipments]
    .filter((s) => s.status === 'entregue' || s.status === 'saiu_entrega' || s.status === 'em_transito')
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 6)
)

const deliveryOptions: ApexOptions = {
  chart: { stacked: false },
  xaxis: { categories: DELIVERY_SERIES.categories },
  fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
  legend: { show: true, position: 'top' },
  colors: ['#12b76a', '#465fff'],
}

const statusDonutOptions = computed<ApexOptions>(() => ({
  labels: STATUS_KEYS.map((s) => t(`shipmentStatus.${s}`)),
  colors: STATUS_COLORS,
  legend: { position: 'bottom' },
  plotOptions: { pie: { donut: { size: '68%' } } },
  stroke: { width: 0 },
}))

const regionOptions = computed<ApexOptions>(() => ({
  chart: { type: 'bar' },
  plotOptions: { bar: { horizontal: true, borderRadius: 4, distributed: true, barHeight: '60%' } },
  xaxis: { categories: regions.value.map((r) => r.region) },
  colors: ['#465fff', '#0ba5ec', '#12b76a', '#f79009', '#7592ff'],
  legend: { show: false },
  dataLabels: { enabled: true },
}))
</script>
