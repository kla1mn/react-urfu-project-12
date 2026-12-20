import { useAuthStore } from './authStore.js'

export async function chatRequest(resource, token, { body, signal, method = body ? 'POST' : 'GET' } = {}) {
  const headers = { Authorization: `Bearer ${token}` }
  if (body) headers['Content-Type'] = 'application/json'
  const response = await fetch(`/api/v1/${resource}`, {
    method,
    headers,
    body: JSON.stringify(body),
    signal,
  })
  if (response.status === 401 && useAuthStore.getState().token === token) {
    useAuthStore.getState().clearSession()
  }
  if (!response.ok) throw Object.assign(new Error(`HTTP ${response.status}`), { status: response.status })
  return response.json()
}

export function cacheMessage(client, username, message) {
  const queryKey = ['messages', username]
  client.setQueryData(queryKey, (messages = []) =>
    messages.some(({ id }) => id === message.id) ? messages : [...messages, message])
  // A GET already in flight may have taken its snapshot before this message arrived.
  if (client.isFetching({ queryKey })) {
    void client.invalidateQueries({ queryKey })
  }
}

export function applyChannelChange(client, username, type, channel) {
  const queryKey = ['channels', username]
  const update = (channels) => {
    if (!channels) return channels
    if (type === 'remove') return channels.filter(({ id }) => id !== channel.id)
    if (type === 'rename') return channels.map((item) => item.id === channel.id ? channel : item)
    return channels.some(({ id }) => id === channel.id) ? channels : [...channels, channel]
  }
  client.setQueryData(queryKey, update)
  if (client.isFetching({ queryKey })) void client.invalidateQueries({ queryKey })

  if (type === 'remove') {
    const messageKey = ['messages', username]
    client.setQueryData(messageKey, (messages) => messages?.filter((item) => item.channelId !== channel.id))
    if (client.isFetching({ queryKey: messageKey })) void client.invalidateQueries({ queryKey: messageKey })
  }
}
