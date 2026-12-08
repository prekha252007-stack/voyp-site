import './globals.css';
import Link from 'next/link';
import { SITE_NAME, SITE_TAGLINE, SECTIONS, siteUrl } from '@/lib/config';
import { todayLong } from '@/lib/util';

export const metadata = {
  metadataBase: new URL(siteUrl('/')),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: "India's platform for young voices on policy. Every writer is 30 or under.",
  openGraph: { siteName: SITE_NAME, type: 'website', images: ['/logo.png'] },
  verification: { google: 'qhbA7lW0Nk3nCeXRg-zHWHXFCNboDxT3blAWs8XR1us' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,700&family=Inter:wght@400;500;600&display=swap"
        />
      </head>
      <body>
        <div className="topbar">
          <div className="wrap">
            <span className="date">{todayLong()}</span>
            <nav aria-label="Account">
              <Link href="/submit" style={{ fontWeight: 600 }}>Write for VoYP</Link>
              <Link href="/admin">Editors</Link>
              <Link href="/membership" className="btn btn-accent btn-sm">Become a member · ₹200/yr</Link>
            </nav>
          </div>
        </div>

        <header className="masthead">
          <div className="wrap">
            <Link href="/" className="brand" aria-label={`${SITE_NAME} – home`}>
              <img src="/logo-400.png" alt="" width="72" height="72" />
              <span className="name">{SITE_NAME}</span>
            </Link>
            <div className="tag">{SITE_TAGLINE}</div>
          </div>
        </header>

        <nav className="mainnav" aria-label="Sections">
          <div className="wrap">
            {SECTIONS.map((s) => (
              <Link key={s.slug} href={`/section/${s.slug}`} style={s.slug === 'opinion' ? { color: 'var(--accent)' } : undefined}>
                {s.name}
              </Link>
            ))}
            <Link href="/writers">Writers</Link>
          </div>
        </nav>

        {children}

        <footer className="site">
          <div className="wrap top">
            <div className="about">
              <div className="n">{SITE_NAME}</div>
              <p>Views expressed are the writers&apos; own and do not necessarily reflect those of {SITE_NAME}.</p>
              <a className="meta" href={`mailto:${process.env.EDITOR_EMAIL || 'voicesofyoungpolicymakersindia@gmail.com'}`}>
                {process.env.EDITOR_EMAIL || 'voicesofyoungpolicymakersindia@gmail.com'}
              </a>
            </div>
            <div className="cols">
              <div>
                <span>ABOUT</span>
                <Link href="/about">About us</Link>
                <Link href="/membership">Membership</Link>
                <Link href="/about#contact">Contact</Link>
              </div>
              <div>
                <span>WRITE</span>
                <Link href="/submit">Submit a piece</Link>
                <Link href="/guidelines">Writer guidelines</Link>
                <Link href="/writers">Our writers</Link>
              </div>
              <div>
                <span>POLICIES</span>
                <Link href="/privacy">Privacy policy</Link>
                <Link href="/guidelines#editorial">Editorial policy</Link>
                <Link href="/guidelines#corrections">Corrections</Link>
              </div>
            </div>
          </div>
          <div className="bottom">© {new Date().getFullYear()} {SITE_NAME}</div>
        </footer>
      </body>
    </html>
  );
}
