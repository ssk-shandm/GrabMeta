<template>
  <section class="settings-page surface-card">
    <ProxySettings />
    <div class="settings-list">
      <label class="setting-row warning-setting">
        <span>{{ $t('settings.skipMp3Warning') }}</span>
        <input v-model="skipMp3Warning" type="checkbox" />
      </label>
      <div class="setting-row">
        <div class="setting-copy">
          <h2>{{ $t('settings.autoUpdate.title') }}</h2>
          <p>{{ $t('settings.autoUpdate.description') }}</p>
        </div>
        <label class="switch-control">
          <input
            v-model="updateState.autoCheck"
            type="checkbox"
            :aria-label="$t('settings.autoUpdate.switchLabel')"
            @change="appUpdater.savePreference"
          />
          <span class="switch-track" aria-hidden="true"><span /></span>
        </label>
      </div>
      <div class="setting-row">
        <div class="setting-copy">
          <h2>{{ $t('settings.manualUpdate.title') }}</h2>
          <p>{{ $t('settings.manualUpdate.description') }}</p>
        </div>
        <button class="update-action" data-guide="check-updates" type="button" :disabled="updateBusy || toolManager.busy" @click="appUpdater.checkAndInstall()">
          {{ updateBusy ? $t('settings.manualUpdate.busy') : $t('settings.manualUpdate.action') }}
        </button>
      </div>
    </div>
    <div v-if="updateState.message" class="update-status" :class="{ 'is-error': updateState.phase === 'error' }" role="status" aria-live="polite">
      <p>{{ updateState.message }}</p>
      <progress v-if="updateState.phase === 'downloading'" :value="updateState.progress ?? undefined" max="100" :aria-label="$t('settings.updateProgress')" />
      <span v-if="updateState.phase === 'downloading' && updateState.progress !== null">{{ updateState.progress }}%</span>
    </div>
    <p v-if="updateState.preferenceError" class="update-status is-error" role="alert">{{ updateState.preferenceError }}</p>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ProxySettings from '@/components/ProxySettings.vue'
import { toolManager } from '@/services/tools'
import { appUpdater } from '@/services/updater'
import { useSettingsStore } from '@/stores/settingsStore'

const settings = useSettingsStore()
const skipMp3Warning = computed({
  get: () => settings.skipMp3Warning,
  set: (value: boolean) => settings.setSkipMp3Warning(value),
})
const updateState = appUpdater.state
const updateBusy = computed(() => ['checking', 'waiting', 'downloading', 'installing'].includes(updateState.phase))
</script>

<style scoped>
.settings-page {
  max-width: 820px;
  margin: 0 auto;
  padding: 28px clamp(24px, 4vw, 48px) 34px;
  box-sizing: border-box;
}
.settings-list {
  margin-top: 24px;
  border: 1px solid var(--ui-border);
  border-radius: 14px;
  overflow: hidden;
}
.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 19px 18px;
  background: #fbfdff;
  transition: background-color var(--motion-duration) ease;
}
.setting-row + .setting-row { border-top: 1px solid var(--ui-border); }
.setting-row:hover { background: #f5f9ff; }
.setting-copy { min-width: 0; }
.setting-copy h2, .warning-setting { margin: 0; font-size: 14px; font-weight: 650; }
.setting-copy p { margin: 7px 0 0; color: var(--ui-text-muted); font-size: 12px; line-height: 1.7; }
.warning-setting, .warning-setting input { cursor: pointer; }
.warning-setting input { margin: 0; accent-color: var(--ui-accent); }
.switch-control { position: relative; display: inline-flex; flex: 0 0 auto; cursor: pointer; }
.switch-control input { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.switch-track { display: inline-flex; align-items: center; width: 44px; height: 24px; padding: 3px; border-radius: 999px; background: #d6e0ec; box-sizing: border-box; transition: background-color var(--motion-duration) ease; }
.switch-track span { width: 18px; height: 18px; border-radius: 50%; background: #fff; box-shadow: 0 2px 6px rgba(35, 55, 85, 0.2); transition: transform var(--motion-duration) ease; }
.switch-control input:checked + .switch-track { background: var(--ui-accent); }
.switch-control input:checked + .switch-track span { transform: translateX(20px); }
.switch-control input:focus-visible + .switch-track, .update-action:focus-visible { outline: 3px solid #80b8f8; outline-offset: 3px; }
.update-action { flex: 0 0 auto; padding: 9px 13px; border: 1px solid var(--ui-accent); border-radius: 9px; background: var(--ui-accent); color: #fff; font: inherit; font-size: 12px; cursor: pointer; transition: opacity var(--motion-duration) ease, transform var(--motion-duration) ease; }
.update-action:hover:not(:disabled) { transform: translateY(-1px); }
.update-action:disabled { opacity: 0.55; cursor: wait; }
.update-status { margin-top: 16px; padding: 12px 14px; border-radius: 10px; background: #edf5ff; color: var(--ui-accent); font-size: 12px; }
.update-status p { margin: 0 0 6px; line-height: 1.7; overflow-wrap: anywhere; }
.update-status progress { width: min(260px, 100%); accent-color: var(--ui-accent); margin-right: 10px; }
.update-status.is-error { background: #fff0ee; color: #b53a2d; }
@media (max-width: 760px) {
  .settings-page { padding: 24px 22px 28px; }
}
@media (max-width: 520px) {
  .setting-row:not(.warning-setting) { flex-direction: column; align-items: flex-start; gap: 14px; }
}
</style>
