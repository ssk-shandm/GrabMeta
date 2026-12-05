import type zhCN from '../zh-CN/settings'

const messages: typeof zhCN = {
  skipMp3Warning: 'Do not show the MP3 conversion warning again',
  autoUpdate: {
    title: 'Automatic update checks',
    description: 'On startup, check the project’s GitHub Releases. When a new stable release is found, it is downloaded and installed automatically. Installation is postponed while tasks are running.',
    switchLabel: 'Turn on automatic update checks for the project',
  },
  manualUpdate: {
    title: 'Manual update',
    description: 'Check for and install the latest stable release manually, even if automatic updates are off. The app restarts after installation.',
    action: 'Check and install update',
    busy: 'Update in progress…',
  },
  updateProgress: 'Update download progress',
}

export default messages
