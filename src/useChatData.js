import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { cleanText } from './profanity.js'
import { useAuthStore, useStores } from './stores.js'
import { routes } from './routes.js'
import { applyChannelChange, cacheMessage, chatRequest } from './chatApi.js'

function cleanChannel(channel) {
  return { ...channel, name: cleanText(channel.name) }
}

function cleanMessage(message) {
  return { ...message, body: cleanText(message.body) }
}

function useChatResource(resource, username, cleanItem) {
  const { auth } = useStores()
  return useQuery({
    queryKey: [resource, username],
    queryFn: async ({ signal }) => {
      const items = await chatRequest(routes[resource](), auth, { signal })
      return items.map(cleanItem)
    },
  })
}

export function useChatData(socket) {
  const username = useAuthStore((state) => state.username)
  const client = useQueryClient()
  const channels = useChatResource('channels', username, cleanChannel)
  const messages = useChatResource('messages', username, cleanMessage)
  const subscribe = useCallback((notify) => {
    socket.on('connect', notify)
    socket.on('disconnect', notify)
    return () => {
      socket.off('connect', notify)
      socket.off('disconnect', notify)
    }
  }, [socket])
  const connected = useSyncExternalStore(subscribe, () => socket.connected)

  useEffect(() => {
    const onMessage = (message) => cacheMessage(client, username, cleanMessage(message))
    const channelKey = ['channels', username]
    const messageKey = ['messages', username]
    const onAdd = (channel) => applyChannelChange(client, username, 'add', cleanChannel(channel))
    const onRename = (channel) => applyChannelChange(client, username, 'rename', cleanChannel(channel))
    const onRemove = (channel) => applyChannelChange(client, username, 'remove', channel)
    const onConnect = async () => {
      await Promise.all([channelKey, messageKey].map(async (queryKey) => {
        await client.cancelQueries({ queryKey })
        await client.invalidateQueries({ queryKey })
      }))
    }
    socket.on('newMessage', onMessage)
    socket.on('newChannel', onAdd)
    socket.on('renameChannel', onRename)
    socket.on('removeChannel', onRemove)
    socket.on('connect', onConnect)
    return () => {
      socket.off('newMessage', onMessage)
      socket.off('newChannel', onAdd)
      socket.off('renameChannel', onRename)
      socket.off('removeChannel', onRemove)
      socket.off('connect', onConnect)
    }
  }, [socket, client, username])

  return { channels, messages, connected }
}
