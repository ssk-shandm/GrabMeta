import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Settings } from '@/types/desktop'

const MP3_WARNING_KEY = 'grabmeta.hide-conversion-warning'

function readSkipMp3Warning() {
  try { return globalThis.localStorage?.getItem(MP3_WARNING_KEY) === 'true' }
  catch { return false }
}

export const useSettingsStore = defineStore('settings', () => {
  const downloadPath = ref('')
  const retryTimes = ref('10')
  const concurrentFragments = ref(8)
  const proxyEnabled = ref(false)
  const proxyUrl = ref('http://127.0.0.1:7890')
  const initialized = ref(false)
  const skipMp3Warning = ref(readSkipMp3Warning())
  function setSkipMp3Warning(value: boolean) {
    skipMp3Warning.value = value
    try { globalThis.localStorage?.setItem(MP3_WARNING_KEY, String(value)) }
    catch { /* The preference still applies for this session. */ }
  }

  function applySettings(settings: Settings) {
    downloadPath.value = settings.downloadPath
    retryTimes.value = settings.retryTimes
    concurrentFragments.value = settings.concurrentFragments ?? 8
    proxyEnabled.value = settings.proxyEnabled ?? false
    proxyUrl.value = settings.proxyUrl ?? 'http://127.0.0.1:7890'
  }
  return { downloadPath, retryTimes, concurrentFragments, proxyEnabled, proxyUrl, initialized, applySettings, skipMp3Warning, setSkipMp3Warning }
})
