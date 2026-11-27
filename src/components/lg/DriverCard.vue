<template>
  <div class="surface-card flex items-center gap-4 rounded-2xl border p-4 shadow-theme-sm">
    <Avatar :src="driver.photo" :name="driver.name" size="lg" />
    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-2">
        <p class="truncate text-sm font-semibold text-heading">{{ driver.name }}</p>
        <PresenceDot :status="driver.status" />
      </div>
      <p class="text-xs text-muted">CNH {{ driver.cnhCategory }} · {{ driver.cnh }}</p>
      <div class="mt-1 flex items-center gap-3 text-xs text-muted">
        <span class="inline-flex items-center gap-1">
          <IconBase name="package" :size="13" /> {{ t('drivers.deliveries', { count: driver.deliveries }) }}
        </span>
        <span class="inline-flex items-center gap-1">
          <IconBase name="check-circle" :size="13" /> {{ driver.onTimeRate }}%
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Avatar from '@/components/ui/Avatar.vue'
import IconBase from '@/components/ui/IconBase.vue'
import PresenceDot from './PresenceDot.vue'
import type { Driver } from '@/data/types'

defineProps<{ driver: Driver }>()

const { t } = useI18n()
</script>
