import { useEffect, useState } from 'react';
import { getPortfolio, getCategories } from '../services/api';
import VideoCard from '../components/VideoCard';
import VideoModal from '../components/VideoModal';

const MEDIA_FILTERS = [
  { key: 'all', label: 'All Media' },
  { key: 'video', label: 'Videos' },
  { key: 'image', label: 'Images' },
];

const normalizeArray = (res) => {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.data?.items)) return res.data.items;
  return [];
};

const Portfolio = () => {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [mediaFilter, setMediaFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [activeMedia, setActiveMedia] = useState(null);

  useEffect(() => {
    let active = true;
    getCategories()
      .then((res) => {
        if (!active) return;
        setCategories(normalizeArray(res));
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const params = {};
    if (activeCategory !== 'All') params.category = activeCategory;
    if (mediaFilter !== 'all') params.mediaType = mediaFilter;

    getPortfolio(params)
      .then((res) => {
        if (!active) return;
        setItems(normalizeArray(res));
      })
      .catch(() => {
        if (active) setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeCategory, mediaFilter]);

  const handleCategoryChange = (value) => {
    setLoading(true);
    setActiveCategory(value);
  };

  const handleMediaFilterChange = (value) => {
    setLoading(true);
    setMediaFilter(value);
  };

  const categoryNames = categories.map((c) => c.name).filter(Boolean);

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">Portfolio</h1>
        <p className="section-subtitle">
          Explore our latest edits, shoots, reels, and commercial visuals.
        </p>

        {/* Dynamic Category Filters */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '2rem',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            <button
              type="button"
              onClick={() => handleCategoryChange('All')}
              className={`btn ${activeCategory === 'All' ? 'btn-gold' : 'btn-outline'}`}
              style={{ padding: '0.48rem 1.05rem', fontSize: '0.86rem' }}
            >
              All
            </button>
            {categoryNames.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => handleCategoryChange(name)}
                className={`btn ${activeCategory === name ? 'btn-gold' : 'btn-outline'}`}
                style={{ padding: '0.48rem 1.05rem', fontSize: '0.86rem' }}
              >
                {name}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {MEDIA_FILTERS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => handleMediaFilterChange(opt.key)}
                className={`btn ${mediaFilter === opt.key ? 'btn-gold' : 'btn-outline'}`}
                style={{ padding: '0.38rem 0.85rem', fontSize: '0.8rem' }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Loading portfolio...</p>
        ) : items.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-secondary)' }}>
              No portfolio items found for this filter yet.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))',
              gap: '1.5rem',
            }}
          >
            {items.map((item) => (
              <VideoCard
                key={item._id || item.id}
                title={item.title}
                category={item.category}
                description={item.description}
                mediaType={item.mediaType}
                storageType={item.storageType}
                mediaUrl={item.mediaUrl}
                videoUrl={item.videoUrl}
                imageUrl={item.imageUrl}
                thumbnailUrl={item.thumbnailUrl}
                platform={item.platform}
                featured={item.featured}
                onWatch={setActiveMedia}
              />
            ))}
          </div>
        )}
      </div>

      <VideoModal
        item={activeMedia}
        isOpen={Boolean(activeMedia)}
        onClose={() => setActiveMedia(null)}
      />
    </section>
  );
};

export default Portfolio;
