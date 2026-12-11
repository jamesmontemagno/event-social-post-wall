import './SiteFooter.css'
import githubMark from './assets/copilot-day/github-mark.svg'
import xIcon from './assets/copilot-day/footer/x.svg'
import githubIcon from './assets/copilot-day/footer/github-mark.svg'
import linkedinIcon from './assets/copilot-day/footer/linkedin.svg'
import youtubeIcon from './assets/copilot-day/footer/youtube.svg'
import facebookIcon from './assets/copilot-day/footer/facebook.svg'
import twitchIcon from './assets/copilot-day/footer/twitch.svg'
import tiktokIcon from './assets/copilot-day/footer/tiktok.svg'
import instagramIcon from './assets/copilot-day/footer/instagram.svg'

const copyrightYear = new Date().getFullYear()

const links = [
  ['Terms', 'https://docs.github.com/site-policy/github-terms/github-terms-of-service'],
  ['Privacy', 'https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement'],
  ['Status', 'https://www.githubstatus.com'],
  ['Docs', 'https://docs.github.com'],
  ['Contact', 'https://support.github.com'],
] as const

const socials = [
  ['X', 'https://x.com/github', xIcon],
  ['GitHub', 'https://github.com/github', githubIcon],
  ['LinkedIn', 'https://www.linkedin.com/company/github', linkedinIcon],
  ['YouTube', 'https://www.youtube.com/github', youtubeIcon],
  ['Facebook', 'https://www.facebook.com/GitHub', facebookIcon],
  ['Twitch', 'https://www.twitch.tv/github', twitchIcon],
  ['TikTok', 'https://www.tiktok.com/@github', tiktokIcon],
  ['Instagram', 'https://www.instagram.com/github/', instagramIcon],
] as const

export default function SiteFooter() {
  return <footer className="technology-footer gh-footer" aria-label="Technology and acknowledgements">
    <div className="gh-footer-top">
      <a className="gh-footer-logo" href="https://github.com" aria-label="GitHub"><img src={githubMark} width="32" height="32" alt="" /></a>
      <nav className="gh-footer-links" aria-label="GitHub information">
        {links.map(([label, href]) => <a key={label} href={href}>{label}</a>)}
      </nav>
    </div>
    <div className="gh-footer-bottom">
      <p className="gh-footer-copyright">&copy; {copyrightYear} GitHub. All rights reserved.</p>
      <nav className="gh-footer-socials" aria-label="GitHub on social media">
        {socials.map(([label, href, icon]) => <a key={label} href={href} aria-label={`GitHub on ${label}`}><img src={icon} width="20" height="20" alt="" loading="lazy" /></a>)}
      </nav>
      <div className="gh-footer-credits">
        <p>Powered by <a href="https://dotnet.microsoft.com/apps/aspnet">ASP.NET Core</a>,{' '}
          <a href="https://dotnet.microsoft.com/apps/aspnet/web-apps/blazor">Blazor Server</a>,{' '}
          <a href="https://react.dev/">React</a>, <a href="https://www.typescriptlang.org/">TypeScript</a>
          {' '}and <a href="https://aspire.dev/">Aspire</a>.</p>
        <p>AI-assisted development with <a href="https://github.com/features/copilot">GitHub Copilot</a>.
          {' '}<a href={`${import.meta.env.BASE_URL}THIRD-PARTY-NOTICES.txt`}>Third-party licenses and notices</a></p>
      </div>
    </div>
  </footer>
}
