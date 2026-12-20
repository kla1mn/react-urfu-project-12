import { createContext, useContext } from 'react'
import { useStore } from 'zustand'

export const StoresContext = createContext(null)

export function useStores() {
  return useContext(StoresContext)
}

export function useAuthStore(selector) {
  return useStore(useStores().auth, selector)
}

export function useChatStore(selector) {
  return useStore(useStores().chat, selector)
}
