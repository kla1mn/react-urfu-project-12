import { useTranslation } from 'react-i18next'
import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'
import { Notifications } from '@mantine/notifications'
import { useEffect } from 'react'
import { Anchor, Container, createTheme, MantineProvider, Stack, Text, Title } from '@mantine/core'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router'
import { useAuthStore, useStores } from './stores.js'
import Chat from './Chat.jsx'
import AuthPage from './AuthPage.jsx'
import { notifyOffline, clearOfflineNotice } from './notifications.js'
import Header from './Header.jsx'

const theme = createTheme({
  components: {
    Text: Text.extend({
      styles: (_, { variant }) => variant === 'message'
        ? { root: { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } }
        : {},
    }),
  },
})

function ChatPage({ socket }) {
  const token = useAuthStore((state) => state.token)
  return token ? <Chat socket={socket} /> : <Navigate to="/login" replace />
}

function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <Container component="main" size="xs" py="xl">
      <Stack align="flex-start">
        <Title order={1}>{t('notFound.title')}</Title>
        <Anchor component={Link} to="/">{t('notFound.home')}</Anchor>
      </Stack>
    </Container>
  )
}

export default function App({ socket }) {
  const { t } = useTranslation()
  const { notices } = useStores()
  useEffect(() => {
    let reported = false
    const offline = () => {
      if (!reported) notifyOffline(notices, t)
      reported = true
    }
    const recover = () => {
      if (navigator.onLine && socket.connected) {
        reported = false
        clearOfflineNotice(notices)
      }
    }
    if (!navigator.onLine) offline()
    window.addEventListener('offline', offline)
    window.addEventListener('online', recover)
    socket.on('disconnect', offline)
    socket.on('connect_error', offline)
    socket.on('connect', recover)
    return () => {
      window.removeEventListener('offline', offline)
      window.removeEventListener('online', recover)
      socket.off('disconnect', offline)
      socket.off('connect_error', offline)
      socket.off('connect', recover)
      clearOfflineNotice(notices)
    }
  }, [socket, t, notices])

  return (
    <MantineProvider theme={theme}>
      <Notifications store={notices} />
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path="/" element={<ChatPage socket={socket} />} />
          <Route path="/login" element={<AuthPage key="login" />} />
          <Route path="/signup" element={<AuthPage key="signup" signup />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </MantineProvider>
  )
}
