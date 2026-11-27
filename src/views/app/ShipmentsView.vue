<template>
  <PageHeader
    :title="t('shipments.title')"
    :subtitle="t('shipments.subtitle')"
    :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('shipments.title') }]"
  />

  <div class="space-y-5">
    <FilterBar :filters="ops.filters" @change="onFilterChange" @reset="onReset" />

    <div class="surface-card overflow-hidden rounded-2xl border">
      <EmptyState
        v-if="pageData.total === 0"
        icon="package"
        :title="t('shipments.emptyTitle')"
        :description="t('shipments.emptyDesc')"
      />
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-themed text-muted">
              <th class="px-5 py-3 font-medium">{{ t('shipments.columns.code') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('shipments.columns.route') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('shipments.columns.service') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('shipments.columns.weight') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('shipments.columns.status') }}</th>
              <th class="px-5 py-3 font-medium">{{ t('shipments.columns.eta') }}</th>
              <th class="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="s in pageData.rows"
              :key="s.id"
              class="cursor-pointer border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5"
              @click="selectedId = s.id"
            >
              <td class="px-5 py-3 font-medium text-brand-600 dark:text-brand-400">{{ s.code }}</td>
              <td class="px-5 py-3 text-body">
                <span class="flex items-center gap-1.5">
                  {{ s.origin.city.split(',')[0] }}
                  <IconBase name="arrow-right" :size="12" class="text-muted" />
                  {{ s.destination.city.split(',')[0] }}
                </span>
              </td>
              <td class="px-5 py-3"><ServiceBadge :service="s.service" /></td>
              <td class="px-5 py-3 text-body">{{ formatWeight(s.weight, locale) }}</td>
              <td class="px-5 py-3"><StatusPill :status="s.status" /></td>
              <td class="px-5 py-3"><EtaBadge :iso="s.eta" :status="s.status" /></td>
              <td class="px-5 py-3 text-right">
                <IconBase name="chevron-right" :size="16" class="text-muted" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="pageData.total > 0" class="border-t border-themed p-4">
        <Pagination
          :page="pageData.page"
          :page-count="pageData.pageCount"
          :total="pageData.total"
          :page-size="PAGE_SIZE"
          @change="page = $event"
        />
      </div>
    </div>
  </div>

  <ShipmentDrawer :shipment="selected" @close="selectedId = null" />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useOpsStore } from '@/stores/ops'
import { filterShipments, paginate, type ShipmentFilters } from '@/data/query'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/lg/FilterBar.vue'
import StatusPill from '@/components/lg/StatusPill.vue'
import ServiceBadge from '@/components/lg/ServiceBadge.vue'
import EtaBadge from '@/components/lg/EtaBadge.vue'
import ShipmentDrawer from '@/components/lg/ShipmentDrawer.vue'
import Pagination from '@/components/ui/Pagination.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import { formatWeight } from '@/lib/format'

const PAGE_SIZE = 10

const { t, locale } = useI18n()
usePageTitle(computed(() => t('shipments.title')))
const ops = useOpsStore()

const page = ref(1)
const selectedId = ref<number | null>(null)

const filtered = computed(() => filterShipments(ops.shipments, ops.filters))
const pageData = computed(() => paginate(filtered.value, page.value, PAGE_SIZE))
const selected = computed(() => ops.shipments.find((s) => s.id === selectedId.value) ?? null)

function onFilterChange(patch: Partial<ShipmentFilters>) {
  ops.setFilters(patch)
  page.value = 1
}

function onReset() {
  ops.resetFilters()
  page.value = 1
}
</script>
