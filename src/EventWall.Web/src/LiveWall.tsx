import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Button, MinimalFooter, SubdomainNavBar, ThemeProvider } from '@primer/react-brand/esm'
import { GiftIcon, LinkExternalIcon, ScreenFullIcon, ScreenNormalIcon, XIcon } from '@primer/octicons-react'
import type { EventInfo, Post, Promo, Source } from './shared'
import { formatAge } from './shared'
import PostIdentity, { ProfileName, SourceIcon } from './PostIdentity'
import PostImages from './PostImages'
import PromoCard from './PromoCard'
import { formatWallPostText } from './wallPostText'
import styles from './LiveWall.module.css'

const sources: Source[] = ['YouTube', 'X', 'Bluesky', 'Mastodon', 'Twitch']
const accents = ['green', 'purple', 'blue', 'pink', 'orange'] as const

function Metadata({ post, expanded = false }: { post: Post; expanded?: boolean }) {
  const posted = post.sourceCreatedAtUtc ?? post.receivedAtUtc
  return <div className={styles.metadata}>
    <div className={styles.byline}>
      <PostIdentity post={post} />
      <span className={styles.author}>{expanded ? <ProfileName post={post} /> : post.authorName}</span>
    </div>
    <time dateTime={posted} title={new Date(posted).toLocaleString()} className={styles.date}>
      {expanded ? new Date(posted).toLocaleDateString('en-GB') : formatAge(posted)}
    </time>
  </div>
}

function WallDialog({ label, accent, onClose, children, description }: {
  label: string; accent: string; onClose: () => void; children: ReactNode; description?: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const trigger = document.activeElement
    const element = dialog.current
    element?.showModal()
    return () => {
      element?.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus()
    }
  }, [])
  return <dialog ref={dialog} className={styles.dialog} data-accent={accent}
    aria-label={label} aria-describedby={description}
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    {children}
  </dialog>
}

