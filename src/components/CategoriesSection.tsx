import { useState } from 'react';
import { Button, Modal } from 'antd';
import { ArrowRight, Clapperboard, Film, Layout, Megaphone, PenTool } from 'lucide-react';
import type { HackathonCategory } from '../types';
import { trackEventRegisterClick } from '../lib/analytics';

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
  challenge: string;
  about: string;
  deadline: string;
  rules: string[];
}> = [
  {
    title: 'Content Creation',
    icon: <Clapperboard size={26} color="#6366f1" />,
    bg: 'rgba(99, 102, 241, 0.12)',
    accent: '#6366f1',
    description: 'Use words to capture attention and make products appealing.',
    examples: 'Laptop stickers and wall poster copy',
    challenge: 'Write to Convert',
    deadline: '24/12/2026',
    about:
      'Write to Convert invites participants to use words to capture attention and make products appealing. The challenge is to create advertising copy for laptop stickers and wall posters. Think about who might buy each product and what would appeal to them. Your copy should communicate a clear idea and encourage the reader to take action.',
    rules: [
      'Write for both products. For each one, submit two different headlines of no more than 12 words each.',
      'For each product, submit one complete poster copy containing a headline, supporting copy of up to 25 words, and a call to action. You may reuse one of your two headlines.',
      'Include an explanation of up to 100 words in total describing the intended audience and your ideas for both products.',
      'Submit your work as one Word document or PDF through the submission link. You do not need to design a poster.',
      'If product details are unavailable, state your assumptions. Do not present unverified features, prices, reviews, offers, or results as facts.',
      'Submit your own work and use only materials you have permission to use. If you use AI tools, disclose them and explain how they supported your work.',
      'Make sure any shared file or link can be opened by the organisers. The organisers will request permission before publishing, publicly sharing or commercially using submitted work.',
      'Entries will be assessed on relevance to the brief and audience, creativity and originality, skill, execution and clarity, and completion and technical requirements.',
    ],
  },
  {
    title: 'UI/UX Design',
    icon: <Layout size={26} color="#0ea5e9" />,
    bg: 'rgba(14, 165, 233, 0.12)',
    accent: '#0ea5e9',
    description: 'Turn a real-life problem into a simple, useful mobile experience.',
    examples: 'Figma prototype and mobile screens',
    challenge: 'Design for Everyday Life',
    deadline: '24/12/2026',
    about:
      'Design for Everyday Life challenges participants to turn a real-life problem into a simple and useful mobile experience. Choose one of the two tasks below. Digital Wardrobe: show a user adding a clothing item and creating or saving an outfit, and an AI recommendation. Daily Life Tracker: show a dashboard for at least five activities, such as sleep, water, expenses, Periods, BMI, Body measurements, and how a user updates one activity and sees its progress.',
    rules: [
      'Choose either the Digital Wardrobe or the Daily Life Tracker. You do not need to complete both.',
      'Create three to five high-fidelity mobile screens showing the main journey for your chosen task.',
      'Submit a viewable Figma prototype with clickable connections for that journey.',
      'Include a short problem statement and description of the target user. Explain your design decisions in up to 100 words.',
      'Low-fidelity wireframes are optional. You do not need to code or build a working app.',
      'Submit your own work and use only materials you have permission to use. If you use AI tools, disclose them and explain how they supported your work.',
      'Make sure any shared file or link can be opened by the organisers. The organisers will request permission before publishing, publicly sharing or commercially using submitted work.',
      'Entries will be assessed on relevance to the brief and audience, creativity and originality, skill, execution and clarity, and completion and technical requirements.',
    ],
  },
  {
    title: 'Creative Product Ads',
    icon: <Megaphone size={26} color="#ec4899" />,
    bg: 'rgba(236, 72, 153, 0.12)',
    accent: '#ec4899',
    description: 'Create a persuasive static social media advertisement.',
    examples: '4:5 JPG or PNG advertisement',
    challenge: 'Create to Convert',
    deadline: '24/12/2026',
    about:
      'Create to Convert challenges participants to develop a static social media advertisement that combines a strong visual idea with clear, persuasive copy. Choose either laptop stickers or wall posters and create an ad for a Facebook or Instagram feed. Consider your audience, what may catch their attention, and why the product would appeal to them.',
    rules: [
      'Create one static advertisement for either laptop stickers or wall posters.',
      'The ad must include a headline, supporting copy, an appropriate visual, and a call to action.',
      'Use a portrait 4:5 format at 1080 x 1350 pixels. Submit the finished ad as a high-resolution JPG or PNG.',
      'Include an explanation of up to 100 words describing the target audience, advertising idea, and why it would appeal to them.',
      'You may use any design software. An editable source file is not required at the entry stage, and you do not need to run the ad or provide sales results.',
      'If product details are unavailable, state your assumptions. Do not present unverified claims as facts.',
      'Submit your own work and use only materials you have permission to use. If you use AI tools, disclose them and explain how they supported your work.',
      'Make sure any shared file or link can be opened by the organisers. The organisers will request permission before publishing, publicly sharing or commercially using submitted work.',
      'Entries will be assessed on relevance to the brief and audience, creativity and originality, skill, execution and clarity, and completion and technical requirements.',
    ],
  },
  {
    title: 'Product Video Shooting',
    icon: <Film size={26} color="#f59e0b" />,
    bg: 'rgba(245, 158, 11, 0.14)',
    accent: '#d97706',
    description: 'Create a short promotional video that brings a product to life.',
    examples: '20-45 second vertical MP4',
    challenge: 'Bring a Product to Life',
    deadline: '24/12/2026',
    about:
      'Bring a Product to Life invites participants to create a short promotional video for any consumer product. Use a creative idea to capture attention, present the product clearly, and build interest. You may film your own footage, create video graphics or animation, or combine these approaches. Think about your audience and end the video with a suitable call to action.',
    rules: [
      'Create one product video between 20 and 45 seconds long.',
      'Use a vertical 9:16 format with a minimum resolution of 1080 x 1920 pixels. Submit the finished video as an MP4 file.',
      'You may use a smartphone or camera, animation, graphics, or a combination. Use your own footage or assets you have permission to use.',
      'Submit an explanation of up to 100 words describing the concept, target audience, and intended message. Raw footage and behind-the-scenes images are optional.',
      'If product details are unavailable, state your assumptions. Do not present unverified claims as facts.',
      'Submit your own work and use only materials you have permission to use. If you use AI tools, disclose them and explain how they supported your work.',
      'Make sure any shared file or link can be opened by the organisers. The organisers will request permission before publishing, publicly sharing or commercially using submitted work.',
      'Entries will be assessed on relevance to the brief and audience, creativity and originality, skill, execution and clarity, and completion and technical requirements. The finished video will be assessed whether it uses footage, graphics or both.',
    ],
  },
  {
    title: 'Graphic Design',
    icon: <PenTool size={26} color="#10b981" />,
    bg: 'rgba(16, 185, 129, 0.12)',
    accent: '#059669',
    description: 'Turn an original idea into artwork suitable for display.',
    examples: 'A3 portrait or landscape PNG, JPG or PDF',
    challenge: 'Create Wall Art',
    deadline: '24/12/2026',
    about:
      'Create Wall Art invites participants to turn an original idea into a piece of artwork suitable for display in a home, office, or personal space. Explore a style that reflects your creativity, such as minimalism, abstract art, typography, nature, or illustration. Consider how the finished design will look when displayed.',
    rules: [
      'Create one original wall art design in A3 size (297 x 420 mm), in portrait or landscape orientation.',
      'For raster artwork, use 300 dpi: approximately 3508 x 4961 pixels in portrait, or the reverse for landscape. A vector PDF should have an A3 page size.',
      'Submit the design as a high-resolution PNG, JPG, or PDF. You may use any design software.',
      'Include an explanation of up to 100 words describing the idea and inspiration behind your artwork.',
      'An interior mockup is optional. An editable source file is not required at the entry stage.',
      'Submit your own work and use only materials you have permission to use. If you use AI tools, disclose them and explain how they supported your work.',
      'Make sure any shared file or link can be opened by the organisers. The organisers will request permission before publishing, publicly sharing or commercially using submitted work.',
      'Entries will be assessed on relevance to the brief and audience, creativity and originality, skill, execution and clarity, and completion and technical requirements.',
    ],
  },
];

