import { Col, Row } from 'antd';
import type { HackathonCategory } from '../types';
import { RegistrationForm } from './RegistrationForm';

interface RegistrationSectionProps {
  selectedCategory: HackathonCategory | null;
}

/** The registration block on the landing page: heading, poster, and the shared form. */
export function RegistrationSection({ selectedCategory }: RegistrationSectionProps) {
  return (
    <section id="register" className="sb-section" style={{ background: '#f8fafc' }}>
      <div className="sb-container">
        <div className="sb-section-heading">
          <span className="sb-section-eyebrow">Participant Registration</span>
          <h2 className="font-display" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', fontWeight: 800, margin: '0 0 14px' }}>
            Submit Your Work &amp; Complete Registration
          </h2>
          <p style={{ color: '#475569', fontSize: 16, lineHeight: 1.7, margin: 0 }}>
            Complete the form below and upload your creative submission. You&apos;ll continue to
            SuperBae&apos;s official Razorpay payment page to finish registration.
          </p>
        </div>

        <div className="sb-reg-wrapper">
          <Row align="stretch">
            <Col xs={24} lg={10} className="sb-reg-poster-column">
              <div className="sb-reg-poster">
                <img
                  src="/images/A4%20size%20poster.png"
                  alt="SuperBae Creative Hackathon participation poster"
                />
              </div>
            </Col>
            <Col xs={24} lg={14}>
              <RegistrationForm selectedCategory={selectedCategory} />
            </Col>
          </Row>
        </div>
      </div>
    </section>
  );
}
