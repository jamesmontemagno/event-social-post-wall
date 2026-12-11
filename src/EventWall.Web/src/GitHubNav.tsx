import type { ReactNode } from 'react'
import githubMark from './assets/copilot-day/github-mark.svg'

export default function GitHubNav({ title, homeHref, demoMode, children }: {
  title: string
  homeHref: string
  demoMode?: boolean
  children?: ReactNode
}) {
  return (
    <header className="topbar gh-nav">
      <a className="gh-nav-mark" href={homeHref} aria-label={`${title} home`}>
        <img src={githubMark} width="32" height="32" alt="" />
      </a>
      <span className="gh-nav-title">{title}</span>
      {demoMode && <span className="demo-pill" title="Posts are fictional and generated locally. No social provider APIs are called."><span className="demo-dot" />Demo mode · simulated posts</span>}
      <nav aria-label="Main navigation">{children}</nav>
    </header>
  )
}
