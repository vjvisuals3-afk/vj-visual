import { Link } from 'react-router-dom';
import { Film, Video, Sparkles, Clapperboard, Music, Layers } from 'lucide-react';
import ServiceCard from '../components/ServiceCard';

const Services = () => {
  const services = [
    {
      icon: <Film size={24} />,
      title: 'YouTube & Long-Form Editing',
      description: 'Clean pacing, B-roll integration, and retention-focused storytelling for creators.',
      features: ['Up to 4K export', 'Motion graphics & titles', 'Sound design & mixing', '2 revision rounds'],
      price: 'Custom Quote',
    },
    {
      icon: <Video size={24} />,
      title: 'Reels, Shorts & TikToks',
      description: 'Scroll-stopping vertical videos engineered for maximum watch time.',
      features: ['Animated captions', 'Trending audio sync', 'Fast 24–48h delivery', 'Bulk monthly packs'],
      price: 'Custom Quote',
    },
    {
      icon: <Clapperboard size={24} />,
      title: 'Commercial & Brand Films',
      description: 'Polished promotional edits for product launches, ads, and brand campaigns.',
      features: ['Script-to-cut pacing', 'Multi-ratio exports', 'Licensed music', 'Color grading included'],
      price: 'Custom Quote',
    },
    {
      icon: <Sparkles size={24} />,
      title: 'Color Grading',
      description: 'Cinematic color correction and custom looks for weddings, films, and ads.',
      features: ['RAW / Log workflow', 'Shot matching', 'Skin tone refinement', 'Custom look creation'],
      price: 'Custom Quote',
    },
    {
      icon: <Music size={24} />,
      title: 'Music Videos & Event Aftermovies',
      description: 'High-energy rhythm cuts synced to the beat for concerts, weddings, and artists.',
      features: ['Beat-synced transitions', 'Speed ramping', 'VFX accents', 'Teaser reel included'],
      price: 'Custom Quote',
    },
    {
      icon: <Layers size={24} />,
      title: 'Monthly Retainer',
      description: 'Dedicated editing partner for agencies and creators with consistent upload schedules.',
      features: ['Priority turnaround', 'Dedicated Slack/WhatsApp', 'Consistent brand style', 'Flexible volume'],
      price: 'Monthly Plan',
    },
  ];

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">Services</h1>
        <p className="section-subtitle">
          Precision editing and visual craft tailored to your platform and audience.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {services.map((service) => (
            <ServiceCard key={service.title} {...service} />
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <Link to="/contact" className="btn btn-gold">
            Request a Custom Quote
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Services;