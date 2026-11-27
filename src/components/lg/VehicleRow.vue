<template>
  <tr class="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">
    <td class="px-5 py-3">
      <div class="flex items-center gap-3">
        <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase :name="TYPE_ICON[vehicle.type]" :size="18" />
        </span>
        <div>
          <p class="font-semibold text-heading">{{ vehicle.plate }}</p>
          <p class="text-xs text-muted">{{ vehicle.model }}</p>
        </div>
      </div>
    </td>
    <td class="px-5 py-3 text-body">{{ t(`vehicleType.${vehicle.type}`) }}</td>
    <td class="px-5 py-3 text-body">
      {{ vehicle.capacityKg >= 1000 ? `${(vehicle.capacityKg / 1000).toFixed(0)} t` : `${vehicle.capacityKg} kg` }}
    </td>
    <td class="px-5 py-3 text-body">{{ formatKm(vehicle.km, locale) }}</td>
    <td class="px-5 py-3">
      <div class="flex items-center gap-2">
        <div class="h-1.5 w-16 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          <div
            class="h-full rounded-full"
            :class="vehicle.fuel < 25 ? 'bg-error-500' : vehicle.fuel < 50 ? 'bg-warning-500' : 'bg-success-500'"
            :style="{ width: `${vehicle.fuel}%` }"
          />
        </div>
        <span class="text-xs text-muted">{{ vehicle.fuel }}%</span>
      </div>
    </td>
    <td class="px-5 py-3">
      <VehicleStatusPill :status="vehicle.status" />
    </td>
  </tr>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import VehicleStatusPill from './VehicleStatusPill.vue'
import { formatKm } from '@/lib/format'
import type { Vehicle } from '@/data/types'

defineProps<{ vehicle: Vehicle }>()

const { t, locale } = useI18n()

const TYPE_ICON: Record<Vehicle['type'], string> = {
  van: 'truck',
  truck: 'truck',
  carreta: 'truck',
  moto: 'navigation',
}
</script>
