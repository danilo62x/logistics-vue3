<template>
  <button
    type="button"
    class="surface-card w-full rounded-2xl border p-4 text-left shadow-theme-sm transition hover:border-brand-300"
    :class="selected ? 'border-brand-500 ring-2 ring-brand-500/15' : ''"
    @click="emit('click')"
  >
    <div class="flex items-center justify-between">
      <span class="text-sm font-bold text-heading">{{ route.code }}</span>
      <RouteStatusPill :status="route.status" />
    </div>

    <div class="mt-3 flex items-center gap-2">
      <Avatar :src="driver?.photo" :name="driver?.name" size="xs" />
      <span class="text-sm text-body">{{ driverName(drivers, route.driverId) }}</span>
      <span class="ml-auto inline-flex items-center gap-1 text-xs text-muted">
        <IconBase name="truck" :size="13" /> {{ vehiclePlate(vehicles, route.vehicleId) }}
      </span>
    </div>

    <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
      <span class="inline-flex items-center gap-1">
        <IconBase name="map-pin" :size="13" /> {{ t('routes.stopsCount', { count: route.stops.length }) }}
      </span>
      <span class="inline-flex items-center gap-1">
        <IconBase name="route" :size="13" /> {{ formatKm(route.distanceKm, locale) }}
      </span>
      <span class="inline-flex items-center gap-1">
        <IconBase name="clock" :size="13" /> {{ formatDuration(route.durationMin) }}
      </span>
      <span class="inline-flex items-center gap-1">
        <IconBase name="calendar" :size="13" /> {{ formatDate(route.date, locale) }}
      </span>
    </div>

    <div v-if="route.status !== 'planejada'" class="mt-3">
      <div class="flex items-center justify-between text-xs text-muted">
        <span>{{ t('routes.progress') }}</span>
        <span class="font-medium text-body">{{ doneCount }}/{{ route.stops.length }}</span>
      </div>
      <div class="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
        <div class="h-full rounded-full bg-brand-500 transition-all" :style="{ width: `${progress}%` }" />
      </div>
    </div>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import RouteStatusPill from './RouteStatusPill.vue'
import { formatKm, formatDuration, formatDate } from '@/lib/format'
import { driverName, vehiclePlate } from '@/data/query'
import type { DeliveryRoute, Driver, Vehicle } from '@/data/types'

const props = defineProps<{
  route: DeliveryRoute
  drivers: Driver[]
  vehicles: Vehicle[]
  selected?: boolean
}>()

const emit = defineEmits<{ (e: 'click'): void }>()

const { t, locale } = useI18n()

const driver = computed(() => props.drivers.find((d) => d.id === props.route.driverId))
const doneCount = computed(() => props.route.stops.filter((s) => s.done).length)
const progress = computed(() =>
  props.route.stops.length === 0 ? 0 : Math.round((doneCount.value / props.route.stops.length) * 100)
)
</script>
