import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import AmbientMotionToggle from './AmbientMotionToggle'
import type { AmbientMotionSnapshot } from './ambientMotion'

afterEach(() => {
  cleanup()
  delete window.copilotDayAmbientMotion
  vi.restoreAllMocks()
})

function installMotionApi(initial: Partial<AmbientMotionSnapshot> = {}) {
  let state: AmbientMotionSnapshot = {
    userPaused: false,
    systemReduced: false,
    paused: false,
    error: null,
    ...initial,
  }
  const listeners = new Set<() => void>()
  window.copilotDayAmbientMotion = {
    initialize: () => undefined,
    getSnapshot: () => state,
    subscribe: listener => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    toggle: () => {
      state = { ...state, userPaused: !state.userPaused, paused: !state.userPaused }
      for (const listener of listeners) listener()
      return state
    },
  }
  return {
    update(next: Partial<AmbientMotionSnapshot>) {
      state = { ...state, ...next }
      for (const listener of listeners) listener()
    },
  }
}

it('toggles ambient motion accessibly and responds to updates from the shared control', () => {
  const motion = installMotionApi()
  render(<AmbientMotionToggle />)
  const toggle = screen.getByRole('button', { name: 'Background motion', pressed: true })
  fireEvent.click(toggle)
  expect(screen.getByRole('button', { name: 'Background motion', pressed: false })).toBeTruthy()
  act(() => motion.update({ userPaused: false, paused: false }))
  expect(screen.getByRole('button', { name: 'Background motion', pressed: true })).toBeTruthy()
})

it('explains when the system reduced-motion preference overrides ambient animation', () => {
  installMotionApi({ systemReduced: true, paused: true })
  render(<AmbientMotionToggle />)
  expect(screen.getByRole('button', { name: 'Background motion', pressed: false }).textContent).toContain('Reduced')
  expect(screen.getByRole('status').textContent).toContain('reduced-motion setting')
})

it('reports when the browser could not persist the pause preference', () => {
  const state = installMotionApi()
  window.copilotDayAmbientMotion!.toggle = () => {
    const snapshot = { userPaused: true, systemReduced: false, paused: true, error: 'Motion changed, but this browser could not save your preference.' }
    state.update(snapshot)
    return snapshot
  }
  render(<AmbientMotionToggle />)
  fireEvent.click(screen.getByRole('button', { name: 'Background motion' }))
  expect(screen.getByRole('status').textContent).toContain('could not save')
})
