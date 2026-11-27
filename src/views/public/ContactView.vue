<template>
  <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-2xl text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('contact.title') }}</h1>
      <p class="mt-3 text-muted">{{ t('contact.subtitle') }}</p>
    </div>

    <div class="mt-12 grid gap-8 lg:grid-cols-2">
      <div class="space-y-4">
        <div v-for="c in CHANNELS" :key="c.key" class="surface-card flex items-center gap-4 rounded-2xl border p-5 shadow-theme-sm">
          <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase :name="c.icon" :size="20" />
          </span>
          <div>
            <p class="text-sm font-medium text-heading">{{ t(`contact.channels.${c.key}`) }}</p>
            <p class="text-sm text-muted">{{ c.value }}</p>
          </div>
        </div>
      </div>

      <form class="surface-card space-y-4 rounded-2xl border p-6 shadow-theme-sm" @submit.prevent="handleSubmit">
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.form.name') }}</label>
          <input v-model="name" required :class="inputClass" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.form.email') }}</label>
          <input v-model="email" type="email" required :class="inputClass" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.form.message') }}</label>
          <textarea v-model="message" rows="4" required class="w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body focus-ring" />
        </div>
        <button type="submit" class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600">
          <IconBase name="mail" :size="16" /> {{ t('contact.form.submit') }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase.vue'

const CHANNELS = [
  { icon: 'phone', key: 'phone', value: '0800 123 4567' },
  { icon: 'mail', key: 'email', value: 'contato@translog.com' },
  { icon: 'map-pin', key: 'address', value: 'Av. das Nações, 900 — São Paulo, SP' },
]

const { t } = useI18n()
usePageTitle(computed(() => t('nav.contact')))
const ui = useUiStore()

const name = ref('')
const email = ref('')
const message = ref('')

const inputClass = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body focus-ring'

function handleSubmit() {
  ui.notifySuccess(t('contact.sent'))
  name.value = ''
  email.value = ''
  message.value = ''
}
</script>
