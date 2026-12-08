import { useEffect, useState } from 'react'
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react'
import { Button, InlineLink, MinimalFooter, SubdomainNavBar, Text, ThemeProvider } from '@primer/react-brand/esm'
import type { Icon } from '@primer/octicons-react'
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
    {event.demoMode && <aside className="copilot-demo" aria-label="Demo mode">Demo mode · simulated posts</aside>}
  </div>
}

function newTabProps(label: string) {
  // SubdomainNavBar actions type only HTMLAttributes but forward anchor attributes to the rendered link.
  return { target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${label} (opens in a new tab)` } as HTMLAttributes<HTMLAnchorElement>
}

export function CopilotAdminNavigation({ event }: { event: EventInfo }) {
  return <div className="copilot-navigation">
    <SubdomainNavBar title={event.name} titleHref="/" logoHref="https://github.com"
      fixed={false} skipToContentTargetId="admin-content" trailingComponent={<ThemeToggle />}>
      <SubdomainNavBar.Link href="/" aria-current="page">Staff console</SubdomainNavBar.Link>
      {event.submissionSiteUrl && <SubdomainNavBar.SecondaryAction href={event.submissionSiteUrl} {...newTabProps('Open questions portal')}>
        Open questions portal
      </SubdomainNavBar.SecondaryAction>}
      {event.wallSiteUrl && <SubdomainNavBar.PrimaryAction href={event.wallSiteUrl} {...newTabProps('Open wall')}>
        Open wall
      </SubdomainNavBar.PrimaryAction>}
    </SubdomainNavBar>
    {event.demoMode && <aside className="copilot-demo" aria-label="Demo mode">Demo mode · simulated posts</aside>}
  </div>
}

type EventButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  copilot: boolean
  leadingVisual?: Icon
  trailingVisual?: Icon
}

export function EventButton({ copilot, className, children, leadingVisual, trailingVisual, ...props }: EventButtonProps) {
  return copilot
    ? <Button {...props} variant="secondary" leadingVisual={leadingVisual} trailingVisual={trailingVisual}>{children}</Button>
    : <button {...props} className={className}>{children}</button>
}

const credits = [
  ['ASP.NET Core', 'https://dotnet.microsoft.com/apps/aspnet'],
  ['Blazor Server', 'https://dotnet.microsoft.com/apps/aspnet/web-apps/blazor'],
  ['React', 'https://react.dev/'],
  ['TypeScript', 'https://www.typescriptlang.org/'],
  ['Aspire', 'https://aspire.dev/'],
] as const

export function CopilotFooter() {
  return <div className="copilot-footer">
    <MinimalFooter logoHref="https://github.com" socialLinks={false} aria-label="Technology and acknowledgements"
      copyrightStatement="GitHub marks belong to GitHub. Application code is MIT licensed.">
      <MinimalFooter.Footnotes>
        <Text as="p" size="100" variant="muted">
          Built with {credits.map(([name, href], index) => <span key={name}>
            {index > 0 && (index === credits.length - 1 ? ' and ' : ', ')}
            <InlineLink href={href}>{name}</InlineLink>
          </span>)}, with AI-assisted development by <InlineLink href="https://github.com/features/copilot">GitHub Copilot</InlineLink>.
        </Text>
      </MinimalFooter.Footnotes>
      <MinimalFooter.Link href={`${import.meta.env.BASE_URL}THIRD-PARTY-NOTICES.txt`}>Third-party licenses and notices</MinimalFooter.Link>
    </MinimalFooter>
  </div>
}
