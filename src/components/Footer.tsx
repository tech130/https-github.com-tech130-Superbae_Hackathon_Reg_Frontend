import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer
      style={{
        background: '#090913',
        color: 'rgba(255,255,255,0.75)',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        padding: '48px 0 32px',
      }}
    >
      <div className="sb-container">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 32,
            marginBottom: 32,
          }}
        >
          <div style={{ maxWidth: 400 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div className="sb-brand-mark" style={{ width: 36, height: 36, fontSize: 16 }}>
                SB
              </div>
              <span className="font-display" style={{ color: '#ffffff', fontWeight: 800, fontSize: 18 }}>
                SuperBae Creative Hackathon
              </span>
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.65, margin: 0 }}>
              A creative competition empowering content creators, UI/UX designers, ad strategists,
              video shooters, and graphic designers to showcase original talent and win ₹5,000.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 48, flexWrap: 'wrap' }}>
            <div>
              <div style={{ color: '#ffffff', fontWeight: 700, fontSize: 14, marginBottom: 12 }}>
                Hackathon
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5 }}>
                <a href="#home" style={{ color: 'inherit', textDecoration: 'none' }}>Home</a>
                <a href="#about" style={{ color: 'inherit', textDecoration: 'none' }}>About Hackathon</a>
                <a href="#categories" style={{ color: 'inherit', textDecoration: 'none' }}>Categories</a>
                <a href="#prizes" style={{ color: 'inherit', textDecoration: 'none' }}>Prizes</a>
                <a href="#sponsors" style={{ color: 'inherit', textDecoration: 'none' }}>Sponsors</a>
                <a href="#register" style={{ color: 'inherit', textDecoration: 'none' }}>Register Now</a>
              </div>
            </div>

            <div>
              <div style={{ color: '#ffffff', fontWeight: 700, fontSize: 14, marginBottom: 12 }}>
                Portals
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5 }}>
                <Link to="/status" style={{ color: 'inherit', textDecoration: 'none' }}>
                  Check Registration Status
                </Link>
                <Link to="/admin/login" style={{ color: '#a5b4fc', textDecoration: 'none', fontWeight: 600 }}>
                  Admin Dashboard Login
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.08)',
            paddingTop: 20,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 12,
            fontSize: 12.5,
            color: 'rgba(255,255,255,0.5)',
          }}
        >
          <span>© {new Date().getFullYear()} SuperBae Creative Hackathon. All rights reserved.</span>
          <span>Registration Fee: ₹99 &bull; Cash Prize: ₹5,000 &bull; Certificates for All</span>
        </div>
      </div>
    </footer>
  );
}
