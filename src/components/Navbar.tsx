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

        <a href="#register" className="sb-register-link">
          <Button
            type="primary"
            shape="round"
            size="large"
            icon={<SparklesIcon size={15} />}
            style={{
              background: '#eaff64',
              color: '#111827',
              border: 'none',
              fontWeight: 800,
              boxShadow: '0 8px 20px rgba(234, 255, 100, 0.22)',
            }}
          >
            Register
          </Button>
        </a>
      </div>
    </header>
  );
}
