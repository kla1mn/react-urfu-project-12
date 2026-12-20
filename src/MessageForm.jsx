import { useTranslation } from 'react-i18next'
import { Box, Button, Flex, Text, TextInput } from '@mantine/core'
import { useForm } from '@mantine/form'
import { useQueryClient } from '@tanstack/react-query'
import { cleanText } from './profanity.js'
import { useAuthStore, useStores } from './stores.js'
import { routes } from './routes.js'
import { cacheMessage, chatRequest } from './chatApi.js'

export default function MessageForm({ channelId, connected }) {
  const { t } = useTranslation()
  const { auth } = useStores()
  const username = useAuthStore((state) => state.username)
  const client = useQueryClient()
  const form = useForm({ mode: 'controlled', initialValues: { body: '' } })

  async function sendMessage(values) {
    const body = cleanText(values.body.trim())
    if (!body || !connected || form.submitting) return
    form.clearErrors()
    try {
      const message = await chatRequest(routes.messages(), auth, {
        body: { body, channelId, username },
        signal: AbortSignal.timeout(15000),
      })
      cacheMessage(client, username, message)
      form.reset()
    } catch {
      form.setFieldError('body', t('messages.sendFailed'))
    }
  }

  return (
    <Box component="form" p="md" onSubmit={form.onSubmit(sendMessage)}>
      {!connected && <Text role="status" size="sm" mb="xs">{t('common.reconnecting')}</Text>}
      <Flex gap="xs" align="start" wrap="wrap">
        <TextInput
          flex="1 1 10rem"
          aria-label={t('messages.new')}
          placeholder={t('messages.placeholder')}
          readOnly={form.submitting}
          {...form.getInputProps('body')}
        />
        <Button type="submit" loading={form.submitting} disabled={!connected || !form.values.body.trim()}>
          {t('messages.send')}
        </Button>
      </Flex>
    </Box>
  )
}
