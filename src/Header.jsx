import { useTranslation } from 'react-i18next'
import { Anchor, Button, Container, Group, Paper } from '@mantine/core'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import { useAuthStore } from './authStore.js'
import { useChatStore } from './chatStore.js'

export default function Header() {
  const { t } = useTranslation()
  const token = useAuthStore((state) => state.token)
  const clearSession = useAuthStore((state) => state.clearSession)
  const client = useQueryClient()
  const navigate = useNavigate()

  function logout() {
    clearSession()
    client.clear()
    useChatStore.setState(useChatStore.getInitialState())
    navigate('/login', { replace: true })
  }

  return (
    <Paper component="header" withBorder radius={0}>
      <title>{t('app.name')}</title>
      <Container size="lg" py="sm">
        <Group justify="space-between">
          <Anchor component={Link} to="/" fw={700} size="lg">{t('app.name')}</Anchor>
          {token && <Button onClick={logout}>{t('app.logout')}</Button>}
        </Group>
      </Container>
    </Paper>
  )
}
