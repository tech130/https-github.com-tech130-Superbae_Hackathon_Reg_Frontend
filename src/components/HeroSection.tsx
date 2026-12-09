import { Button, Tag } from 'antd';
import { ArrowRight, Award, CheckCircle2, Sparkles, Trophy } from 'lucide-react';

export function HeroSection() {
  return (
    <section id="home" className="sb-hero">
      <div className="sb-container sb-hero-grid">
        <div>
          <div className="sb-pill-badge">
            <Sparkles size={15} color="#fbbf24" />
            <span>Open for Creators, Designers &amp; Storytellers</span>
          </div>

          <h1 className="sb-hero-title">
            Unleash Bold Ideas at the{' '}
            <span className="sb-gradient-text">SuperBae Creative Hackathon</span>
          </h1>

          <p className="sb-hero-subtitle">
            Where visual storytelling, brand innovation, and design craft collide. Submit your
            best creative work across 5 exciting tracks, compete for the ₹5,000 cash prize, and
            earn official recognition.
          </p>

          <div className="sb-hero-metrics">
            <div className="sb-metric-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#fbbf24', fontSize: 13, fontWeight: 600 }}>
                <Trophy size={16} /> CASH PRIZE
              </div>
              <div className="font-display" style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>
                ₹5,000
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>
                Grand winner cash award
              </div>
            </div>

            <div className="sb-metric-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f472b6', fontSize: 13, fontWeight: 600 }}>
                <Award size={16} /> ENTRY FEE
              </div>
              <div className="font-display" style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>
                ₹99
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>
                Per participant + certificate
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
            <a href="#register">
              <Button
                type="primary"
                size="large"
                shape="round"
                style={{
                  height: 52,
                  padding: '0 28px',
                  fontSize: 16,
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                  border: 'none',
                  boxShadow: '0 12px 28px rgba(236, 72, 153, 0.35)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                Register Now <ArrowRight size={18} />
              </Button>
            </a>

            <a href="#categories">
              <Button
                size="large"
                shape="round"
                ghost
                style={{
                  height: 52,
                  padding: '0 24px',
                  fontSize: 15,
                  fontWeight: 600,
                  color: '#ffffff',
                  borderColor: 'rgba(255,255,255,0.28)',
                }}
              >
                Explore Categories
              </Button>
            </a>
          </div>
        </div>

        <div>
          <div className="sb-hero-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.08em', color: '#a5b4fc' }}>
                HACKATHON SNAPSHOT
              </span>
              <Tag color="magenta" style={{ borderRadius: 999, margin: 0, fontWeight: 600 }}>
                5 Creative Tracks
              </Tag>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                'Content Creation',
                'UI/UX Design',
                'Creative Product Ads',
                'Product Video Shooting',
                'Graphic Design',
              ].map((track, idx) => (
                <div
                  key={track}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: 12,
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 8,
                        background: 'rgba(99, 102, 241, 0.25)',
                        color: '#c7d2fe',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      0{idx + 1}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{track}</span>
                  </div>
                  <CheckCircle2 size={16} color="#34d399" />
                </div>
              ))}
            </div>

            <div
              style={{
                marginTop: 22,
                padding: '14px 16px',
                borderRadius: 14,
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(16, 185, 129, 0.28)',
                fontSize: 13,
                color: '#d1fae5',
                lineHeight: 1.5,
              }}
            >
              Every confirmed participant receives an official <strong>SuperBae Certificate</strong>{' '}
              and instant email confirmation with a unique Registration ID.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
