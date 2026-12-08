import { useSyncExternalStore } from 'react'

export interface AmbientMotionSnapshot {
  userPaused: boolean
  systemReduced: boolean
  paused: boolean
  error: string | null
}

interface AmbientMotionApi {
  initialize(): void
  getSnapshot(): AmbientMotionSnapshot
  subscribe(listener: () => void): () => void
  toggle(): AmbientMotionSnapshot
}

declare global {
  interface Window {
    copilotDayAmbientMotion?: AmbientMotionApi
  }
}

const pausedSnapshot: AmbientMotionSnapshot = {
  userPaused: true,
  systemReduced: false,
  paused: true,
  error: null,
}

export function initializeAmbientMotion() {
  window.copilotDayAmbientMotion?.initialize()
}

export function useAmbientMotion() {
  return useSyncExternalStore(
    listener => window.copilotDayAmbientMotion?.subscribe(listener) ?? (() => undefined),
    () => window.copilotDayAmbientMotion?.getSnapshot() ?? pausedSnapshot,
    () => pausedSnapshot,
  )
}

export function toggleAmbientMotion() {
  const api = window.copilotDayAmbientMotion
  if (!api) throw new Error('The background-motion control is unavailable.')
  return api.toggle()
}
