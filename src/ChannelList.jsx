import { useTranslation } from 'react-i18next'
import { ActionIcon, Button, Flex, Group, Menu, Stack, Text, Title } from '@mantine/core'
import { useChatStore } from './chatStore.js'

export default function ChannelList({ channels, currentId, connected }) {
  const { t } = useTranslation()
  const selectChannel = useChatStore((state) => state.selectChannel)
  const openModal = useChatStore((state) => state.openModal)

  return (
    <Stack component="nav" aria-label={t('channels.heading')} w={{ base: '36%', sm: 220 }}
      bg="gray.0" p="xs" gap="xs" style={{ flexShrink: 0 }}>
      <Group justify="space-between" gap={4}>
        <Title order={2} size="h4">{t('channels.heading')}</Title>
        <ActionIcon aria-label={t('channels.titles.add')} variant="subtle" disabled={!connected}
          onClick={() => openModal('add')}>{t('channels.addIcon')}</ActionIcon>
      </Group>
      <Stack gap={4} mih={0} style={{ overflowY: 'auto' }}>
        {channels.map(({ id, name, removable }) => (
          <Flex key={id} align="center" gap={2}>
            <Button variant={id === currentId ? 'light' : 'subtle'} flex={1} miw={0}
              color={id === currentId ? 'blue' : 'dark'} justify="start" px="xs"
              title={t('channels.label', { name })} aria-pressed={id === currentId} onClick={() => selectChannel(id)}>
              <Text component="span" truncate>{t('channels.label', { name })}</Text>
            </Button>
            {removable && (
              <Menu position="bottom-end">
                <Menu.Target>
                  <ActionIcon variant="subtle" color="dark" disabled={!connected}
                    aria-label={t('channels.manage', { name })}>{t('channels.menuIcon')}</ActionIcon>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Item onClick={() => openModal('rename', id)}>{t('channels.rename')}</Menu.Item>
                  <Menu.Item color="red" onClick={() => openModal('remove', id)}>{t('channels.remove')}</Menu.Item>
                </Menu.Dropdown>
              </Menu>
            )}
          </Flex>
        ))}
      </Stack>
    </Stack>
  )
}
