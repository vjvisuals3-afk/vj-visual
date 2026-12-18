import { Link } from 'react-router-dom';
import { Award, Clock, Users } from 'lucide-react';

const About = ({ settings = {} }) => {
  const stats = [
    { icon: <Award size={24} />, label: 'Projects Delivered', value: '100+' },
    { icon: <Users size={24} />, label: 'Happy Clients', value: '50+' },
    { icon: <Clock size={24} />, label: 'Avg. Turnaround', value: '48h' },
  ];

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '900px' }}>
        <h1 className="section-title">About {settings.siteName || 'VJ Visuals'}</h1>
        <p className="section-subtitle">
          Turning raw footage into unforgettable visual stories.
        </p>

        <div className="card" style={{ marginBottom: '2.5rem', lineHeight: 1.8 }}>
          <p style={{ color: 'var(--text-primary)', marginBottom: '1rem' }}>
            {settings.aboutText ||
              'VJ Visuals is a creative video editing and post-production studio focused on cinematic storytelling, sharp pacing, and luxury visual aesthetics. Whether it is a high-retention social reel, a YouTube documentary, or a brand commercial, every frame is crafted with intention.'}
          </p>
          <p style={{ color: 'var(--text-secondary)' }}>
            We combine industry-standard editing workflows, bespoke sound design, and custom color grading to help creators and businesses stand out in crowded feeds.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
          {stats.map((stat) => (
            <div key={stat.label} className="card" style={{ textAlign: 'center' }}>
              <div style={{ color: 'var(--gold)', marginBottom: '0.5rem', display: 'flex', justifyContent: 'center' }}>
                {stat.icon}
              </div>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--gold)' }}>{stat.value}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        <Link to="/contact" className="btn btn-gold">
          Work With Us
        </Link>
      </div>
    </section>
  );
};

export default About;