import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Film, Sparkles, Video, ArrowRight } from 'lucide-react';
import Hero from '../components/Hero';
import ServiceCard from '../components/ServiceCard';
import YouTubeEmbed from '../components/YouTubeEmbed';
import InstagramEmbed from '../components/InstagramEmbed';
import { getPortfolio } from '../services/api';

const Home = ({ settings = {} }) => {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    getPortfolio({ featured: true })
      .then((res) => setFeatured(res.data.slice(0, 3)))
      .catch(() => {});
  }, []);

  const coreServices = [
    {
      icon: <Film size={24} />,
      title: 'Cinematic Video Editing',
      description: 'Story-driven edits for YouTube, brand films, and documentaries.',
      features: ['Pacing & storytelling', 'Sound design & SFX', '4K delivery'],
    },
    {
      icon: <Video size={24} />,
      title: 'Reels & Short-Form',
      description: 'High-retention vertical edits built for Instagram Reels and Shorts.',
      features: ['Dynamic captions', 'Hook optimization', 'Fast turnaround'],
    },
    {
      icon: <Sparkles size={24} />,
      title: 'Color Grading',
      description: 'Film-grade color correction and signature gold-and-shadow looks.',
      features: ['Skin tone balance', 'Custom LUT matching', 'HDR-ready output'],
    },
  ];

  return (
    <div>
      <Hero settings={settings} />

      {/* Featured Services */}
      <section className="section">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
            <div>
              <h2 className="section-title">What We Do</h2>
              <p className="section-subtitle" style={{ marginBottom: 0 }}>
                End-to-end post-production tailored for creators and brands.
              </p>
            </div>
            <Link to="/services" className="btn btn-outline">
              All Services <ArrowRight size={16} />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {coreServices.map((service) => (
              <ServiceCard key={service.title} {...service} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Work */}
      {featured.length > 0 && (
        <section className="section" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
              <div>
                <h2 className="section-title">Featured Work</h2>
                <p className="section-subtitle" style={{ marginBottom: 0 }}>
                  Selected edits from recent client projects.
                </p>
              </div>
              <Link to="/portfolio" className="btn btn-outline">
                View Full Portfolio <ArrowRight size={16} />
              </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
              {featured.map((item) => (
                <div key={item._id} className="card">
                  {item.platform === 'instagram' ? (
                    <InstagramEmbed url={item.videoUrl} title={item.title} />
                  ) : (
                    <YouTubeEmbed url={item.videoUrl} title={item.title} />
                  )}
                  <h3 style={{ marginTop: '1rem', fontSize: '1.1rem' }}>{item.title}</h3>
                  {item.category && (
                    <span style={{ fontSize: '0.85rem', color: 'var(--gold)' }}>{item.category}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="section">
        <div
          className="container card"
          style={{
            textAlign: 'center',
            padding: '3.5rem 2rem',
            borderColor: 'var(--gold)',
            background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.1), var(--bg-card))',
          }}
        >
          <h2 className="section-title">Ready to Elevate Your Visuals?</h2>
          <p className="section-subtitle" style={{ maxWidth: '560px', marginInline: 'auto' }}>
            Tell us about your footage, timeline, and vision. We will get back to you within 24 hours.
          </p>
          <Link to="/contact" className="btn btn-gold">
            Book a Project <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;