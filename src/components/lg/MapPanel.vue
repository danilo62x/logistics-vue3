<template>
  <!--
    Styled map panel — a pure SVG/CSS representation of a delivery map. NO external
    map library or tiles: a subtle dotted grid + abstract "land" blobs form the
    backdrop, while routes are drawn as polylines and stops/vehicles as pins, all
    positioned from abstract 0–100 grid coordinates (see data/types Coord).

    Reused by: public tracking page, route detail, and the live map.
  -->
  <div
    class="relative overflow-hidden rounded-2xl border border-themed"
    :class="className"
    :style="{
      height: typeof height === 'number' ? `${height}px` : height,
      background:
        'radial-gradient(circle at 30% 20%, rgba(70,95,255,0.08), transparent 45%), radial-gradient(circle at 75% 80%, rgba(18,183,106,0.08), transparent 45%), var(--tx-card-bg)',
    }"
  >
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 h-full w-full">
      <!-- dotted grid -->
      <defs>
        <pattern id="lg-grid" width="6.25" height="6.25" patternUnits="userSpaceOnUse">
          <circle cx="0.6" cy="0.6" r="0.4" fill="currentColor" class="text-gray-300 dark:text-gray-700" />
        </pattern>
        <linearGradient id="lg-route" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#465fff" />
          <stop offset="100%" stop-color="#12b76a" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#lg-grid)" />

      <!-- abstract "land" / zone blobs for visual texture -->
      <g class="text-brand-500/5" fill="currentColor">
        <path d="M10 30 Q30 10 50 25 T90 30 Q80 55 55 50 T15 55 Z" opacity="0.5" />
        <ellipse cx="70" cy="78" rx="22" ry="14" opacity="0.4" />
      </g>
    </svg>

    <!-- Route polyline + pins live in a coordinate-aligned SVG overlay -->
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      class="absolute inset-0 h-full w-full overflow-visible"
    >
      <polyline
        v-if="polyPoints"
        :points="polyPoints"
        fill="none"
        stroke="url(#lg-route)"
        stroke-width="0.9"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-dasharray="2.4 1.6"
        vector-effect="non-scaling-stroke"
        :style="{ filter: 'drop-shadow(0 1px 2px rgba(70,95,255,0.25))' }"
      />
    </svg>

    <!-- Pins as absolutely-positioned HTML so labels stay legible (no skew) -->
    <button
      v-for="(pin, i) in pins"
      :key="i"
      type="button"
      :disabled="!pin.onClick"
      class="group absolute -translate-x-1/2 -translate-y-full"
      :class="pin.onClick ? 'cursor-pointer' : 'cursor-default'"
      :style="{ left: `${pin.coord.x}%`, top: `${pin.coord.y}%` }"
      :title="pin.label ?? pin.coord.label"
      @click="pin.onClick && pin.onClick()"
    >
      <span
        class="flex items-center justify-center rounded-full text-[10px] font-bold text-white shadow-theme-md transition-transform"
        :class="pin.selected ? 'h-7 w-7 ring-4 ring-white/60' : 'h-6 w-6 group-hover:scale-110'"
        :style="{ backgroundColor: PIN_COLOR[pin.color ?? 'brand'] }"
      >
        {{ pinLabel(pin) }}
      </span>
      <span
        class="mx-auto block h-1.5 w-1.5 -translate-y-0.5 rotate-45"
        :style="{ backgroundColor: PIN_COLOR[pin.color ?? 'brand'] }"
      />
      <span
        v-if="pin.label ?? pin.coord.label"
        class="pointer-events-none absolute left-1/2 top-full z-10 mt-1 -translate-x-1/2 whitespace-nowrap rounded-md border border-themed bg-card-bg px-2 py-0.5 text-[10px] font-medium text-body opacity-0 shadow-theme-sm transition-opacity group-hover:opacity-100 surface-card"
      >
        {{ pin.label ?? pin.coord.label }}
      </span>
    </button>

    <!-- Current position marker (pulsing) -->
    <span
      v-if="current"
      class="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
      :style="{ left: `${current.x}%`, top: `${current.y}%` }"
    >
      <span class="relative flex h-4 w-4">
        <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
        <span class="relative inline-flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-brand-500 shadow-theme-md" />
      </span>
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Coord } from '@/data/types'

export interface MapPin {
  coord: Coord
  /** label shown on hover / under the pin */
  label?: string
  /** pin color accent */
  color?: 'brand' | 'success' | 'warning' | 'error' | 'gray'
  /** numbered stop marker (route sequence) */
  seq?: number
  /** mark as the origin / destination endpoints */
  kind?: 'origin' | 'destination' | 'stop' | 'vehicle'
  /** mark this pin selected (larger + ring) */
  selected?: boolean
  /** click handler — when present, the pin is interactive */
  onClick?: () => void
}

const props = withDefaults(
  defineProps<{
    /** ordered polyline path drawn between these coords (origin → … → destination) */
    path?: Coord[]
    pins: MapPin[]
    /** current position marker (pulsing) */
    current?: Coord | null
    height?: number | string
    className?: string
  }>(),
  { height: 360, className: '', current: null }
)

const PIN_COLOR: Record<NonNullable<MapPin['color']>, string> = {
  brand: '#465fff',
  success: '#12b76a',
  warning: '#f79009',
  error: '#f04438',
  gray: '#667085',
}

const polyPoints = computed(() =>
  props.path && props.path.length > 1 ? props.path.map((c) => `${c.x},${c.y}`).join(' ') : ''
)

function pinLabel(pin: MapPin): string {
  if (pin.seq != null) return String(pin.seq)
  if (pin.kind === 'vehicle') return '▲'
  if (pin.kind === 'origin') return 'A'
  if (pin.kind === 'destination') return 'B'
  return ''
}
</script>
