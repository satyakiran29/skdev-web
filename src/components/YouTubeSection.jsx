import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowRight, Play, Clock, ExternalLink, Film } from 'lucide-react';
import YouTubeIcon from './YouTubeIcon';
import VideoTheaterPlayer from './VideoTheaterPlayer';
import heroLogo from '../assets/hero.webp';
import {
  YOUTUBE_CHANNEL,
  UPCOMING_TRAILERS,
  useYouTubeVideos,
  getThumbnailUrl,
  formatVideoDate,
} from '../data/youtubeData';

/**
 * Home page section showcasing YouTube trailers, intros, and upcoming launch videos.
 */
export default function YouTubeSection() {
  const { videos, isLiveSynced } = useYouTubeVideos();
  const [selectedId, setSelectedId] = useState(null);
  const [playTrigger, setPlayTrigger] = useState(0);
  const [avatarSrc, setAvatarSrc] = useState(YOUTUBE_CHANNEL.avatar);

  const activeVideo =
    videos.find((v) => v.id === selectedId) || videos[0];

  const handleSelectVideo = (videoId) => {
    setSelectedId(videoId);
    setPlayTrigger((n) => n + 1);
  };

  return (
    <section className="animate-fade-in" style={{ padding: '48px 0 32px 0' }}>
      {/* Section Header */}
      <div
        className="flex-between"
        style={{
          marginBottom: '24px',
          alignItems: 'flex-end',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '6px',
              flexWrap: 'wrap',
            }}
          >
            <span
              className="font-mono"
              style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}
            >
              SkDev Studio on YouTube
            </span>
            <span className="tech-badge">
              <span className="status-dot yt-dot" />
              {YOUTUBE_CHANNEL.handle}
              {isLiveSynced ? ' · Synced' : ''}
            </span>
          </div>
          <h2 style={{ margin: 0, fontSize: 'clamp(1.4rem, 3.5vw, 1.85rem)' }}>
            Trailers &amp; app videos
          </h2>
        </div>

        <NavLink
          to="/videos"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            color: 'var(--accent-primary)',
            fontSize: '0.875rem',
            fontWeight: 500,
          }}
        >
          All trailers &amp; videos <ArrowRight size={14} />
        </NavLink>
      </div>

      {/* Main Split Theater + Queue Grid */}
      <div className="yt-showcase-grid">
        {/* Featured Video Theater */}
        <VideoTheaterPlayer
          video={activeVideo}
          autoPlayOnChange={playTrigger > 0}
          playTrigger={playTrigger}
          compact
        />

        {/* Right Column: Channel Card + Playlist + Upcoming Trailers */}
        <div
          className="app-card"
          style={{
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            height: '100%',
          }}
        >
          {/* Channel Identity Strip */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              paddingBottom: '16px',
              borderBottom: '1px solid var(--border-subtle)',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
              <img
                src={avatarSrc}
                alt={`${YOUTUBE_CHANNEL.name} avatar`}
                onError={() => setAvatarSrc(heroLogo)}
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '1px solid var(--border-active)',
                  flexShrink: 0,
                }}
              />
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    lineHeight: 1.25,
                  }}
                >
                  {YOUTUBE_CHANNEL.name}
                </div>
                <div
                  className="font-mono"
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  {YOUTUBE_CHANNEL.handle}
                </div>
              </div>
            </div>

            <a
              href={YOUTUBE_CHANNEL.subscribeUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
              style={{ height: '34px', padding: '0 12px', fontSize: '0.8rem' }}
            >
              <YouTubeIcon size={14} style={{ color: '#dc2626' }} />
              Subscribe
            </a>
          </div>

          {/* Live Uploads List */}
          <div>
            <div
              className="font-mono"
              style={{
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span>Published videos ({videos.length})</span>
              <Film size={12} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {videos.slice(0, 4).map((vid) => {
                const isSelected = activeVideo?.id === vid.id;
                return (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => handleSelectVideo(vid.id)}
                    className={`yt-queue-item ${isSelected ? 'active' : ''}`}
                  >
                    <div className="yt-queue-thumb">
                      <img
                        src={getThumbnailUrl(vid.id, 'hqdefault')}
                        alt={vid.title}
                        loading="lazy"
                      />
                      <span className="yt-queue-play-badge" aria-hidden="true">
                        <Play size={10} fill="currentColor" />
                      </span>
                    </div>
                    <div style={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
                      <div
                        style={{
                          fontSize: '0.85rem',
                          fontWeight: 500,
                          color: isSelected ? 'var(--accent-primary)' : 'var(--text-primary)',
                          lineHeight: 1.35,
                          marginBottom: '3px',
                        }}
                      >
                        {vid.title}
                      </div>
                      <div
                        className="font-mono tabular-nums"
                        style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}
                      >
                        {isSelected ? 'Selected' : (vid.category || 'Video')} · {formatVideoDate(vid.publishedAt)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Upcoming Trailers Slate */}
          <div style={{ marginTop: 'auto', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)' }}>
            <div
              className="font-mono"
              style={{
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span>Upcoming trailers</span>
              <Clock size={12} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {UPCOMING_TRAILERS.map((item) => (
                <NavLink
                  key={item.id}
                  to={item.link}
                  className="yt-upcoming-item"
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: '0.825rem',
                        fontWeight: 500,
                        color: 'var(--text-primary)',
                        lineHeight: 1.35,
                        marginBottom: '2px',
                      }}
                    >
                      {item.title}
                    </div>
                    <div
                      className="font-mono"
                      style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}
                    >
                      {item.tag} · {item.eta}
                    </div>
                  </div>
                  <ArrowRight size={13} className="yt-upcoming-arrow" />
                </NavLink>
              ))}
            </div>
          </div>

          {/* Bottom Channel Link */}
          <a
            href={YOUTUBE_CHANNEL.url}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary"
            style={{ width: '100%', justifyContent: 'space-between', height: '38px', fontSize: '0.825rem' }}
          >
            <span>Open YouTube channel</span>
            <ExternalLink size={14} style={{ color: 'var(--text-muted)' }} />
          </a>
        </div>
      </div>
    </section>
  );
}
