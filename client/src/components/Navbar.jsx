import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Film } from 'lucide-react';

const Navbar = ({ siteName = 'VJ Visuals' }) => {
  const [open, setOpen] = useState(false);

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Services', path: '/services' },
    { label: 'Portfolio', path: '/portfolio' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  const linkStyle = ({ isActive }) => ({
    color: isActive ? 'var(--gold)' : 'var(--text-primary)',
    fontWeight: isActive ? 600 : 400,
    fontSize: '0.95rem',
  });

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backgroundColor: 'rgba(10, 10, 10, 0.92)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid var(--border-color)',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '72px',
        }}
      >
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            fontSize: '1.35rem',
            fontWeight: 700,
            color: 'var(--gold)',
            letterSpacing: '0.5px',
          }}
        >
          <Film size={24} />
          <span>{siteName}</span>
        </Link>

        {/* Desktop Nav */}
        <nav
          className="desktop-nav"
          style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}
        >
          {navItems.map((item) => (
            <NavLink key={item.path} to={item.path} style={linkStyle}>
              {item.label}
            </NavLink>
          ))}
          <Link to="/contact" className="btn btn-gold" style={{ padding: '0.5rem 1.1rem' }}>
            Book a Project
          </Link>
        </nav>

        {/* Mobile Toggle */}
        <button
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          className="mobile-toggle"
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            color: 'var(--gold)',
            cursor: 'pointer',
          }}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <div
          style={{
            backgroundColor: 'var(--bg-secondary)',
            borderBottom: '1px solid var(--border-color)',
            padding: '1rem 1.25rem 1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              style={linkStyle}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <Link
            to="/contact"
            className="btn btn-gold"
            onClick={() => setOpen(false)}
          >
            Book a Project
          </Link>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-toggle { display: block !important; }
        }
      `}</style>
    </header>
  );
};

export default Navbar;