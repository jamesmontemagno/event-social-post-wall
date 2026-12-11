import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import ThemeToggle from './ThemeToggle'
import { initializeTheme } from './theme'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
  delete document.documentElement.dataset.theme
})

it('defaults to light and toggles both ways accessibly', () => {
  initializeTheme()
  expect(document.documentElement.dataset.theme).toBe('light')
  render(<ThemeToggle />)
  const toggle = screen.getByRole('button', { name: 'Light theme', pressed: true })
  fireEvent.click(toggle)
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(toggle.getAttribute('aria-pressed')).toBe('false')
  expect(localStorage.getItem('eventwall:theme')).toBe('dark')
  fireEvent.click(toggle)
  expect(document.documentElement.dataset.theme).toBe('light')
  expect(localStorage.getItem('eventwall:theme')).toBe('light')
})

it('restores a saved dark preference on startup and remount', () => {
  localStorage.setItem('eventwall:theme', 'dark')
  initializeTheme()
  expect(document.documentElement.dataset.theme).toBe('dark')
  const { unmount } = render(<ThemeToggle />)
  expect(screen.getByRole('button', { name: 'Light theme', pressed: false })).toBeTruthy()
  unmount()
  render(<ThemeToggle />)
  expect(screen.getByRole('button', { name: 'Light theme', pressed: false })).toBeTruthy()
})

it('ignores invalid stored values', () => {
  localStorage.setItem('eventwall:theme', 'invalid')
  initializeTheme()
  expect(document.documentElement.dataset.theme).toBe('light')
})

it('still changes theme and reports when persistence is unavailable', () => {
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage disabled') })
  render(<ThemeToggle />)
  fireEvent.click(screen.getByRole('button', { name: 'Light theme' }))
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(screen.getByRole('status').textContent).toContain('could not save')
  expect(warning).toHaveBeenCalledOnce()
})

it('keeps the UI usable when reading browser storage fails', () => {
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Storage disabled') })
  initializeTheme()
  render(<ThemeToggle />)
  expect(screen.getByRole('button', { name: 'Light theme', pressed: true })).toBeTruthy()
  expect(warning).toHaveBeenCalled()
})
