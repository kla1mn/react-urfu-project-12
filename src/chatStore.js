import { create } from 'zustand'

export const useChatStore = create((set) => ({
  currentChannelId: null,
  activeModal: null,
  openModal: (type, channelId = null) => set({ activeModal: { type, channelId } }),
  closeModal: () => set({ activeModal: null }),
  selectChannel: (currentChannelId) => set({ currentChannelId }),
}))
