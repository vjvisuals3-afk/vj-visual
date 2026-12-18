import { Mail, Phone } from 'lucide-react';

const InstagramIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const YoutubeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
    <path d="m10 15 5-3-5-3z" />
  </svg>
);

const SocialLinks = ({ settings = {} }) => {
  const links = [
    {
      href: settings.instagramUrl,
      label: 'Instagram',
      icon: <InstagramIcon />,
    },
    {
      href: settings.youtubeUrl,
      label: 'YouTube',
      icon: <YoutubeIcon />,
    },
    {
      href: settings.email ? `mailto:${settings.email}` : null,
      label: 'Email',
      icon: <Mail size={20} />,
    },
    {
      href: settings.phone ? `tel:${settings.phone}` : null,
      label: 'Phone',
      icon: <Phone size={20} />,
    },
  ].filter((item) => item.href);

  if (links.length === 0) return null;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      {links.map((item) => (
        <a
          key={item.label}
          href={item.href}
          target={item.href.startsWith('http') ? '_blank' : undefined}
          rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
          aria-label={item.label}
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-card)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--gold)',
            transition: 'all var(--transition)',
          }}
        >
          {item.icon}
        </a>
      ))}
    </div>
  );
};

export default SocialLinks;