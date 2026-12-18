import { Link } from 'react-router-dom';
import SocialLinks from './SocialLinks';

const Footer = ({ settings = {} }) => {
  const siteName = settings.siteName || 'VJ Visuals';

  return (
    <footer
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-color)',
        padding: '3rem 0 2rem',
        marginTop: '4rem',
      }}
    >
      <div
        className="container"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '2rem',
          marginBottom: '2.5rem',
        }}
      >
        <div>
          <h3 style={{ color: 'var(--gold)', marginBottom: '0.75rem', fontSize: '1.25rem' }}>
            {siteName}
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {settings.tagline || 'Cinematic video editing, color grading, and visual storytelling.'}
          </p>
        </div>

        <div>
          <h4 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>Quick Links</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            <Link to="/">Home</Link>
            <Link to="/services">Services</Link>
            <Link to="/portfolio">Portfolio</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
          </div>
        </div>

        <div>
          <h4 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>Connect</h4>
          <SocialLinks settings={settings} />
        </div>
      </div>

      <div
        className="container"
        style={{
          borderTop: '1px solid var(--border-color)',
          paddingTop: '1.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          color: 'var(--text-secondary)',
          fontSize: '0.85rem',
        }}
      >
        <span>© {new Date().getFullYear()} {siteName}. All rights reserved.</span>
        <Link to="/admin/login" style={{ color: 'var(--text-secondary)' }}>
          Admin Portal
        </Link>
      </div>
    </footer>
  );
};

export default Footer;