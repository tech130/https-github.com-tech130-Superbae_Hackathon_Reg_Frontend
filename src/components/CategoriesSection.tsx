import { Button, Col, Row } from 'antd';
import { ArrowRight, Clapperboard, Film, Layout, Megaphone, PenTool } from 'lucide-react';
import type { HackathonCategory } from '../types';

interface CategoriesSectionProps {
  onSelectCategory: (category: HackathonCategory) => void;
}

const CATEGORY_CARDS: Array<{
  title: HackathonCategory;
  icon: JSX.Element;
  bg: string;
  accent: string;
  description: string;
  examples: string;
}> = [
  {
    title: 'Content Creation',
    icon: <Clapperboard size={26} color="#6366f1" />,
    bg: 'rgba(99, 102, 241, 0.12)',
    accent: '#6366f1',
    description:
      'Craft thumb-stopping social storytelling, reels, carousels, or creator-led product narratives that engage audiences.',
    examples: 'Scripts, reels, social campaigns, creator decks',
  },
  {
    title: 'UI/UX Design',
    icon: <Layout size={26} color="#0ea5e9" />,
    bg: 'rgba(14, 165, 233, 0.12)',
    accent: '#0ea5e9',
    description:
      'Design intuitive user flows, mobile or web product interfaces, interactive prototypes, and delightful micro-experiences.',
    examples: 'Figma exports, PDF case studies, UI screens',
  },
  {
    title: 'Creative Product Ads',
    icon: <Megaphone size={26} color="#ec4899" />,
    bg: 'rgba(236, 72, 153, 0.12)',
    accent: '#ec4899',
    description:
      'Conceptualize high-converting static or motion product ad campaigns with bold hooks, copywriting, and visual punch.',
    examples: 'Ad creatives, campaign decks, video ads',
  },
  {
    title: 'Product Video Shooting',
    icon: <Film size={26} color="#f59e0b" />,
    bg: 'rgba(245, 158, 11, 0.14)',
    accent: '#d97706',
    description:
      'Showcase cinematography, lighting, transitions, and dynamic editing that make products look irresistible on camera.',
    examples: 'MP4/MOV reels, product B-roll, commercial edits',
  },
  {
    title: 'Graphic Design',
    icon: <PenTool size={26} color="#10b981" />,
    bg: 'rgba(16, 185, 129, 0.12)',
    accent: '#059669',
    description:
      'Create striking brand visuals, packaging concepts, posters, typography systems, and illustration-driven artwork.',
    examples: 'Posters, brand kits, PNG/PDF/AI/PSD files',
  },
];

export function CategoriesSection({ onSelectCategory }: CategoriesSectionProps) {
  const handleChoose = (category: HackathonCategory) => {
    onSelectCategory(category);
    const el = document.getElementById('register');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="categories" className="sb-section" style={{ background: '#f8fafc' }}>
      <div className="sb-container">
        <div className="sb-section-heading">
          <span className="sb-section-eyebrow">Hackathon Categories</span>
          <h2 className="font-display" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', fontWeight: 800, margin: '0 0 14px' }}>
            Five Creative Tracks. One Big Stage.
          </h2>
          <p style={{ color: '#475569', fontSize: 16, lineHeight: 1.7, margin: 0 }}>
            Pick the category that best matches your creative superpower and submit your work.
          </p>
        </div>

        <Row gutter={[24, 24]} justify="center">
          {CATEGORY_CARDS.map((card) => (
            <Col xs={24} md={12} lg={8} key={card.title}>
              <div className="sb-category-card" onClick={() => handleChoose(card.title)}>
                <div>
                  <div className="sb-icon-badge" style={{ background: card.bg }}>
                    {card.icon}
                  </div>
                  <h3 className="font-display" style={{ fontSize: 20, fontWeight: 700, margin: '0 0 10px' }}>
                    {card.title}
                  </h3>
                  <p style={{ color: '#475569', fontSize: 14.5, lineHeight: 1.65, margin: '0 0 16px' }}>
                    {card.description}
                  </p>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: 12.5,
                      color: '#64748b',
                      padding: '10px 12px',
                      background: '#f8fafc',
                      borderRadius: 10,
                      marginBottom: 16,
                    }}
                  >
                    <strong>Accepted:</strong> {card.examples}
                  </div>
                  <Button
                    type="link"
                    style={{
                      padding: 0,
                      fontWeight: 700,
                      color: card.accent,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    Register in this category <ArrowRight size={15} />
                  </Button>
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </div>
    </section>
  );
}
