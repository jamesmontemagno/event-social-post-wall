(() => {
  const storageKey = 'eventwall:ambient-motion-paused'
  const listeners = new Set()
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  let userPaused = false
  let storageError = null
  let initialized = false
  let snapshot = null

  function readPreference() {
    try {
      userPaused = localStorage.getItem(storageKey) === 'true'
    } catch (error) {
      console.warn('Could not read the ambient-motion preference.', error)
      storageError = 'This browser could not read the background-motion preference.'
    }
  }

  function getSnapshot() {
    return snapshot ?? {
      userPaused,
      systemReduced: motionQuery.matches,
      paused: userPaused || motionQuery.matches || document.visibilityState === 'hidden',
      error: storageError,
    }
  }

  function notify() {
    snapshot = {
      userPaused,
      systemReduced: motionQuery.matches,
      paused: userPaused || motionQuery.matches || document.visibilityState === 'hidden',
      error: storageError,
    }
    document.documentElement.dataset.ambientMotion = snapshot.paused ? 'paused' : 'running'
    for (const listener of listeners) listener()
  }

  function initialize() {
    if (initialized) return
    initialized = true
    readPreference()
    motionQuery.addEventListener?.('change', notify)
    document.addEventListener('visibilitychange', notify)
    window.addEventListener('storage', event => {
      if (event.key !== storageKey) return
      userPaused = event.newValue === 'true'
      storageError = null
      notify()
    })
    notify()
  }

  function toggle() {
    userPaused = !userPaused
    storageError = null
    try {
      localStorage.setItem(storageKey, String(userPaused))
    } catch (error) {
      console.warn('Could not save the ambient-motion preference.', error)
      storageError = 'Motion changed, but this browser could not save your preference.'
    }
    notify()
    return getSnapshot()
  }

  window.copilotDayAmbientMotion = {
    initialize,
    getSnapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    toggle,
  }

  initialize()
})()
