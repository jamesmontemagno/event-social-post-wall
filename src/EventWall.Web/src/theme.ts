export type Theme = 'dark' | 'light'
export const themeStorageKey = 'eventwall:theme'

export function readTheme(): Theme {
  try {
    return localStorage.getItem(themeStorageKey) === 'dark' ? 'dark' : 'light'
  } catch (error) {
    console.warn('Could not read the saved color theme.', error)
    return 'light'
  }
}

export function initializeTheme() {
  document.documentElement.dataset.theme = readTheme()
}
