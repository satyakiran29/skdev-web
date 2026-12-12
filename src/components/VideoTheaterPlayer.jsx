import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Play, ExternalLink, Calendar, Share2, ArrowRight } from 'lucide-react';
import YouTubeIcon from './YouTubeIcon';
import {
  YOUTUBE_CHANNEL,
  formatVideoDate,
  getEmbedUrl,
  getThumbnailUrl,
} from '../data/youtubeData';
import { useToast } from '../context/ToastContext';

function VideoTheaterPlayerInner({ video, initialAutoPlay = false, compact = false }) {
  const toast = useToast();
  const [isPlaying, setIsPlaying] = useState(initialAutoPlay);
  const [thumbSrc, setThumbSrc] = useState(() => getThumbnailUrl(video.id, 'maxresdefault'));

  const formattedDate = formatVideoDate(video.publishedAt);
  const watchUrl = video.watchUrl || `https://www.youtube.com/watch?v=${video.id}`;

  const handleShareVideo = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: video.title,
          text: `${video.title} — ${YOUTUBE_CHANNEL.name}`,
          url: watchUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(watchUrl);
      toast.success('Copied video link to clipboard.');
    } catch (err) {
      if (err?.name !== 'AbortError') {
        await navigator.clipboard.writeText(watchUrl);
        toast.success('Copied video link to clipboard.');
      }
    }
  };

  return (
    <div
      className="app-card"
      style={{
        padding: compact ? '16px' : '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        height: '100%',
      }}
    >
      {/* 16:9 Video Viewport */}
      <div className="video-player-frame">
        {isPlaying ? (
          <iframe
            key={video.id}
            src={getEmbedUrl(video.id, { autoplay: true })}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            className="video-facade-btn"
            onClick={() => setIsPlaying(true)}
            aria-label={`Play ${video.title}`}
          >
            <img
              src={thumbSrc}
              alt={`${video.title} video thumbnail`}
              className="video-facade-img"
              onError={() => {
                if (!thumbSrc.includes('hqdefault')) {
                  setThumbSrc(getThumbnailUrl(video.id, 'hqdefault'));
                }
              }}
            />
            <div className="video-facade-scrim" aria-hidden="true" />

            {/* Top Metadata Bar */}
            <div className="video-facade-top">
              <span className="tech-badge" style={{ backgroundColor: 'rgba(7, 8, 13, 0.82)' }}>
                <span className="status-dot yt-dot" />
                {video.category || 'Showcase'}
              </span>
              <span className="tech-badge" style={{ backgroundColor: 'rgba(7, 8, 13, 0.82)' }}>
                {YOUTUBE_CHANNEL.handle}
              </span>
            </div>

            {/* Centered Play Trigger */}
            <div className="yt-play-btn" aria-hidden="true">
              <Play size={22} fill="currentColor" style={{ marginLeft: '2px' }} />
            </div>

            {/* Bottom Caption Strip */}
            <div className="video-facade-bottom">
              <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--accent-hover)' }}>
                Click to play trailer
              </span>
            </div>
          </button>
        )}
      </div>

      {/* Video Metadata & Actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span className="tech-badge" style={{ color: 'var(--accent-primary)', borderColor: 'var(--accent-border)' }}>
              {video.category || 'Video'}
            </span>
            {formattedDate && (
              <span
                className="font-mono tabular-nums"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                }}
              >
                <Calendar size={12} /> {formattedDate}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              onClick={handleShareVideo}
              className="btn-icon"
              title="Share video link"
              aria-label="Share video link"
              style={{ width: '32px', height: '32px', border: '1px solid var(--border-subtle)' }}
            >
              <Share2 size={14} />
            </button>
            <a
              href={watchUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
              style={{ height: '32px', padding: '0 10px', fontSize: '0.78rem' }}
            >
              <YouTubeIcon size={14} style={{ color: '#ef4444' }} />
              Watch on YouTube
              <ExternalLink size={12} style={{ color: 'var(--text-muted)' }} />
            </a>
          </div>
        </div>

        <h3 style={{ margin: 0, fontSize: compact ? '1.1rem' : '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          {video.title}
        </h3>

        {video.description && (
          <p
            style={{
              margin: 0,
              fontSize: '0.875rem',
              lineHeight: 1.6,
              color: 'var(--text-secondary)',
            }}
          >
            {video.description}
          </p>
        )}

        {video.appLink && (
          <div style={{ marginTop: 'auto', paddingTop: '6px' }}>
            <NavLink
              to={video.appLink}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.825rem',
                fontWeight: 500,
                color: 'var(--accent-primary)',
              }}
            >
              {video.appLabel || 'Explore featured apps'} <ArrowRight size={13} />
            </NavLink>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Interactive 16:9 YouTube player with privacy-friendly click-to-play facade
 * that avoids heavy third-party embed scripts until playback starts.
 */
export default function VideoTheaterPlayer({
  video,
  autoPlayOnChange = false,
  playTrigger = 0,
  compact = false,
}) {
  if (!video) return null;
  return (
    <VideoTheaterPlayerInner
      key={`${video.id}-${playTrigger}`}
      video={video}
      initialAutoPlay={autoPlayOnChange}
      compact={compact}
    />
  );
}
