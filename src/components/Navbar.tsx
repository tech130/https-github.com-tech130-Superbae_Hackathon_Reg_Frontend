import { useEffect, useState } from 'react';
import { Button } from 'antd';
import { SparklesIcon } from './IconsHelper';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 24);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    return () => window.removeEventListener('scroll', updateHeader);
  }, []);

  return (
    <header className={`sb-navbar${scrolled ? ' sb-navbar-scrolled' : ''}`}>
      <div className="sb-container sb-nav-inner">
        <a href="#home" className="sb-brand">
          <span className="sb-logo-glass">
            <img src="/images/header-logo.png" alt="SuperBae Creative Hackathon" className="sb-brand-logo" width={121} height={63} />
          </span>
        </a>

        {/* Events and Register sit together in the right corner, Events first. */}
        <div className="sb-nav-actions">
          {/* Jumps to "Five Creative Tracks. One Big Stage." */}
          <a href="#categories" className="sb-nav-link">
            Events
          </a>

          <a href="#register" className="sb-register-link">
          <Button
            type="primary"
            shape="round"
            size="large"
            icon={<SparklesIcon size={15} />}
            className="sb-nav-cta"
            style={{
              background: '#eaff64',
              color: '#111827',
              // a 2px border in its own colour, so its box matches the dashed Events chip exactly
              border: '2px solid #eaff64',
              boxShadow: '0 8px 20px rgba(234, 255, 100, 0.22)',
            }}
          >
            Register
            </Button>
          </a>
        </div>
      </div>
    </header>
  );
}
