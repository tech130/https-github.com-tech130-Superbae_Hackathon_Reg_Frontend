import { Col, Row } from 'antd';
import { CloudUpload, CreditCard, Lightbulb, MailCheck, Palette, Sparkles } from 'lucide-react';

export function AboutSection() {
  const pillars = [
    {
      icon: <Lightbulb size={24} color="#6366f1" />,
      bg: 'rgba(99, 102, 241, 0.1)',
      title: 'Originality & Innovation',
      desc: 'Solve real brand and product storytelling challenges with fresh concepts that stand out from templates.',
    },
    {
      icon: <Palette size={24} color="#ec4899" />,
      bg: 'rgba(236, 72, 153, 0.1)',
      title: 'Craft Across Mediums',
      desc: 'Whether you design interfaces, shoot product reels, or art-direct ad campaigns, your craft takes center stage.',
    },
    {
      icon: <Sparkles size={24} color="#f59e0b" />,
      bg: 'rgba(245, 158, 11, 0.12)',
      title: 'Real-World Talent Showcase',
      desc: 'Put your portfolio and creative execution directly in front of the SuperBae creative & product team.',
    },
  ];

  const steps = [
    {
      num: '01',
      icon: <Palette size={20} color="#4f46e5" />,
      title: 'Pick Category & Details',
      desc: 'Choose your creative track and fill in your participant profile.',
    },
    {
      num: '02',
      icon: <CloudUpload size={20} color="#4f46e5" />,
      title: 'Upload Your Work',
      desc: 'Attach your design, video, deck, or creative asset securely.',
    },
    {
      num: '03',
      icon: <CreditCard size={20} color="#4f46e5" />,
      title: 'Pay ₹99 via Razorpay',
      desc: 'Complete verified ₹99 registration fee payment online.',
    },
    {
      num: '04',
      icon: <MailCheck size={20} color="#4f46e5" />,
      title: 'Instant Confirmation',
      desc: 'Receive your unique ID & official confirmation email.',
    },
  ];

  return (
    <section id="about" className="sb-section" style={{ background: '#ffffff' }}>
      <div className="sb-container">
        <div className="sb-section-heading">
          <span className="sb-section-eyebrow">About the Hackathon</span>
          <h2 className="font-display" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', fontWeight: 800, margin: '0 0 14px' }}>
            Built to Celebrate Bold Creative Talent
          </h2>
          <p style={{ color: '#475569', fontSize: 16, lineHeight: 1.7, margin: 0 }}>
            The SuperBae Creative Hackathon brings together students, freelancers, content creators,
            and designers to transform creative vision into tangible, high-impact work.
          </p>
        </div>

        <Row gutter={[24, 24]}>
          {pillars.map((item) => (
            <Col xs={24} md={8} key={item.title}>
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 20,
                  padding: 28,
                  height: '100%',
                }}
              >
                <div className="sb-icon-badge" style={{ background: item.bg }}>
                  {item.icon}
                </div>
                <h3 className="font-display" style={{ fontSize: 19, fontWeight: 700, margin: '0 0 10px' }}>
                  {item.title}
                </h3>
                <p style={{ color: '#475569', fontSize: 14.5, lineHeight: 1.65, margin: 0 }}>
                  {item.desc}
                </p>
              </div>
            </Col>
          ))}
        </Row>

        <div
          style={{
            marginTop: 56,
            padding: 32,
            borderRadius: 22,
            background: '#f1f5f9',
            border: '1px solid #e2e8f0',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <h3 className="font-display" style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>
              How Participation Works
            </h3>
          </div>
          <Row gutter={[20, 20]}>
            {steps.map((step) => (
              <Col xs={24} sm={12} lg={6} key={step.num}>
                <div
                  style={{
                    background: '#ffffff',
                    borderRadius: 16,
                    padding: 20,
                    height: '100%',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: '#6366f1' }}>STEP {step.num}</span>
                    {step.icon}
                  </div>
                  <div className="font-display" style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>
                    {step.title}
                  </div>
                  <div style={{ color: '#64748b', fontSize: 13.5, lineHeight: 1.5 }}>{step.desc}</div>
                </div>
              </Col>
            ))}
          </Row>
        </div>
      </div>
    </section>
  );
}
