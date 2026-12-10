import { CreditCard, FileText, MessageCircle, UploadCloud } from 'lucide-react';

/**
 * The four things a participant actually does, as a numbered journey rather than a row of boxes.
 *
 * A rail runs through the step numbers, so the section reads as a sequence instead of four
 * unrelated cards - which matters here, because the order is the point: nothing can be uploaded
 * before the fee is paid.
 */
export function AboutSection() {
  const steps = [
    {
      num: '01',
      icon: <FileText size={22} />,
      accent: '#6366f1',
      title: 'Claim your track',
      desc: 'Fill the form and pick the category your work belongs in. No shortlisting, no portfolio review \u2014 takes about a minute.',
    },
    {
      num: '02',
      icon: <CreditCard size={22} />,
      accent: '#ec4899',
      title: 'Lock your seat',
      desc: 'Pay the \u20b999 entry through Razorpay. It keeps the field serious, and your seat is confirmed the moment it clears.',
    },
    {
      num: '03',
      icon: <UploadCloud size={22} />,
      accent: '#f59e0b',
      title: 'Check your inbox',
      desc: 'Your Registration ID and a private upload link arrive by email. Send your work through it \u2014 only our team ever sees it.',
    },
    {
      num: '04',
      icon: <MessageCircle size={22} />,
      accent: '#22c55e',
      title: 'Stay in the loop',
      desc: 'Join the official WhatsApp group for deadline reminders, judging updates and the winner announcement.',
    },
  ];

  return (
    <section id="about" className="sb-section" style={{ background: '#ffffff' }}>
      <div className="sb-container">
        <div className="sb-section-heading">
          <span className="sb-section-eyebrow">How Participation Works</span>
          <h2
            className="font-display"
            style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', fontWeight: 800, margin: '0 0 14px' }}
          >
            From Scroll to Spotlight in Four Steps
          </h2>
          <p style={{ color: '#475569', fontSize: 16, lineHeight: 1.7, margin: 0 }}>
            No gatekeepers, no waiting list, no agency credentials required. Register, send your
            work, and let the craft do the talking.
          </p>
        </div>

        <ol className="sb-journey">
          {steps.map((step) => (
            <li
              className="sb-journey-step"
              key={step.num}
              style={{ ['--sb-step-accent' as string]: step.accent }}
            >
              <div className="sb-journey-node">
                <span className="sb-journey-icon">{step.icon}</span>
                <span className="sb-journey-num">{step.num}</span>
              </div>
              <div className="sb-journey-body">
                <h3 className="font-display sb-journey-title">{step.title}</h3>
                <p className="sb-journey-desc">{step.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
