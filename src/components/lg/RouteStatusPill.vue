<template>
  <Badge :color="cfg.color" :icon="cfg.icon">
    {{ t(`routeStatus.${status}`) }}
  </Badge>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { RouteStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'gray'

const props = defineProps<{ status: RouteStatus }>()

const { t } = useI18n()

const MAP: Record<RouteStatus, { color: Color; icon: string }> = {
  planejada: { color: 'gray', icon: 'calendar' },
  em_andamento: { color: 'brand', icon: 'truck' },
  concluida: { color: 'success', icon: 'check' },
}

const cfg = computed(() => MAP[props.status])
</script>
