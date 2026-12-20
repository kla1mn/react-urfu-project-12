import { notifications } from '@mantine/notifications'

export function showNotice(store, t, key, color, options = {}) {
  notifications.show({
    message: t(key),
    color,
    closeButtonProps: { 'aria-label': t('common.close') },
    ...options,
  }, store)
}

export function notifyOffline(store, t) {
  showNotice(store, t, 'notifications.offline', 'red', { id: 'offline', autoClose: false })
}

export function clearOfflineNotice(store) {
  notifications.hide('offline', store)
}
