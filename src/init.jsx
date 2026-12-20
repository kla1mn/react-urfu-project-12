import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import ru from './locales/ru.json'
import { showNotice } from './notifications.js'
import { createNotificationsStore } from '@mantine/notifications'
import { createAuthStore } from './authStore.js'
import { createChatStore } from './chatStore.js'
import { StoresContext } from './stores.js'
import App from './App.jsx'

export default async function init(socket) {
  const i18n = createInstance()
  await i18n.use(initReactI18next).init({
    lng: 'ru',
    fallbackLng: 'ru',
    resources: { ru: { translation: ru } },
    interpolation: { escapeValue: false },
  })
  const stores = {
    auth: createAuthStore(),
    chat: createChatStore(),
    notices: createNotificationsStore(),
  }
  const queryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: () => {
        if (navigator.onLine && socket.connected) {
          showNotice(stores.notices, i18n.t, 'chat.loadFailed', 'red', { id: 'chat-load-error' })
        }
      },
    }),
  })
  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <StoresContext.Provider value={stores}>
          <App socket={socket} />
        </StoresContext.Provider>
      </QueryClientProvider>
    </I18nextProvider>
  )
}
