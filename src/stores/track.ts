import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useTrackStore = defineStore(
  'lg-track',
  () => {
    /** current draft value in the public tracking input */
    const draft = ref('')
    /** last successfully tracked code (persisted so /rastrear remembers it) */
    const lastCode = ref('')

    function setDraft(v: string) {
      draft.value = v
    }

    function setLastCode(code: string) {
      lastCode.value = code
      draft.value = code
    }

    function clear() {
      draft.value = ''
      lastCode.value = ''
    }

    return { draft, lastCode, setDraft, setLastCode, clear }
  },
  {
    persist: {
      key: 'lg-track',
      pick: ['lastCode'],
    },
  }
)
