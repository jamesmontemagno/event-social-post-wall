import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'
import { test } from 'node:test'

const source = await readFile(new URL('../../src/EventWall.Web/public/copilotday/ambient-motion.js', import.meta.url), 'utf8')

function fixture({ saved = null, storageFails = false, reduced = false } = {}) {
  const values = new Map(saved === null ? [] : [['eventwall:ambient-motion-paused', saved]])
  const documentListeners = new Map()
  const windowListeners = new Map()
  const mediaListeners = new Set()
  const root = { dataset: {} }
  const warnings = []
  const query = {
    matches: reduced,
    addEventListener: (_name, listener) => mediaListeners.add(listener),
  }
  const document = {
    documentElement: root,
    visibilityState: 'visible',
    addEventListener: (name, listener) => documentListeners.set(name, listener),
  }
  const window = {
    matchMedia: () => query,
    addEventListener: (name, listener) => windowListeners.set(name, listener),
  }
  runInNewContext(source, {
    window, document, console: { warn: (...args) => warnings.push(args) },
    localStorage: {
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => {
        if (storageFails) throw new Error('Storage disabled')
        values.set(key, value)
      },
    },
  })
  return { root, values, document, documentListeners, windowListeners, mediaListeners, query, window, warnings }
}

test('restores a saved pause preference and keeps it paused for hidden/reduced-motion states', () => {
  const app = fixture({ saved: 'false' })
  assert.equal(app.window.copilotDayAmbientMotion.getSnapshot(), app.window.copilotDayAmbientMotion.getSnapshot())
  assert.equal(app.root.dataset.ambientMotion, 'running')
  app.document.visibilityState = 'hidden'
  app.documentListeners.get('visibilitychange')()
  assert.equal(app.root.dataset.ambientMotion, 'paused')
  app.document.visibilityState = 'visible'
  app.query.matches = true
  app.mediaListeners.forEach(listener => listener())
  assert.equal(app.root.dataset.ambientMotion, 'paused')
  assert.equal(app.window.copilotDayAmbientMotion.getSnapshot().systemReduced, true)
})

test('saves and broadcasts a manual pause, including changes in another tab', () => {
  const app = fixture()
  let notifications = 0
  app.window.copilotDayAmbientMotion.subscribe(() => notifications++)
  assert.equal(app.window.copilotDayAmbientMotion.toggle().userPaused, true)
  assert.equal(app.values.get('eventwall:ambient-motion-paused'), 'true')
  assert.equal(app.root.dataset.ambientMotion, 'paused')
  app.windowListeners.get('storage')({ key: 'eventwall:ambient-motion-paused', newValue: 'false' })
  assert.equal(app.window.copilotDayAmbientMotion.getSnapshot().userPaused, false)
  assert.equal(app.root.dataset.ambientMotion, 'running')
  assert.equal(notifications, 2)
})

test('reports storage failure while still applying the selected motion preference', () => {
  const app = fixture({ storageFails: true })
  const result = app.window.copilotDayAmbientMotion.toggle()
  assert.equal(result.userPaused, true)
  assert.match(result.error, /could not save/)
  assert.equal(app.root.dataset.ambientMotion, 'paused')
  assert.equal(app.warnings.length, 1)
})
