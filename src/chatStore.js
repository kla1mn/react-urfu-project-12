import { createStore } from 'zustand'

export const createChatStore = () => createStore((set) => ({
  currentChannelId: null,
  activeModal: null,
  openModal: (type, channelId = null) => set({ activeModal: { type, channelId } }),
  closeModal: () => set({ activeModal: null }),
  selectChannel: (currentChannelId) => set({ currentChannelId }),
}))
