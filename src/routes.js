const api = '/api/v1'

export const routes = {
  login: () => `${api}/login`,
  signup: () => `${api}/signup`,
  channels: () => `${api}/channels`,
  channel: (id) => `${api}/channels/${encodeURIComponent(id)}`,
  messages: () => `${api}/messages`,
}
