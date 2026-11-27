<template>
  <Badge :color="cfg.color" :icon="cfg.icon">
    {{ t(`shipmentStatus.${status}`) }}
  </Badge>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { ShipmentStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const props = defineProps<{ status: ShipmentStatus }>()

const { t } = useI18n()

const MAP: Record<ShipmentStatus, { color: Color; icon: string }> = {
  criado: { color: 'gray', icon: 'package' },
  coletado: { color: 'brand', icon: 'box' },
  em_transito: { color: 'brand', icon: 'truck' },
  saiu_entrega: { color: 'warning', icon: 'navigation' },
  entregue: { color: 'success', icon: 'check' },
  falha: { color: 'error', icon: 'alert-triangle' },
}

const cfg = computed(() => MAP[props.status])
</script>
