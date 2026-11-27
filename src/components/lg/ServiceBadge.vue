<template>
  <Badge :color="color" :icon="icon" variant="soft">
    {{ t(`service.${service}`) }}
  </Badge>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { ServiceType } from '@/data/types'

const props = defineProps<{ service: ServiceType }>()

const { t } = useI18n()

const color = computed<'brand' | 'warning' | 'gray'>(() =>
  props.service === 'expresso' ? 'brand' : props.service === 'carga' ? 'warning' : 'gray'
)
const icon = computed(() => (props.service === 'expresso' ? 'zap' : props.service === 'carga' ? 'box' : 'package'))
</script>