function CategoryPopoverContent({ card }: { card: (typeof CATEGORY_CARDS)[number] }) {
  return (
    <div className="sb-category-popover">
      <h3>{card.challenge}</h3>
      <div className="sb-category-popover-meta">
        <span><strong>Registration</strong> Online</span>
        <span><strong>Mode</strong> Online / WhatsApp, available after registration</span>
        <span><strong>Deadline</strong> {card.deadline}</span>
      </div>
      <section>
        <h4>About</h4>
        <p>{card.about}</p>
      </section>
      <section>
        <h4>Rules</h4>
        <ol>
          {card.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ol>
      </section>
      <div className="sb-category-popover-coordinator">
        <strong>Coordinator</strong>
        <span>Sathish Kumar - 9791311511</span>
      </div>
    </div>
  );
}

export function CategoriesSection({ onSelectCategory }: CategoriesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORY_CARDS)[number] | null>(null);

  const handleChoose = (category: HackathonCategory) => {
    trackEventRegisterClick(category);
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

        <div className="sb-category-grid">
          {CATEGORY_CARDS.map((card) => (
            <div className="sb-category-grid-item" key={card.title}>
              {/* The whole card opens the details, not just the "Know more" link. It is a button to
                  assistive technology too, so Enter and Space work and it is reachable by keyboard. */}
              <div
                className="sb-category-card sb-category-card-clickable"
                role="button"
                tabIndex={0}
                aria-haspopup="dialog"
                aria-label={`Know more about ${card.title}`}
                onClick={() => setActiveCategory(card)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setActiveCategory(card);
                  }
                }}
              >
                  <div>
                    <div className="sb-icon-badge" style={{ background: card.bg }}>
                      {card.icon}
                    </div>
                    <h3 className="font-display" style={{ fontSize: 20, fontWeight: 700, margin: '0 0 10px' }}>
                      {card.challenge}
                    </h3>
                    <div style={{ color: card.accent, fontSize: 12.5, fontWeight: 800, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {card.title}
                    </div>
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
                    <div className="sb-category-actions">
                      <Button
                        type="link"
                        onClick={(event) => {
                          event.stopPropagation();
                          setActiveCategory(card);
                        }}
                        style={{
                          padding: 0,
                          fontWeight: 700,
                          color: card.accent,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        Know more <ArrowRight size={15} />
                      </Button>
                      <Button
                        type="primary"
                        shape="round"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleChoose(card.title);
                        }}
                        style={{ background: card.accent, border: 'none', fontWeight: 700 }}
                      >
                        Register
                      </Button>
                    </div>
                  </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        open={activeCategory !== null}
        onCancel={() => setActiveCategory(null)}
        centered
        width="min(860px, calc(100vw - 32px))"
        footer={null}
        destroyOnClose
        className="sb-category-modal"
      >
        {activeCategory && <CategoryPopoverContent card={activeCategory} />}
      </Modal>
    </section>
  );
}
