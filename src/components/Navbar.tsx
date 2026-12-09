import { useState } from 'react';
import { Button, Drawer } from 'antd';
import { MenuOutlined, SearchOutlined, SparklesIcon } from './IconsHelper';
import { Link } from 'react-router-dom';

export function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = [
    { label: 'Home', href: '#home' },
    { label: 'About Hackathon', href: '#about' },
    { label: 'Categories', href: '#categories' },
    { label: 'Prizes', href: '#prizes' },
    { label: 'Sponsors', href: '#sponsors' },
    { label: 'Register Now', href: '#register' },
  ];

  return (
    <header className="sb-navbar">
      <div className="sb-container sb-nav-inner">
        <a href="#home" className="sb-brand">
          <div className="sb-brand-mark">SB</div>
          <div>
            <div className="font-display" style={{ fontWeight: 800, fontSize: 17, lineHeight: 1.1 }}>
              SuperBae
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', letterSpacing: '0.04em' }}>
              CREATIVE HACKATHON
            </div>
          </div>
        </a>

        <nav className="sb-nav-links" aria-label="Main navigation">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className="sb-nav-link">
              {item.label}
            </a>
          ))}
          <Link to="/status" className="sb-nav-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <SearchOutlined /> Check Status
          </Link>
          <a href="#register">
            <Button
              type="primary"
              shape="round"
              size="middle"
              icon={<SparklesIcon size={15} />}
              style={{
                background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                border: 'none',
                fontWeight: 600,
                boxShadow: '0 6px 18px rgba(99, 102, 241, 0.35)',
              }}
            >
              Register — ₹99
            </Button>
          </a>
        </nav>

        <Button
          type="text"
          className="sb-mobile-menu-btn"
          icon={<MenuOutlined style={{ color: '#ffffff', fontSize: 20 }} />}
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
        />
      </div>

      <Drawer
        title="SuperBae Creative Hackathon"
        placement="right"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              style={{ fontSize: 16, fontWeight: 600, color: '#0f172a', textDecoration: 'none' }}
            >
              {item.label}
            </a>
          ))}
          <Link
            to="/status"
            onClick={() => setDrawerOpen(false)}
            style={{ fontSize: 16, fontWeight: 600, color: '#4f46e5', textDecoration: 'none' }}
          >
            Check Registration Status
          </Link>
          <a href="#register" onClick={() => setDrawerOpen(false)}>
            <Button type="primary" block size="large" style={{ marginTop: 8 }}>
              Register Now (₹99)
            </Button>
          </a>
        </div>
      </Drawer>
    </header>
  );
}
