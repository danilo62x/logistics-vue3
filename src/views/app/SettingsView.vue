<template>
  <PageHeader
    :title="t('settings.title')"
    :subtitle="t('settings.subtitle')"
    :crumbs="[{ label: t('appNav.dashboard'), href: '/app', icon: 'dashboard' }, { label: t('settings.title') }]"
  />
  <Tabs v-model="tab" :tabs="tabs">
    <!-- Profile -->
    <template #tab-0>
      <div class="surface-card max-w-xl space-y-4 rounded-2xl border p-6">
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.name') }}</label>
          <input v-model="name" :class="inputClass" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.email') }}</label>
          <input v-model="email" type="email" :class="inputClass" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.company') }}</label>
          <input v-model="company" :class="inputClass" />
        </div>
        <button
          type="button"
          class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="saveProfile"
        >
          <IconBase name="check" :size="16" /> {{ t('settings.save') }}
        </button>
      </div>
    </template>

    <!-- Operation / zones -->
    <template #tab-1>
      <div class="surface-card max-w-xl rounded-2xl border p-6">
        <h3 class="text-sm font-semibold text-heading">{{ t('settings.operation.zonesTitle') }}</h3>
        <p class="mt-1 text-xs text-muted">{{ t('settings.operation.zonesDesc') }}</p>
        <ul class="mt-4 divide-y divide-themed">
          <li v-for="z in ZONES" :key="z" class="flex items-center justify-between py-3">
            <span class="flex items-center gap-2 text-sm text-body">
              <IconBase name="map-pin" :size="16" class="text-muted" /> {{ z }}
            </span>
            <SwitchToggle v-model="zones[z]" />
          </li>
        </ul>
      </div>
    </template>

    <!-- Notifications -->
    <template #tab-2>
      <div class="surface-card max-w-xl rounded-2xl border p-6">
        <ul class="divide-y divide-themed">
          <li v-for="k in NOTIF_KEYS" :key="k" class="flex items-center justify-between py-3">
            <div>
              <p class="text-sm font-medium text-heading">{{ t(`settings.notifications.${k}.title`) }}</p>
              <p class="text-xs text-muted">{{ t(`settings.notifications.${k}.desc`) }}</p>
            </div>
            <SwitchToggle v-model="prefs[k]" />
          </li>
        </ul>
      </div>
    </template>
  </Tabs>
</template>

<script setup lang="ts">
import { computed, ref, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs, { type TabItem } from '@/components/ui/Tabs.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(computed(() => t('settings.title')))
const auth = useAuthStore()
const ui = useUiStore()

const tab = ref(0)
const tabs = computed<TabItem[]>(() => [
  { label: t('settings.tabs.profile'), icon: 'user' },
  { label: t('settings.tabs.operation'), icon: 'route' },
  { label: t('settings.tabs.notifications'), icon: 'bell' },
])

const inputClass = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring'

const name = ref(auth.user?.name ?? '')
const email = ref(auth.user?.email ?? '')
const company = ref(auth.user?.company ?? '')

function saveProfile() {
  auth.updateProfile({ name: name.value, email: email.value, company: company.value })
  ui.notifySuccess(t('settings.saved'))
}

const ZONES = ['Sudeste', 'Sul', 'Nordeste', 'Centro-Oeste', 'Norte']
const zones = reactive<Record<string, boolean>>({
  Sudeste: true,
  Sul: true,
  Nordeste: true,
  'Centro-Oeste': false,
  Norte: false,
})

const NOTIF_KEYS = ['delivered', 'late', 'routeStart', 'maintenance']
const prefs = reactive<Record<string, boolean>>({ delivered: true, late: true, routeStart: false, maintenance: true })
</script>
