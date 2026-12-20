import { createStore } from 'zustand'
import { persist } from 'zustand/middleware'

export const createAuthStore = () => createStore(
  persist(
    (set) => ({
      token: null,
      username: null,
      clearSession: () => set({ token: null, username: null }),
      setSession: ({ token, username }) => set({ token, username }),
    }),
    { name: 'hexlet-chat-auth' },
  ),
)
