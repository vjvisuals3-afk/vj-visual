import { useState } from 'react';
import { Play, Expand, ExternalLink, Film, Image as ImageIcon } from 'lucide-react';
import { extractYouTubeId, getYouTubeThumbnail, resolveMediaKind } from './YouTubeEmbed';
import { resolveMediaUrl } from '../utils/mediaUrl';

const VideoCard = ({
  title = 'Untitled Project',
  category = '',
  description = '',
  mediaType = '',
  storageType = '',
  videoUrl = '',
  mediaUrl = '',
  url = '',
  imageUrl = '',
  thumbnailUrl = '',
  platform = '',
  featured = false,
  compact = false,
  onWatch,
  extraActions = null,
}) => {
  const [thumbFailed, setThumbFailed] = useState(false);

  const rawPrimaryUrl = mediaUrl || videoUrl || imageUrl || url || '';
  const resolvedPrimaryUrl = resolveMediaUrl(rawPrimaryUrl);
  const resolvedCustomThumb = resolveMediaUrl(thumbnailUrl);
  const resolvedImageUrl = resolveMediaUrl(imageUrl);

  const isLegacyLink = storageType === 'link' || Boolean(extractYouTubeId(rawPrimaryUrl));
  let kind;
  if (mediaType === 'image') {
    kind = 'image';
  } else if (mediaType === 'video' && !isLegacyLink) {
    kind = 'video';
  } else {
    kind = resolveMediaKind({
      url: rawPrimaryUrl,
      imageUrl: rawPrimaryUrl || imageUrl,
      platform,
    });
  }

  const isExternal = kind === 'external';
  const isImage = kind === 'image';
  const isUploadedVideo = kind === 'video';

  const resolvedThumb =
    resolvedCustomThumb ||
    (isImage ? resolvedImageUrl || resolvedPrimaryUrl : '') ||
    (kind === 'youtube' ? getYouTubeThumbnail(rawPrimaryUrl, 'hqdefault') : '');

  const handleOpen = () => {
    if (isExternal) {
      if (resolvedPrimaryUrl) {
        window.open(resolvedPrimaryUrl, '_blank', 'noopener,noreferrer');
      }
      return;
    }

    onWatch?.({
      title,
      category,
      description,
      mediaType: isImage ? 'image' : 'video',
      storageType,
      mediaUrl: resolvedPrimaryUrl,
      videoUrl: resolvedPrimaryUrl,
      imageUrl: isImage ? resolvedImageUrl || resolvedPrimaryUrl : '',
      thumbnailUrl: resolvedThumb,
      platform,
      kind,
    });
  };

  const buttonIcon = isExternal ? (
    <ExternalLink size={14} />
  ) : isImage ? (
    <Expand size={14} />
  ) : (
    <Play size={14} fill="currentColor" />
  );

  const buttonLabel = isExternal
    ? 'Open Video'
    : isImage
      ? 'View Image'
      : 'Watch Video';

  const badgeIcon = isExternal ? (
    <ExternalLink size={compact ? 16 : 20} />
  ) : isImage ? (
    <Expand size={compact ? 16 : 20} />
  ) : (
    <Play size={compact ? 16 : 20} fill="currentColor" style={{ marginLeft: '2px' }} />
  );

  const mediaTag = isImage
    ? 'Image'
    : kind === 'youtube'
      ? 'YouTube'
      : isUploadedVideo
        ? 'Video'
        : platform || '';

  return (
    <article className={`vj-video-card${compact ? ' vj-video-card-compact' : ''}`}>
      <button
        type="button"
        className="vj-video-thumb"
        onClick={handleOpen}
        aria-label={`${buttonLabel}: ${title}`}
      >
        {!thumbFailed && resolvedThumb ? (
          <img
            src={resolvedThumb}
            alt={title}
            loading="lazy"
            onError={() => setThumbFailed(true)}
          />
        ) : isUploadedVideo && resolvedPrimaryUrl && !thumbFailed ? (
          <video
            src={`${resolvedPrimaryUrl}#t=0.5`}
            preload="metadata"
            muted
            playsInline
            style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }}
            onError={() => setThumbFailed(true)}
          />
        ) : (
          <div className="vj-video-placeholder">
            {isImage ? <ImageIcon size={24} /> : <Film size={24} />}
            <span>{mediaTag || (isImage ? 'Image' : 'Video')}</span>
          </div>
        )}

        {(category || featured) && (
          <span className="vj-video-top-badges">
            {mediaTag && <span className="vj-video-platform-tag">{mediaTag}</span>}
            {featured && <span className="vj-video-featured-tag">Featured</span>}
          </span>
        )}
        {!category && !featured && mediaTag && (
          <span className="vj-video-top-badges">
            <span className="vj-video-platform-tag">{mediaTag}</span>
          </span>
        )}

        <span className="vj-video-scrim">
          <span className="vj-play-badge">{badgeIcon}</span>
        </span>
      </button>

      <div className="vj-video-body">
        <div className="vj-video-meta">
          {category && <span className="vj-video-category">{category}</span>}
          <h3 className="vj-video-title">{title}</h3>
          {description && !compact && <p className="vj-video-desc">{description}</p>}
        </div>

        <div className="vj-video-footer">
          {isExternal ? (
            <a
              href={resolvedPrimaryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`vj-watch-btn${compact ? ' vj-watch-btn-sm' : ''}`}
            >
              {buttonIcon}
              <span>{buttonLabel}</span>
            </a>
          ) : (
            <button
              type="button"
              className={`vj-watch-btn${compact ? ' vj-watch-btn-sm' : ''}`}
              onClick={handleOpen}
            >
              {buttonIcon}
              <span>{buttonLabel}</span>
            </button>
          )}
          {extraActions}
        </div>
      </div>
    </article>
  );
};

export default VideoCard;
