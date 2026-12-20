import { useTranslation } from 'react-i18next'
import { ActionIcon, Button, Flex, Group, Menu, ScrollArea, Stack, Text, Title } from '@mantine/core'
import { useChatStore } from './stores.js'

export default function ChannelList({ channels, currentId, connected }) {
  const { t } = useTranslation()
  const selectChannel = useChatStore((state) => state.selectChannel)
  const openModal = useChatStore((state) => state.openModal)

  return (
    <Stack component="nav" aria-label={t('channels.heading')} w={{ base: '36%', sm: 220 }}
      bg="gray.0" p="xs" gap="xs" flex="0 0 auto">
      <Group justify="space-between" gap={4}>
        <Title order={2} size="h4">{t('channels.heading')}</Title>
        <ActionIcon title={t('channels.titles.add')} variant="subtle" disabled={!connected}
          onClick={() => openModal('add')}>{t('channels.addIcon')}</ActionIcon>
      </Group>
      <ScrollArea scrollbars="y" mih={0} flex={1}>
        <Stack gap={4}>
          {channels.map(({ id, name, removable }) => (
            <Flex key={id} align="center" gap={2}>
              <Button variant={id === currentId ? 'light' : 'subtle'} flex={1} miw={0}
                color={id === currentId ? 'blue' : 'dark'} justify="start" px="xs"
                leftSection={t('channels.prefix')} aria-label={t('channels.label', { name })}
                title={t('channels.label', { name })} aria-pressed={id === currentId} onClick={() => selectChannel(id)}>
                <Text component="span" truncate>{name}</Text>
              </Button>
              {removable && (
                <Menu position="bottom-end">
                  <Menu.Target>
                    <ActionIcon variant="subtle" color="dark" disabled={!connected}
                      aria-label={t('channels.manage')}>{t('channels.menuIcon')}</ActionIcon>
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
      </ScrollArea>
    </Stack>
  )
}
