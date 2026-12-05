<template>
  <BOX :title="t('content.diy.title')" class="box">
    <div class="box-inner">
      <div class="select-row" data-guide="video-audio-quality">
        <div class="select-item">
          <label class="label-sm">{{ t('content.diy.video') }}</label>
          <DiySelect
            v-model="selectedVideoId"
            :options="videoQualityOptions"
            class="select-sm"
          />
        </div>
        <div class="select-item">
          <label class="label-sm">{{ t('content.diy.audio') }}</label>
          <DiySelect
            v-model="selectedAudioId"
            :options="audioQualityOptions"
            class="select-sm"
          />
        </div>
      </div>
      <div class="select-row">
        <div class="select-item">
          <label class="label-sm">{{ t('content.diy.format') }}</label>
          <DiySelect
            v-model="selectedContainerFormat"
            data-guide="container-format"
            :options="containerFormatOptions"
            class="select-sm"
          />
        </div>
        <BBB class="btn-download" data-guide="custom-download" @click="handleDownload">{{ t('content.diy.download') }}</BBB>
      </div>
      <p class="warning-text">{{ t('content.diy.cpuWarning') }}</p>
      <div class="mp3-row">
        <button type="button" class="mp3-action" :disabled="startingMp3" @click="requestMp3">
          {{ t('content.mp3.action') }}
        </button>
      </div>
    </div>
  </BOX>
  <Teleport to="body">
    <dialog ref="warningDialog" class="mp3-dialog" aria-labelledby="mp3-dialog-title" aria-describedby="mp3-warning mp3-transfer-note">
      <form @submit.prevent="confirmMp3">
        <h2 id="mp3-dialog-title">{{ t('content.mp3.title') }}</h2>
        <p id="mp3-warning">{{ t('content.mp3.warning') }}</p>
        <p id="mp3-transfer-note">{{ t('content.mp3.transferNote') }}</p>
        <label class="mp3-warning-option">
          <input v-model="skipNextTime" type="checkbox" />
          {{ t('content.mp3.skipWarning') }}
        </label>
        <div class="mp3-dialog-actions">
          <button type="button" class="mp3-action" autofocus @click="warningDialog?.close()">{{ t('content.mp3.cancel') }}</button>
          <button type="submit" class="mp3-action mp3-confirm">{{ t('content.mp3.confirm') }}</button>
        </div>
      </form>
    </dialog>
  </Teleport>
</template>