export default function LiveWall({ event, posts, promos, newCount, loading, error, refreshKey, onRefresh, expanded, onExpand, onClose }: {
  event: EventInfo
  posts: Post[]
  promos: Promo[]
  newCount: number
  loading: boolean
  error: string
  refreshKey: number
  onRefresh: () => void
  expanded: Post | null
  onExpand: (post: Post) => void
  onClose: () => void
}) {
  const root = useRef<HTMLDivElement>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState('')
  const [selectedPromo, setSelectedPromo] = useState<string | null>(null)
  const storageKey = `eventwall:promos:${event.slug}`
  const [preference, setPreference] = useState(() => {
    try { return { visible: localStorage.getItem(storageKey) !== 'false', error: '' } }
    catch { return { visible: true, error: 'Could not read the saved promo preference. Your choice will apply for this visit.' } }
  })
  const [, updateClock] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => updateClock(current => current + 1), 60_000)
    const sync = () => setFullscreen(document.fullscreenElement === root.current)
    document.addEventListener('fullscreenchange', sync)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('fullscreenchange', sync)
    }
  }, [])

  async function toggleFullscreen() {
    setFullscreenError('')
    try {
      if (document.fullscreenElement === root.current) await document.exitFullscreen()
      else if (root.current?.requestFullscreen) await root.current.requestFullscreen({ navigationUI: 'hide' })
      else throw new Error('Fullscreen is unavailable')
    } catch {
      setFullscreenError(fullscreen
        ? 'Could not exit fullscreen. Press Esc to exit.'
        : 'Fullscreen is unavailable in this view. Try opening the wall in a browser tab.')
    }
  }

  function togglePromos() {
    const visible = !preference.visible
    setSelectedPromo(null)
    try {
      localStorage.setItem(storageKey, String(visible))
      setPreference({ visible, error: '' })
    } catch {
      setPreference({ visible, error: 'Promos changed for this visit, but the browser could not save the choice for next time.' })
    }
  }

  const promo = preference.visible ? promos.find(item => item.id === selectedPromo) : undefined
  const expandedIndex = expanded ? posts.findIndex(post => post.id === expanded.id) : -1
  const FullscreenIcon = fullscreen ? ScreenNormalIcon : ScreenFullIcon
  return <ThemeProvider colorMode="light" className={styles.theme}>
    <div ref={root} className={styles.page} data-color-mode="light">
      <div className={styles.toolbar}>
        <SubdomainNavBar title="" logoHref="https://github.com" fixed={false} fullWidth
          skipToContentTargetId="wall-content" className={styles.navigation} />
        <div className={styles.controls} role="group" aria-label="Live wall controls">
          <span className={styles.live} role="status"><span className={styles.dot} aria-hidden="true" />{error ? 'OFFLINE' : 'LIVE'}</span>
          <Button size="small" variant="secondary" className={styles.ready} onClick={onRefresh}
            aria-controls="wall-questions" aria-live="polite" aria-atomic="true" disabled={loading}>
            {error ? 'Reconnect' : `${newCount} new ${newCount === 1 ? 'post' : 'posts'}`}
          </Button>
          <Button size="small" variant="secondary" className={styles.iconButton} onClick={togglePromos}
            aria-label="Toggle holiday promos" aria-pressed={preference.visible} aria-controls="wall-promos"
            title={preference.visible ? 'Holiday promos are on' : 'Holiday promos are off'}>
            <GiftIcon size={16} aria-hidden="true" />
          </Button>
          <Button size="small" variant="secondary" className={styles.iconButton} onClick={() => void toggleFullscreen()}
            aria-label="Immersive mode" aria-pressed={fullscreen} title={fullscreen ? 'Exit immersive mode (Esc)' : 'Enter immersive mode'}>
            <FullscreenIcon size={16} aria-hidden="true" />
          </Button>
        </div>
        {fullscreenError && <p className={styles.fullscreenError} role="alert">{fullscreenError}</p>}
      </div>
      <main id="wall-content" tabIndex={-1}>
        {event.demoMode && <p className={styles.notice}>Demo mode · simulated posts</p>}
        <div className={styles.heroFrame}>
          <div className={styles.hero}>
            <section className={styles.submit}>
              <p className={styles.eyebrow}>Submit a question</p>
              <h1 className={styles.address}>
                {event.submissionSiteUrl ? <a href={event.submissionSiteUrl} target="_blank" rel="noopener noreferrer"
                  aria-label={`Submit a question at ${new URL(event.submissionSiteUrl).host} (opens in a new tab)`}>
                  {new URL(event.submissionSiteUrl).host}
                </a> : <span role="status">Question website address unavailable.</span>}
              </h1>
            </section>
            <section className={styles.social} aria-label="Join the live conversation">
              <h2 className={styles.eyebrow}>Ask live using <span className={styles.hashtag}>{event.questionHashtag ?? event.name}</span></h2>
              <ul className={styles.platforms} aria-label="Social platforms for live questions">
                {sources.map(source => <li key={source}><SourceIcon source={source} /></li>)}
              </ul>
            </section>
          </div>
          <div key={refreshKey} className={styles.divider} aria-hidden="true"><div className={styles.segments} /></div>
        </div>
        {error && <p role="status" className={styles.notice}>{posts.length ? 'Offline · showing last loaded posts · retrying' : 'Offline · retrying'}: {error}</p>}
        {preference.error && <p role="alert" className={styles.notice}>{preference.error}</p>}
        <section className={styles.feed} aria-label="Approved live posts" data-promos-visible={preference.visible && promos.length > 0}>
          <section id="wall-promos" className={styles.promos} aria-label="Promotional blurbs" hidden={!preference.visible || !promos.length}>
            {preference.visible && promos.map(item => <article key={item.id} className={`${styles.card} ${styles.promoCard}`}>
              <button className={`${styles.face} ${styles.promoFace}`} onClick={() => setSelectedPromo(item.id)} aria-haspopup="dialog">
                <span className={styles.gift}><GiftIcon size={24} aria-hidden="true" /></span><strong>{item.title}</strong>
              </button>
            </article>)}
          </section>
          {loading ? <p className={styles.empty} role="status">Loading the conversation…</p> :
            !posts.length ? <div className={styles.empty}><h2>Room for a great question.</h2><p>As the community joins in, approved posts will appear here.</p></div> :
              <div key={refreshKey} id="wall-questions" className={styles.grid} tabIndex={-1}>
                {posts.map((post, index) => <article key={post.id} className={styles.card} data-accent={accents[index % accents.length]}>
                  <div className={`${styles.face}${post.images?.length ? ` ${styles.withImage}` : ''}`}>
                    <Metadata post={post} />
                    <h2 className={styles.question}>
                      <button className={styles.open} aria-label={`Expand post by ${post.authorName}`} aria-haspopup="dialog" onClick={() => onExpand(post)}>
                        {formatWallPostText(post.text)}
                      </button>
                    </h2>
                    <PostImages post={post} />
                  </div>
                </article>)}
              </div>}
        </section>
      </main>
      <MinimalFooter logoHref="https://github.com" className={styles.footer}
        centerComponent={<div className={styles.footerLinks}>
          <MinimalFooter.Link href="https://docs.github.com/site-policy/github-terms/github-terms-of-service">Terms</MinimalFooter.Link>
          <MinimalFooter.Link href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement">Privacy</MinimalFooter.Link>
          <MinimalFooter.Link href="https://www.githubstatus.com">Status</MinimalFooter.Link>
          <MinimalFooter.Link href="https://docs.github.com">Docs</MinimalFooter.Link>
          <MinimalFooter.Link href="https://support.github.com">Contact</MinimalFooter.Link>
          <MinimalFooter.Link href={`${import.meta.env.BASE_URL}THIRD-PARTY-NOTICES.txt`}>Third-party notices</MinimalFooter.Link>
        </div>} />
      {expanded && <WallDialog key={expanded.id} label={`Question from ${expanded.authorName}`} accent={accents[Math.max(0, expandedIndex) % accents.length]}
        description="expanded-question-text" onClose={onClose}>
        <header className={styles.dialogHeader}>
          <Metadata post={expanded} expanded />
          <button className={styles.close} aria-label="Close question" onClick={onClose} autoFocus><XIcon size={20} /></button>
        </header>
        <div className={styles.dialogBody}>
          <p id="expanded-question-text" className={styles.fullText}>{formatWallPostText(expanded.text)}</p>
          <PostImages post={expanded} expanded />
          {expanded.sourceUrl && <a className={styles.sourceLink} href={expanded.sourceUrl} target="_blank" rel="noreferrer">
            Open original post <LinkExternalIcon size={16} aria-hidden="true" /><span className="visually-hidden"> (opens in a new tab)</span>
          </a>}
        </div>
      </WallDialog>}
      {promo && <WallDialog key={promo.id} label={`Promo: ${promo.title}`} accent="promo" onClose={() => setSelectedPromo(null)}>
        <header className={styles.dialogHeader}>
          <p className={styles.eyebrow}>Holiday promo</p>
          <button className={styles.close} aria-label="Close promo" onClick={() => setSelectedPromo(null)} autoFocus><XIcon size={20} /></button>
        </header>
        <div className={`${styles.dialogBody} ${styles.promoBody}`}><PromoCard promo={promo} /></div>
      </WallDialog>}
    </div>
  </ThemeProvider>
}
