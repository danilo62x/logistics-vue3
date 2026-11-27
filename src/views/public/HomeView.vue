<template>
  <!-- Hero -->
  <section class="relative overflow-hidden">
    <div class="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-white dark:from-gray-900 dark:via-gray-dark dark:to-gray-900" />
    <div class="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
      <div>
        <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
          <IconBase name="truck" :size="14" /> {{ t('landing.badge') }}
        </span>
        <h1 class="mt-5 text-title-md font-bold leading-tight text-heading sm:text-title-lg">
          {{ t('landing.heroTitle') }}
        </h1>
        <p class="mt-5 max-w-lg text-base text-muted">{{ t('landing.heroSubtitle') }}</p>

        <form class="mt-8 flex max-w-md flex-col gap-3 sm:flex-row" @submit.prevent="handleTrack">
          <div class="relative flex-1">
            <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
              <IconBase name="search" :size="18" />
            </span>
            <input
              v-model="code"
              :placeholder="t('landing.trackPlaceholder')"
              class="h-12 w-full rounded-xl border border-themed bg-card-bg pl-11 pr-3 text-sm text-body shadow-theme-xs surface-card focus-ring"
            />
          </div>
          <button type="submit" class="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
            <IconBase name="map-pin" :size="16" /> {{ t('landing.trackCta') }}
          </button>
        </form>
        <p class="mt-2 text-xs text-muted">{{ t('landing.trackHint') }}</p>

        <div class="mt-8 flex flex-wrap gap-3">
          <RouterLink to="/cotacao" class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
            {{ t('nav.getQuote') }} <IconBase name="arrow-right" :size="16" />
          </RouterLink>
          <RouterLink to="/servicos" class="flex h-11 items-center rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
            {{ t('nav.services') }}
          </RouterLink>
        </div>
      </div>

      <div class="relative">
        <MapPanel
          :pins="heroPins"
          :path="[HUBS.saoPaulo, HUBS.brasilia, HUBS.salvador]"
          :current="{ x: 53, y: 50, label: '' }"
          :height="400"
          class-name="shadow-theme-lg"
        />
      </div>
    </div>
  </section>

  <!-- Stats -->
  <section class="border-y border-themed surface-card">
    <div class="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
      <div v-for="s in STATS" :key="s.key" class="text-center">
        <p class="text-title-sm font-bold text-brand-600 dark:text-brand-400">{{ s.value }}</p>
        <p class="mt-1 text-sm text-muted">{{ t(`landing.stats.${s.key}`) }}</p>
      </div>
    </div>
  </section>

  <!-- Services -->
  <section id="features" class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-2xl text-center">
      <h2 class="text-title-sm font-bold text-heading">{{ t('landing.servicesTitle') }}</h2>
      <p class="mt-3 text-muted">{{ t('landing.servicesSubtitle') }}</p>
    </div>
    <div class="mt-10 grid gap-6 md:grid-cols-3">
      <div v-for="key in SERVICE_KEYS" :key="key" class="surface-card rounded-2xl border p-6 shadow-theme-sm">
        <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase :name="SERVICE_ICON[key]" :size="24" />
        </span>
        <h3 class="mt-4 text-lg font-semibold text-heading">{{ t(`service.${key}`) }}</h3>
        <p class="mt-2 text-sm text-muted">{{ t(`landing.serviceDesc.${key}`) }}</p>
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section class="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
    <div class="overflow-hidden rounded-3xl bg-brand-500 px-8 py-14 text-center text-white shadow-theme-lg">
      <h2 class="text-title-sm font-bold">{{ t('landing.ctaTitle') }}</h2>
      <p class="mx-auto mt-3 max-w-xl text-brand-50">{{ t('landing.ctaSubtitle') }}</p>
      <RouterLink to="/cotacao" class="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-7 text-sm font-semibold text-brand-600 transition hover:bg-brand-50">
        {{ t('nav.getQuote') }} <IconBase name="arrow-right" :size="16" />
      </RouterLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useTrackStore } from '@/stores/track'
import IconBase from '@/components/ui/IconBase.vue'
import MapPanel, { type MapPin } from '@/components/lg/MapPanel.vue'
import { HUBS } from '@/data/mock'

const SERVICE_KEYS = ['expresso', 'economico', 'carga'] as const
const SERVICE_ICON: Record<(typeof SERVICE_KEYS)[number], string> = { expresso: 'zap', economico: 'package', carga: 'box' }

const STATS = [
  { value: '98.4%', key: 'onTime' },
  { value: '2.1M', key: 'deliveries' },
  { value: '1.2k', key: 'cities' },
  { value: '380', key: 'vehicles' },
]

const { t } = useI18n()
usePageTitle()
const router = useRouter()
const track = useTrackStore()
const code = ref(track.draft)

const heroPins: MapPin[] = [
  { coord: HUBS.saoPaulo, kind: 'origin', color: 'brand', label: HUBS.saoPaulo.label },
  { coord: HUBS.brasilia, kind: 'stop', color: 'gray', seq: 2 },
  { coord: HUBS.salvador, kind: 'destination', color: 'success', label: HUBS.salvador.label },
]

function handleTrack() {
  if (!code.value.trim()) return
  track.setDraft(code.value.trim())
  router.push(`/rastrear?code=${encodeURIComponent(code.value.trim())}`)
}
</script>
