import { Button, Col, Row } from 'antd';
import { Award, BadgeCheck, Sparkles, Trophy } from 'lucide-react';

export function PrizesSection() {
  return (
    <section id="prizes" className="sb-section sb-section-dark">
      <div className="sb-container">
        <div className="sb-section-heading">
          <span
            className="sb-section-eyebrow"
            style={{ background: 'rgba(251, 191, 36, 0.16)', color: '#fbbf24' }}
          >
            Prizes &amp; Recognition
          </span>
          <h2
            className="font-display"
            style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', fontWeight: 800, margin: '0 0 14px', color: '#ffffff' }}
          >
            Rewards That Recognize Real Creativity
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.72)', fontSize: 16, lineHeight: 1.7, margin: 0 }}>
            Compete for the cash grand prize while ensuring every verified participant walks away
            with official credentials and showcase exposure.
          </p>
        </div>

        <Row gutter={[24, 24]} align="stretch">
          <Col xs={24} lg={10}>
            <div className="sb-prize-featured" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 18,
                    background: 'rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 20,
                  }}
                >
                  <Trophy size={30} color="#fde047" />
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.1em', opacity: 0.9 }}>
                  GRAND CASH PRIZE
                </div>
                <div className="font-display" style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.1, margin: '8px 0 14px' }}>
                  ₹5,000
                </div>
                <p style={{ fontSize: 15.5, lineHeight: 1.65, opacity: 0.92, margin: 0 }}>
                  Awarded to the standout winning creative entry judged on originality, execution
                  quality, and storytelling impact.
                </p>
              </div>

              <div style={{ marginTop: 28 }}>
                <a href="#register">
                  <Button
                    size="large"
                    shape="round"
                    style={{
                      background: '#ffffff',
                      color: '#4f46e5',
                      fontWeight: 700,
                      border: 'none',
                      height: 46,
                      padding: '0 24px',
                    }}
                  >
                    Enter for ₹99
                  </Button>
                </a>
              </div>
            </div>
          </Col>

          <Col xs={24} lg={14}>
            <Row gutter={[24, 24]} style={{ height: '100%' }}>
              <Col xs={24} sm={12}>
                <div
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 20,
                    padding: 28,
                    height: '100%',
                  }}
                >
                  <div className="sb-icon-badge" style={{ background: 'rgba(52, 211, 153, 0.16)' }}>
                    <BadgeCheck size={26} color="#34d399" />
                  </div>
                  <h3 className="font-display" style={{ fontSize: 20, fontWeight: 700, color: '#ffffff', margin: '0 0 10px' }}>
                    Certificates for All Participants
                  </h3>
                  <p style={{ color: 'rgba(255,255,255,0.72)', fontSize: 14.5, lineHeight: 1.65, margin: 0 }}>
                    Every participant with a verified registration receives an official SuperBae
                    Creative Hackathon participation certificate to boost your portfolio and resume.
                  </p>
                </div>
              </Col>

              <Col xs={24} sm={12}>
                <div
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 20,
                    padding: 28,
                    height: '100%',
                  }}
                >
                  <div className="sb-icon-badge" style={{ background: 'rgba(165, 180, 252, 0.16)' }}>
                    <Sparkles size={26} color="#a5b4fc" />
                  </div>
                  <h3 className="font-display" style={{ fontSize: 20, fontWeight: 700, color: '#ffffff', margin: '0 0 10px' }}>
                    Showcase Creativity &amp; Skills
                  </h3>
                  <p style={{ color: 'rgba(255,255,255,0.72)', fontSize: 14.5, lineHeight: 1.65, margin: 0 }}>
                    Present your best work across design, video, ads, and content creation directly to
                    curators and unlock future creative collaboration opportunities.
                  </p>
                </div>
              </Col>

              <Col xs={24}>
                <div
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 20,
                    padding: '22px 26px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <Award size={28} color="#fbbf24" />
                    <div>
                      <div className="font-display" style={{ fontWeight: 700, fontSize: 16, color: '#ffffff' }}>
                        Simple &amp; Accessible Entry: Just ₹99
                      </div>
                      <div style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.7)' }}>
                        Secured via Razorpay with instant Registration ID &amp; automated email receipt.
                      </div>
                    </div>
                  </div>
                </div>
              </Col>
            </Row>
          </Col>
        </Row>
      </div>
    </section>
  );
}
