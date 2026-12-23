import { useState } from 'react';
import { Play } from 'lucide-react';

export const extractYouTubeId = (url = '') => {
  const input = String(url || '').trim();
  if (!input) return null;

  // Support pasting a raw 11-character video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;

  try {
    const parsed = new URL(input.startsWith('http') ? input : `https://${input}`);
    const host = parsed.hostname.replace(/^www\.|^m\./, '');

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;

      const parts = parsed.pathname.split('/').filter(Boolean);
      const markerIndex = parts.findIndex((p) =>
        ['embed', 'shorts', 'live', 'v'].includes(p)
      );
      if (markerIndex !== -1 && parts[markerIndex + 1]) {
        const id = parts[markerIndex + 1];
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
    }
  } catch {
    // Fall back to regex if URL parsing fails
  }

  const match = input.match(
    /(?:[?&]v=|youtu\.be\/|youtube\.com\/(?:embed|shorts|live|v)\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
};

export const getYouTubeThumbnail = (url = '', quality = 'hqdefault') => {
  const videoId = extractYouTubeId(url);
  if (!videoId) return '';
  return `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
};

export const getYouTubeEmbedUrl = (url = '', { autoplay = false } = {}) => {
  const videoId = extractYouTubeId(url);
  if (!videoId) return null;
  const params = new URLSearchParams({ rel: '0' });
  if (autoplay) params.set('autoplay', '1');
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
};

export const isDirectVideoUrl = (url = '') => {
  const cleaned = String(url || '').trim().split('?')[0].split('#')[0];
  return /\.(mp4|webm|ogg|mov|m4v)$/i.test(cleaned);
};

export const isImageUrl = (url = '') => {
  const cleaned = String(url || '').trim().split('?')[0].split('#')[0];
  return /\.(jpg|jpeg|png|webp|gif|avif|svg)$/i.test(cleaned);
};

export const isInstagramUrl = (url = '') => /instagram\.com/i.test(String(url || ''));

export const resolveMediaKind = ({ url = '', imageUrl = '', platform = '' } = {}) => {
  const mediaUrl = String(url || '').trim();
  const normalizedPlatform = String(platform || '').toLowerCase();

  if (extractYouTubeId(mediaUrl)) return 'youtube';
  if (isDirectVideoUrl(mediaUrl)) return 'video';
  if (normalizedPlatform === 'instagram' || isInstagramUrl(mediaUrl)) return 'external';
  if (isImageUrl(mediaUrl) || (!mediaUrl && imageUrl)) return 'image';
  if (mediaUrl) return 'external';
  return 'image';
};

const YouTubeEmbed = ({
  url,
  title = 'YouTube Video',
  autoplay = false,
  previewOnly = false,
  onPlay,
}) => {
  const [activated, setActivated] = useState(autoplay);
  const [thumbFailed, setThumbFailed] = useState(false);

  const videoId = extractYouTubeId(url);
  const embedUrl = getYouTubeEmbedUrl(url, { autoplay: activated || autoplay });
  const thumbnailUrl = getYouTubeThumbnail(url, 'hqdefault');

  if (!videoId || !embedUrl) {
    return (
      <div
        style={{
          padding: '2rem',
          textAlign: 'center',
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 'var(--radius)',
          color: 'var(--text-secondary)',
          fontSize: '0.9rem',
        }}
      >
        Invalid YouTube URL
      </div>
    );
  }

  if (previewOnly || !activated) {
    return (
      <button
        type="button"
        className="vj-video-thumb"
        style={{ borderRadius: 'var(--radius)' }}
        onClick={() => (onPlay ? onPlay() : setActivated(true))}
        aria-label={`Watch ${title}`}
      >
        {!thumbFailed && thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt={title}
            loading="lazy"
            onError={() => setThumbFailed(true)}
          />
        ) : (
          <div className="vj-video-placeholder">
            <Play size={22} />
            <span>Preview</span>
          </div>
        )}
        <span className="vj-video-scrim">
          <span className="vj-play-badge">
            <Play size={20} fill="currentColor" style={{ marginLeft: '2px' }} />
          </span>
        </span>
      </button>
    );
  }

  return (
    <div
      style={{
        position: 'relative',
        paddingBottom: '56.25%',
        height: 0,
        overflow: 'hidden',
        borderRadius: 'var(--radius)',
        backgroundColor: '#000',
      }}
    >
      <iframe
        src={embedUrl}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          border: 0,
        }}
      />
    </div>
  );
};

export default YouTubeEmbed;