<script lang="ts" setup>
import { ref, computed, onDeactivated, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import DiySelect from '@/components/TxSelect.vue'
import BOX from '@/components/BoxStyle.vue'
import BBB from '@/components/DiyButtom.vue'
import NotificationPlugin from 'tdesign-vue-next/es/notification/plugin'
import { useUrlStore } from '@/stores/urlStore'
import { startDownload } from '@/services/desktop'
import { useFormatStore } from '@/stores/formatStore'
import { useSettingsStore } from '@/stores/settingsStore'

const { t } = useI18n()
const urlStore = useUrlStore()
const formatStore = useFormatStore()
const { formats } = storeToRefs(formatStore)
const settingsStore = useSettingsStore()
const warningDialog = ref<HTMLDialogElement>()
const skipNextTime = ref(false)
const startingMp3 = ref(false)
let pendingMp3Url = ''
onDeactivated(() => warningDialog.value?.close())

function isMediaUrl(url: string) {
  try { return ['http:', 'https:'].includes(new URL(url).protocol) }
  catch { return false }
}

function requestMp3() {
  if (startingMp3.value || warningDialog.value?.open) return
  const url = urlStore.currentUrl.trim()
  if (!isMediaUrl(url)) {
    NotificationPlugin.warning({
      title: t('links.notice.title'),
      content: t(url ? 'links.notice.invalidUrl' : 'links.notice.pasteFirst'),
    })
    return
  }
  if (settingsStore.skipMp3Warning) {
    void convertToMp3(url)
    return
  }
  pendingMp3Url = url
  skipNextTime.value = false
  warningDialog.value?.showModal()
}

function confirmMp3() {
  if (!warningDialog.value?.open) return
  warningDialog.value.close()
  if (skipNextTime.value) settingsStore.setSkipMp3Warning(true)
  void convertToMp3(pendingMp3Url)
}

async function convertToMp3(url: string) {
  startingMp3.value = true
  try { await startDownload({ url, kind: 'audio_mp3' }) }
  finally { startingMp3.value = false }
}

const videoQualityOptions = computed(() => {
  return formats.value
    .filter((file) => file.vcodec !== 'none' && file.acodec === 'none')
    .map((file) => ({
      label: `${file.resolution || 'N/A'} (${file.ext})`,
      value: file.id,
    }))
})

const audioQualityOptions = computed(() => {
  return formats.value
    .filter((file) => file.acodec !== 'none' && file.vcodec === 'none')
    .map((file) => ({
      label: `${file.acodec} (${file.ext})`,
      value: file.id,
    }))
})

const containerFormatOptions = ref([
  { label: 'MP4', value: 'mp4' },
  { label: 'MKV', value: 'mkv' },
  { label: 'WebM', value: 'webm' },
])

const selectedVideoId = ref<string | undefined>(undefined)
const selectedAudioId = ref<string | undefined>(undefined)
const selectedContainerFormat = ref('mp4')

watch(videoQualityOptions, (newOptions) => {
  selectedVideoId.value = newOptions.length > 0 ? newOptions[0].value : undefined
})

watch(audioQualityOptions, (newOptions) => {
  selectedAudioId.value = newOptions.length > 0 ? newOptions[0].value : undefined
})

const handleDownload = () => {
  if (!urlStore.currentUrl) {
    NotificationPlugin.warning({ title: t('content.titles.operation'), content: t('content.diy.analyzeFirst') })
    return
  }
  if (!selectedVideoId.value || !selectedAudioId.value) {
    NotificationPlugin.warning({ title: t('content.titles.operation'), content: t('content.diy.chooseVideoAudio') })
    return
  }

  NotificationPlugin.info({ title: t('content.titles.system'), content: t('content.diy.started'), duration: 5000 })
  void startDownload({ url: urlStore.analyzedUrl, kind: 'combined', videoId: selectedVideoId.value, audioId: selectedAudioId.value, containerFormat: selectedContainerFormat.value })
}
</script>

<style lang="scss" scoped>
.box-inner {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  width: 100%;
}

.select-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.3rem;
  align-items: end;
}

.select-item {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.label-sm {
  font-size: 0.65rem;
  font-weight: 600;
  color: #333;
}

.select-sm {
  height: 1.8rem;
}

.select-sm :deep(.t-select) {
  height: 1.8rem;
  font-size: 0.75rem;
}

.btn-download {
  min-width: 4rem;
  padding: 0.25rem 0.5rem !important;
  font-size: 0.8rem !important;
  height: 1.8rem !important;
  justify-self: start;
}

.warning-text {
  font-size: 0.6rem;
  color: #888;
  margin: 0;
  text-align: center;
}

.mp3-row {
  margin-top: 0.5rem;
  padding-top: 0.55rem;
  border-top: 1px solid var(--ui-border);
}
.mp3-action {
  border: 1px solid var(--ui-border);
  border-radius: 8px;
  background: #fff;
  color: var(--ui-accent);
  padding: 0.4rem 0.7rem;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}
.mp3-action:hover:not(:disabled) {
  border-color: var(--ui-accent);
}
.mp3-action:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.mp3-dialog {
  box-sizing: border-box;
  width: min(460px, calc(100vw - 2rem));
  border: 1px solid var(--ui-border);
  border-radius: 14px;
  padding: 24px;
  color: var(--ui-text);
}
.mp3-dialog::backdrop {
  background: rgba(11, 28, 49, 0.5);
}
.mp3-dialog h2 {
  margin: 0 0 12px;
  font-size: 19px;
}
.mp3-dialog p {
  margin: 0 0 8px;
  line-height: 1.55;
}
.mp3-warning-option {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  cursor: pointer;
}
.mp3-warning-option input {
  accent-color: var(--ui-accent);
}
.mp3-dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 20px;
}
.mp3-confirm {
  border-color: var(--ui-accent);
  background: var(--ui-accent);
  color: #fff;
}
</style>
