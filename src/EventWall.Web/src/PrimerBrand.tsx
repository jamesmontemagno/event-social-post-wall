import { useEffect, useState } from 'react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Button, MinimalFooter, SubdomainNavBar, ThemeProvider } from '@primer/react-brand/esm'
import type { Theme } from './theme'
import ThemeToggle from './ThemeToggle'
import type { EventInfo } from './shared'

export function PrimerSurface({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const [mode, setMode] = useState<Theme>(() => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
  useEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    const sync = () => {
      const next = root.dataset.theme === 'light' ? 'light' : 'dark'
      root.dataset.colorMode = next
      setMode(next)
    }
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    return () => { observer.disconnect(); delete root.dataset.colorMode }
  }, [enabled])
  if (!enabled) return children
  return <ThemeProvider colorMode={mode} className="primer-surface">
    <link rel="stylesheet" href="/copilotday/primer.css" />
    {children}
  </ThemeProvider>
}

export function CopilotNavigation({ event }: { event: EventInfo }) {
  return <div className="copilot-navigation">
    <SubdomainNavBar title={event.name} titleHref="/" logoHref="https://github.com"
      fixed={false} skipToContentTargetId="wall-content" trailingComponent={<ThemeToggle />}>
      {event.submissionSiteUrl && <SubdomainNavBar.PrimaryAction href={event.submissionSiteUrl}>Submit a question</SubdomainNavBar.PrimaryAction>}
    </SubdomainNavBar>
    {event.demoMode && <p className="copilot-demo">Demo mode · simulated posts</p>}
  </div>
}

export function EventButton({ copilot, className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { copilot: boolean }) {
  return copilot
    ? <Button {...props} variant="secondary">{children}</Button>
    : <button {...props} className={className}>{children}</button>
}

export function CopilotFooter() {
  return <div className="copilot-footer">
    <MinimalFooter logoHref="https://github.com" socialLinks={false}
      copyrightStatement="GitHub marks belong to GitHub. Application code is MIT licensed.">
      <MinimalFooter.Link href="/THIRD-PARTY-NOTICES.txt">Third-party notices</MinimalFooter.Link>
    </MinimalFooter>
  </div>
}
