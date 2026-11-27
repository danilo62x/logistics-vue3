<template>
  <PageHeader
    :title="t('drivers.title')"
    :subtitle="t('drivers.subtitle')"
    :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('drivers.title') }]"
  />
  <Tabs v-model="tab" :tabs="tabs">
    <template #tab-0>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <DriverCard v-for="d in ops.drivers" :key="d.id" :driver="d" />
      </div>
    </template>
    <template #tab-1>
      <div class="surface-card overflow-hidden rounded-2xl border">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b border-themed text-muted">
                <th class="px-5 py-3 font-medium">{{ t('vehicles.columns.plate') }}</th>
                <th class="px-5 py-3 font-medium">{{ t('vehicles.columns.type') }}</th>
                <th class="px-5 py-3 font-medium">{{ t('vehicles.columns.capacity') }}</th>
                <th class="px-5 py-3 font-medium">{{ t('vehicles.columns.km') }}</th>
                <th class="px-5 py-3 font-medium">{{ t('vehicles.columns.fuel') }}</th>
                <th class="px-5 py-3 font-medium">{{ t('vehicles.columns.status') }}</th>
              </tr>
            </thead>
            <tbody>
              <VehicleRow v-for="v in ops.vehicles" :key="v.id" :vehicle="v" />
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </Tabs>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useOpsStore } from '@/stores/ops'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs, { type TabItem } from '@/components/ui/Tabs.vue'
import DriverCard from '@/components/lg/DriverCard.vue'
import VehicleRow from '@/components/lg/VehicleRow.vue'

const { t } = useI18n()
usePageTitle(computed(() => t('drivers.title')))
const ops = useOpsStore()

const tab = ref(0)
const tabs = computed<TabItem[]>(() => [
  { label: t('drivers.tabDrivers'), icon: 'wheel' },
  { label: t('drivers.tabFleet'), icon: 'truck' },
])
</script>
