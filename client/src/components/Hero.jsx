import { Link } from 'react-router-dom';
import { Play, ArrowRight } from 'lucide-react';

const Hero = ({ settings = {} }) => {
  return (
    <section
      style={{
        padding: '6rem 0 5rem',
        background:
          'radial-gradient(circle at top center, rgba(212, 175, 55, 0.14), transparent 60%)',
        borderBottom: '1px solid var(--border-color)',
      }}
    >
      <div className="container" style={{ textAlign: 'center', maxWidth: '820px' }}>
        <span
          style={{
            display: 'inline-block',
            padding: '0.35rem 1rem',
            borderRadius: '999px',
            border: '1px solid var(--gold)',
            color: 'var(--gold)',
            fontSize: '0.85rem',
            fontWeight: 600,
            letterSpacing: '1px',
            textTransform: 'uppercase',
            marginBottom: '1.5rem',
          }}
        >
          {settings.siteName || 'VJ Visuals'}
        </span>

        <h1
          style={{
            fontSize: 'clamp(2.2rem, 5vw, 3.75rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            marginBottom: '1.25rem',
          }}
        >
          {settings.heroTitle || 'Crafting Cinematic Visuals That Captivate'}
        </h1>

        <p
          style={{
            fontSize: '1.1rem',
            color: 'var(--text-secondary)',
            marginBottom: '2.25rem',
            maxWidth: '640px',
            marginInline: 'auto',
          }}
        >
          {settings.heroSubtitle ||
            'High-impact video editing, color grading, reels, and commercial storytelling tailored for creators and brands.'}
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '1rem',
          }}
        >
          <Link to="/portfolio" className="btn btn-gold">
            <Play size={18} />
            Watch Portfolio
          </Link>
          <Link to="/contact" className="btn btn-outline">
            Start a Project
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Hero;