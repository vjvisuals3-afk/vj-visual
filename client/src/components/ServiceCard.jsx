import { Check } from 'lucide-react';

const ServiceCard = ({ icon, title, description, features = [], price }) => {
  return (
    <div
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
      }}
    >
      <div>
        {icon && (
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '10px',
              backgroundColor: 'var(--gold-glow)',
              color: 'var(--gold)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1.25rem',
            }}
          >
            {icon}
          </div>
        )}

        <h3 style={{ fontSize: '1.25rem', marginBottom: '0.6rem', color: 'var(--text-primary)' }}>
          {title}
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.25rem' }}>
          {description}
        </p>

        {features.length > 0 && (
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem' }}>
            {features.map((feat, idx) => (
              <li
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.9rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <Check size={16} color="var(--gold)" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {price && (
        <div
          style={{
            borderTop: '1px solid var(--border-color)',
            paddingTop: '1rem',
            fontWeight: 700,
            color: 'var(--gold)',
            fontSize: '1.05rem',
          }}
        >
          {price}
        </div>
      )}
    </div>
  );
};

export default ServiceCard;