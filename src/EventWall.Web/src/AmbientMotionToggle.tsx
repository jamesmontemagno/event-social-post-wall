import { useState } from 'react'
import { toggleAmbientMotion, useAmbientMotion } from './ambientMotion'

export default function AmbientMotionToggle() {
  const motion = useAmbientMotion()
  const [controlError, setControlError] = useState('')

  function toggle() {
    try {
      toggleAmbientMotion()
      setControlError('')
    } catch {
      setControlError('Background motion could not be changed. Please reload the page and try again.')
    }
  }

  const description = motion.systemReduced
    ? 'Background animation is disabled by your reduced-motion setting.'
    : controlError || motion.error

  return (
    <span className="theme-control ambient-motion-control">
      <button className="theme-toggle ambient-motion-toggle" type="button" onClick={toggle}
        aria-label="Background motion" aria-pressed={!motion.userPaused && !motion.systemReduced}
        title={motion.systemReduced ? 'Disabled by your reduced-motion setting' : motion.userPaused ? 'Resume background motion' : 'Pause background motion'}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          {motion.userPaused
            ? <path d="m9 6 10 6-10 6V6Z" />
            : <><path d="M8 6v12M16 6v12" /></>}
        </svg>
        <span>{motion.systemReduced ? 'Reduced' : motion.userPaused ? 'Motion off' : 'Motion on'}</span>
      </button>
      {description && <span className="theme-error" role="status">{description}</span>}
    </span>
  )
}
