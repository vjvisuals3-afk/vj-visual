import { useEffect } from 'react';
import { X } from 'lucide-react';
import {
  extractYouTubeId,
  getYouTubeEmbedUrl,
  isDirectVideoUrl,
  resolveMediaKind,
} from './YouTubeEmbed';
import { resolveMediaUrl } from '../utils/mediaUrl';

const VideoModal = ({ item, isOpen, onClose }) => {
  const open = Boolean(isOpen ?? item);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || !item) return null;

  const rawMediaUrl = item.mediaUrl || item.videoUrl || item.url || '';
  const resolvedMediaUrl = resolveMediaUrl(rawMediaUrl);
  const resolvedImageUrl = resolveMediaUrl(item.imageUrl || item.thumbnailUrl || rawMediaUrl);
  const title = item.title || 'Project Preview';
  const category = item.category || '';

  const isLegacyYouTube = Boolean(extractYouTubeId(rawMediaUrl));
  const kind =
    item.kind ||
    (item.mediaType === 'image'
      ? 'image'
      : item.mediaType === 'video' && !isLegacyYouTube
        ? 'video'
        : resolveMediaKind({
            url: rawMediaUrl,
            imageUrl: item.imageUrl,
            platform: item.platform,
          }));

  const youtubeEmbedUrl =
    kind === 'youtube' ? getYouTubeEmbedUrl(rawMediaUrl, { autoplay: true }) : null;
  const isImage = kind === 'image';
  const isDirectVideo =
    kind === 'video' || (item.mediaType === 'video' && !youtubeEmbedUrl) || isDirectVideoUrl(rawMediaUrl);

  return (
    <div
      className="vj-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div className="vj-modal-dialog" onClick={(event) => event.stopPropagation()}>
        <div className="vj-modal-header">
          <div className="vj-modal-title-group">
            <h2 className="vj-modal-title">{title}</h2>
            {category && <span className="vj-modal-category">{category}</span>}
          </div>
          <button
            type="button"
            className="vj-modal-close"
            onClick={onClose}
            aria-label="Close preview"
          >
            <X size={18} />
          </button>
        </div>

        {isImage ? (
          <div className="vj-modal-stage vj-modal-stage-image">
            <img src={resolvedImageUrl} alt={title} />
          </div>
        ) : youtubeEmbedUrl ? (
          <div className="vj-modal-stage">
            <iframe
              key={youtubeEmbedUrl}
              src={youtubeEmbedUrl}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : isDirectVideo && resolvedMediaUrl ? (
          <div className="vj-modal-stage">
            <video
              key={resolvedMediaUrl}
              src={resolvedMediaUrl}
              controls
              autoPlay
              playsInline
              poster={resolveMediaUrl(item.thumbnailUrl) || undefined}
            />
          </div>
        ) : (
          <div
            className="vj-modal-stage"
            style={{
              display: 'grid',
              placeItems: 'center',
              color: 'var(--text-secondary)',
              padding: '2rem',
              textAlign: 'center',
            }}
          >
            <div>
              <p style={{ marginBottom: '1rem' }}>This media cannot be embedded directly.</p>
              {resolvedMediaUrl && (
                <a
                  href={resolvedMediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="vj-watch-btn"
                >
                  Open Video
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoModal;
