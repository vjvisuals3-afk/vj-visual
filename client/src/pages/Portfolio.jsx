import { useEffect, useState } from 'react';
import { getPortfolio } from '../services/api';
import YouTubeEmbed from '../components/YouTubeEmbed';
import InstagramEmbed from '../components/InstagramEmbed';

const Portfolio = () => {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPortfolio()
      .then((res) => {
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.data || res.data?.items || [];
        setItems(list);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categories = ['All', ...new Set(items.map((item) => item.category).filter(Boolean))];
  const filtered = category === 'All' ? items : items.filter((item) => item.category === category);

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">Portfolio</h1>
        <p className="section-subtitle">
          Explore our latest edits, reels, and commercial projects.
        </p>

        {/* Category Filter */}
        {categories.length > 1 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '2rem' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`btn ${category === cat ? 'btn-gold' : 'btn-outline'}`}
                style={{ padding: '0.5rem 1.1rem', fontSize: '0.88rem' }}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Loading portfolio...</p>
        ) : filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-secondary)' }}>
              No portfolio items published yet. Check back soon!
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))', gap: '1.5rem' }}>
            {filtered.map((item) => (
              <div key={item._id || item.id} className="card">
                {item.platform === 'instagram' ? (
                  <InstagramEmbed url={item.videoUrl} title={item.title} />
                ) : (
                  <YouTubeEmbed url={item.videoUrl} title={item.title} />
                )}
                <div style={{ marginTop: '1rem' }}>
                  {item.category && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {item.category}
                    </span>
                  )}
                  <h3 style={{ fontSize: '1.15rem', marginTop: '0.25rem' }}>{item.title}</h3>
                  {item.description && (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Portfolio;