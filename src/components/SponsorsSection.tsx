interface SponsorItem {
  name: string;
  url: string;
  logo: string;
  maxHeight: number;
  /** True only for a logo whose artwork is white: it has to be inverted to show on a light background. */
  monochromeWhite: boolean;
}

const SPONSORS: SponsorItem[] = [
  {
    name: 'Billiontags',
    url: 'https://www.billiontags.com/',
    logo: '/sponsors/billiontags.png',
    maxHeight: 42,
    monochromeWhite: false,
  },
  {
    name: 'Boomsa Ventures',
    url: 'https://www.boomsaventures.com/',
    logo: '/sponsors/boomsaventures.png',
    maxHeight: 26,
    // Boomsa publishes the wordmark in white only, so it is darkened for this light section.
    monochromeWhite: true,
  },
  {
    name: 'J&JP',
    url: 'https://www.jandjp.in/',
    logo: '/sponsors/jandjp.svg',
    maxHeight: 52,
    monochromeWhite: false,
  },
  {
    name: 'ChinqCooper',
    url: '',
    logo: '/sponsors/chinqcooper.avif',
    maxHeight: 36,
    monochromeWhite: false,
  },
  {
    name: 'UrbanCoach',
    url: 'https://www.urbancoach.in/',
    logo: '/sponsors/urbancoach.png',
    maxHeight: 34,
    monochromeWhite: false,
  },
];

export function SponsorsSection() {
  return (
    <section id="sponsors" className="sb-sponsors-section">
      <div className="sb-container">
        <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 52px' }}>
          <h2
            className="font-display"
            style={{
              fontSize: 'clamp(1.5rem, 2.5vw, 1.9rem)',
              fontWeight: 800,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--sb-ink)',
              margin: 0,
            }}
          >
            Sponsors &amp; Partners
          </h2>
          <div
            style={{
              width: 44,
              height: 2,
              background: 'var(--sb-primary)',
              margin: '16px auto 20px',
              borderRadius: 999,
            }}
          />
          <p
            style={{
              color: 'var(--sb-muted)',
              fontSize: 15,
              lineHeight: 1.7,
              margin: 0,
            }}
          >
            SuperBae Creative Hackathon is proudly supported by visionary brands and studios
            backing emerging creators, designers, and storytellers.
          </p>
        </div>

        <div className="sb-sponsors-grid">
          {SPONSORS.map((sponsor) => (
            <a
              key={sponsor.name}
              // href={sponsor.url}
              target="_blank"
              rel="noopener noreferrer"
              className="sb-sponsor-logo-link"
              title={sponsor.name}
              aria-label={`Visit ${sponsor.name}`}
            >
              <img
                src={sponsor.logo}
                alt={sponsor.name}
                loading="lazy"
                style={{
                  maxHeight: sponsor.maxHeight,
                  maxWidth: 190,
                  width: 'auto',
                  height: 'auto',
                  objectFit: 'contain',
                  display: 'block',
                  filter: sponsor.monochromeWhite ? 'brightness(0)' : 'none',
                }}
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
