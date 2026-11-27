<template>
  <Badge :color="cfg.color" :icon="cfg.icon">
    {{ t(`vehicleStatus.${status}`) }}
  </Badge>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { VehicleStatus } from '@/data/types'

const props = defineProps<{ status: VehicleStatus }>()

const { t } = useI18n()

const STATUS: Record<VehicleStatus, { color: 'success' | 'warning' | 'gray'; icon: string }> = {
  ativo: { color: 'success', icon: 'check' },
  manutencao: { color: 'warning', icon: 'settings' },
  inativo: { color: 'gray', icon: 'x' },
}

const cfg = computed(() => STATUS[props.status])
</script>
