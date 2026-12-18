import { ExternalLink } from 'lucide-react';

const getInstagramEmbedUrl = (url = '') => {
  const match = url.match(/instagram\.com\/(p|reel|tv)\/([a-zA-Z0-9_-]+)/);
  if (!match) return null;
  return `https://www.instagram.com/${match[1]}/${match[2]}/embed`;
};

const InstagramEmbed = ({ url, title = 'Instagram Post' }) => {
  const embedUrl = getInstagramEmbedUrl(url);

  if (!embedUrl) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-outline"
        style={{ width: '100%' }}
      >
        View on Instagram
        <ExternalLink size={16} />
      </a>
    );
  }

  return (
    <div
      style={{
        borderRadius: 'var(--radius)',
        overflow: 'hidden',
        border: '1px solid var(--border-color)',
        backgroundColor: '#000',
      }}
    >
      <iframe
        src={embedUrl}
        title={title}
        width="100%"
        height="460"
        frameBorder="0"
        scrolling="no"
        allowTransparency="true"
        style={{ display: 'block', border: 0 }}
      />
    </div>
  );
};

export default InstagramEmbed;