import { useTranslation } from 'react-i18next'
import {
  Button, Container, Flex, Group, Paper, ScrollArea, Stack, Text, Title,
} from '@mantine/core'
import { useEffect } from 'react'
import { useChatStore } from './stores.js'
import { useChatData } from './useChatData.js'
import ChannelList from './ChannelList.jsx'
import ChannelModal from './ChannelModal.jsx'
import MessageForm from './MessageForm.jsx'

export default function Chat({ socket }) {
  const { t } = useTranslation()
  const { channels, messages, connected } = useChatData(socket)
  const selectedId = useChatStore((state) => state.currentChannelId)
  const selectChannel = useChatStore((state) => state.selectChannel)
  const currentChannel = channels.data?.find(({ id }) => id === selectedId)
    ?? channels.data?.find(({ name }) => name.toLowerCase() === 'general')
    ?? channels.data?.[0]
  const currentId = currentChannel?.id ?? null

  useEffect(() => {
    if (channels.data && currentId !== selectedId) selectChannel(currentId)
  }, [channels.data, currentId, selectedId, selectChannel])

  if ((channels.isError && !channels.data) || (messages.isError && !messages.data)) {
    return (
      <Stack align="center" py="xl">
        <Text role="alert">{t('chat.loadFailed')}</Text>
        <Button onClick={() => {
          if (channels.isError) channels.refetch()
          if (messages.isError) messages.refetch()
        }}>
          {t('common.retry')}
        </Button>
      </Stack>
    )
  }
  if (channels.isPending || messages.isPending) {
    return <Text role="status" ta="center" py="xl">{t('chat.loading')}</Text>
  }

  return (
    <Container component="main" size="lg" py="lg">
      <Paper withBorder radius="md" shadow="xs">
        <Flex h="72dvh">
          <ChannelList channels={channels.data} currentId={currentId} connected={connected} />
          <Stack component="section" flex={1} miw={0} gap={0}>
            {currentChannel ? (
              <>
                <Group p="md" bg="gray.0" miw={0}>
                  <Title order={2} size="h4" lineClamp={1} title={currentChannel.name}>{t('channels.label', { name: currentChannel.name })}</Title>
                </Group>
                <ScrollArea flex={1} mih={0} p="md" scrollbars="y"
                  aria-label={t('messages.heading')} role="region">
                  {messages.data.filter(({ channelId }) => channelId === currentId)
                    .map(({ id, username, body }) => (
                      <Text key={id} mb="xs" variant="message">
                        <strong>{t('messages.author', { username })}</strong>{body}
                      </Text>
                    ))}
                </ScrollArea>
                <MessageForm key={currentId} channelId={currentId} connected={connected} />
              </>
            ) : <Text p="md">{t('channels.empty')}</Text>}
          </Stack>
        </Flex>
      </Paper>
      <ChannelModal channels={channels.data} connected={connected} />
    </Container>
  )
}
