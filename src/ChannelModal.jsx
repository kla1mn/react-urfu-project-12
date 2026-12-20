import { useTranslation } from 'react-i18next'
import { Button, Group, Modal, Stack, Text, TextInput } from '@mantine/core'
import { hasLength, useForm } from '@mantine/form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { cleanText } from './profanity.js'
import { useAuthStore, useChatStore, useStores } from './stores.js'
import { routes } from './routes.js'
import { applyChannelChange, chatRequest } from './chatApi.js'
import { showNotice } from './notifications.js'

const methods = { add: 'POST', rename: 'PATCH', remove: 'DELETE' }

function ChannelForm({ modal, channel, channels, connected }) {
  const { t } = useTranslation()
  const limits = { min: 3, max: 20 }
  const checkLength = hasLength(limits, t('validation.nameLength', limits))
  const duplicateName = t('channels.duplicate')
  const { type } = modal
  const removing = type === 'remove'
  const close = useChatStore((state) => state.closeModal)
  const selectChannel = useChatStore((state) => state.selectChannel)
  const { auth, chat, notices } = useStores()
  const username = useAuthStore((state) => state.username)
  const client = useQueryClient()
  const form = useForm({
    initialValues: { name: channel?.name ?? '' },
    validate: removing ? {} : {
      name: (value) => {
        const name = cleanText(value.trim()).toLowerCase()
        const taken = channels.some((item) => item.id !== channel?.id && item.name.toLowerCase() === name)
        return checkLength(Array.from(value.trim())) || (taken ? duplicateName : null)
      },
    },
  })
  const mutation = useMutation({
    mutationFn: ({ name }) => chatRequest(channel ? routes.channel(channel.id) : routes.channels(), auth, {
      method: methods[type],
      body: removing ? undefined : { name: cleanText(name.trim()) },
      signal: AbortSignal.timeout(15000),
    }),
    onSuccess: (result) => {
      showNotice(notices, t, `notifications.${type}`, 'green')
      applyChannelChange(client, username, type, result)
      if (type === 'add') selectChannel(result.id)
      // Reconcile changes made by another user while this response was in transit.
      void client.invalidateQueries({ queryKey: ['channels', username] })
      if (chat.getState().activeModal === modal) close()
    },
    onError: (error) => {
      if (error.status === 409) form.setFieldError('name', duplicateName)
      void client.invalidateQueries({ queryKey: ['channels', username] })
    },
  })
  const pending = mutation.isPending
  const submit = form.onSubmit((values) => {
    if (connected && !pending) mutation.mutate(values)
  })
  return (
    <Modal opened title={t(`channels.titles.${type}`)} centered onClose={() => { if (!pending) close() }}
      closeOnEscape={!pending} closeOnClickOutside={!pending}
      closeButtonProps={{ disabled: pending, 'aria-label': t('common.close') }}>
      <form onSubmit={submit}>
        <Stack>
          {removing ? (
            <Text>{t('channels.confirmRemoval', { name: channel.name })}</Text>
          ) : (
            <TextInput label={t('channels.name')} data-autofocus readOnly={pending}
              autoComplete="off" {...form.getInputProps('name')} />
          )}
          {!connected && <Text role="status">{t('common.reconnecting')}</Text>}
          {mutation.isError && mutation.error.status !== 409 && (
            <Text role="alert" c="red">{t('channels.changeFailed')}</Text>
          )}
          <Group justify="flex-end">
            <Button type="button" variant="default" disabled={pending} onClick={close}>{t('common.cancel')}</Button>
            <Button type="submit" data-autofocus={removing || undefined} loading={pending}
              disabled={!connected || pending} color={removing ? 'red' : undefined}>
              {t(removing ? 'channels.remove' : 'messages.send')}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  )
}

export default function ChannelModal({ channels, connected }) {
  const modal = useChatStore((state) => state.activeModal)
  const close = useChatStore((state) => state.closeModal)
  const channel = channels.find(({ id }) => id === modal?.channelId)
  const unavailable = modal && modal.type !== 'add' && !channel?.removable

  useEffect(() => {
    if (unavailable) close()
  }, [unavailable, close])

  if (!modal || unavailable) return null
  return <ChannelForm key={`${modal.type}-${modal.channelId}`} modal={modal} channel={channel}
    channels={channels} connected={connected} />
}
