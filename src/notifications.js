import { notifications } from '@mantine/notifications'

export function showNotice(t, key, color, options = {}) {
  notifications.show({
    message: t(key),
    color,
    closeButtonProps: { 'aria-label': t('common.close') },
    ...options,
  })
}

export function notifyOffline(t) {
  showNotice(t, 'notifications.offline', 'red', { id: 'offline', autoClose: false })
}

export function clearOfflineNotice() {
  notifications.hide('offline')
}
