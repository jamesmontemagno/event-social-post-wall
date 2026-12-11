const root = document.documentElement
const copilotDay = root.dataset.eventTheme === 'copilotday'
let theme = copilotDay ? 'light' : 'dark'
try {
  const saved = localStorage.getItem('eventwall:theme')
  if (saved === 'dark' || saved === 'light') theme = saved
} catch (error) {
  if (!(error instanceof DOMException)) throw error
  console.warn('Could not read the saved color theme.', error.name)
}
root.dataset.theme = theme
if (copilotDay) root.dataset.colorMode = theme
