import React, { useState, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Play,
  ExternalLink,
  RefreshCw,
  Clock,
  ArrowRight,
  Calendar,
  Film,
} from 'lucide-react';
import SEO from '../components/SEO';
import YouTubeIcon from '../components/YouTubeIcon';
import VideoTheaterPlayer from '../components/VideoTheaterPlayer';
import heroLogo from '../assets/hero.webp';
import skdevbanner from '../assets/skdev-banner.webp';
import { useToast } from '../context/ToastContext';
import {
  YOUTUBE_CHANNEL,
  UPCOMING_TRAILERS,
  useYouTubeVideos,
  getThumbnailUrl,
  formatVideoDate,
} from '../data/youtubeData';

export default function Videos() {
  const toast = useToast();
  const { videos, isRefreshing, isLiveSynced, refresh } = useYouTubeVideos();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedVideoId, setSelectedVideoId] = useState(null);
  const [playTrigger, setPlayTrigger] = useState(0);
  const [avatarSrc, setAvatarSrc] = useState(YOUTUBE_CHANNEL.avatar);

  const categories = useMemo(() => {
    const present = new Set(videos.map((v) => v.category).filter(Boolean));
    const ordered = ['All', 'Trailers', 'Showcases', 'Intro', 'Guides', 'Shorts'];
    return ordered.filter((cat) => cat === 'All' || present.has(cat));
  }, [videos]);

  const filteredVideos = useMemo(() => {
    if (selectedCategory === 'All') return videos;
    return videos.filter((v) => v.category === selectedCategory);
  }, [videos, selectedCategory]);

  const activeVideo =
    filteredVideos.find((v) => v.id === selectedVideoId) ||
    videos.find((v) => v.id === selectedVideoId) ||
    filteredVideos[0] ||
    videos[0];

  const handleSelectVideo = (id) => {
    setSelectedVideoId(id);
    setPlayTrigger((n) => n + 1);
    window.scrollTo({ top: 140, behavior: 'smooth' });
  };

  const handleRefresh = async () => {
    const ok = await refresh();
    if (ok) {
      toast.success('YouTube channel feed synced with @skdevstudiohq.');
    } else {
      toast.info('Showing saved showcase catalog. Open YouTube for latest uploads.');
    }
  };

  const videosJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'SkDev Studio — Trailers & App Videos',
    description:
      'Official YouTube trailers, product walkthroughs, and Android personalization showcases from SkDev Studio (@skdevstudiohq).',
    url: 'https://skdev.psatyakiran.in/videos',
    mainEntity: videos.map((video) => ({
      '@type': 'VideoObject',
      name: video.title,
      description: video.description || YOUTUBE_CHANNEL.tagline,
      thumbnailUrl: getThumbnailUrl(video.id, 'hqdefault'),
      uploadDate: video.publishedAt,
      embedUrl: `https://www.youtube.com/embed/${video.id}`,
      url: video.watchUrl,
    })),
  };

  return (
    <div className="container animate-fade-in" style={{ paddingTop: '48px', paddingBottom: '64px' }}>
      <SEO
        title="Trailers & Videos — SkDev Studio on YouTube"
        description="Watch official app trailers, intro showcases, and feature walkthroughs for Anify, Milky Launcher, and Aniset on @skdevstudiohq."
        keywords="skdev youtube, skdevstudiohq, milky launcher trailer, anify video showcase, aniset kwgt showcase, android app trailers"
        canonical="/videos"
        image={skdevbanner}
        jsonLd={videosJsonLd}
      />

      {/* Hero Header */}
      <header style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 36px auto' }}>
        <div style={{ marginBottom: '14px' }}>
          <span className="tech-badge">
            <span className="status-dot yt-dot" />
            {YOUTUBE_CHANNEL.handle} · {isLiveSynced ? 'Live synced' : 'Official channel'}
          </span>
        </div>
        <h1 style={{ marginBottom: '12px', fontSize: 'clamp(2rem, 5vw, 2.75rem)' }}>
          Trailers &amp; Videos
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.65, margin: '0 auto 24px auto' }}>
          Product introductions, launch trailers, and walkthroughs for Android suites crafted by SkDev Studio.
        </p>

        {/* Channel Actions Bar */}
        <div
          className="app-card"
          style={{
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            textAlign: 'left',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <img
              src={avatarSrc}
              alt={`${YOUTUBE_CHANNEL.name} logo`}
              onError={() => setAvatarSrc(heroLogo)}
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '1px solid var(--border-active)',
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                {YOUTUBE_CHANNEL.name}
              </div>
              <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                youtube.com/{YOUTUBE_CHANNEL.handle}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleRefresh}
              className="btn btn-secondary"
              disabled={isRefreshing}
              style={{ height: '36px', padding: '0 12px', fontSize: '0.825rem' }}
              title="Check for new YouTube uploads"
            >
              <RefreshCw size={14} className={isRefreshing ? 'spin-icon' : ''} />
              {isRefreshing ? 'Syncing...' : 'Refresh feed'}
            </button>

            <a
              href={YOUTUBE_CHANNEL.subscribeUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
              style={{ height: '36px', padding: '0 14px', fontSize: '0.825rem' }}
            >
              <YouTubeIcon size={15} style={{ color: '#dc2626' }} />
              Subscribe
              <ExternalLink size={12} style={{ opacity: 0.7 }} />
            </a>
          </div>
        </div>
      </header>

      {/* Active Theater Player */}
      <section style={{ marginBottom: '48px' }}>
        <VideoTheaterPlayer
          video={activeVideo}
          autoPlayOnChange={playTrigger > 0}
          playTrigger={playTrigger}
        />
      </section>

      {/* Published Library */}
      <section style={{ marginBottom: '56px' }}>
        <div
          className="flex-between"
          style={{
            marginBottom: '20px',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Film size={18} style={{ color: 'var(--accent-primary)' }} />
            <h2 style={{ margin: 0, fontSize: '1.35rem' }}>
              Published library ({filteredVideos.length})
            </h2>
          </div>

          {/* Filter Pills */}
          <div className="scroll-pills-container" style={{ maxWidth: '100%' }}>
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className="scroll-pill-item"
                  style={{
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid',
                    fontSize: '0.825rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 140ms var(--ease-standard)',
                    borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
                    backgroundColor: active ? 'var(--bg-raised)' : 'var(--bg-card)',
                    color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="stagger-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px, 100%), 1fr))',
            gap: '20px',
          }}
        >
          {filteredVideos.map((vid) => {
            const isSelected = activeVideo?.id === vid.id;
            return (
              <div
                key={vid.id}
                className="app-card yt-video-card"
                style={{
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  borderColor: isSelected ? 'var(--accent-border)' : 'var(--border-subtle)',
                }}
              >
                <button
                  type="button"
                  onClick={() => handleSelectVideo(vid.id)}
                  className="yt-card-thumb-btn"
                  aria-label={`Play ${vid.title} in theater`}
                >
                  <img
                    src={getThumbnailUrl(vid.id, 'hqdefault')}
                    alt={vid.title}
                    loading="lazy"
                  />
                  <div className="video-facade-scrim" aria-hidden="true" />
                  <span className="yt-card-play-pill">
                    <Play size={13} fill="currentColor" />
                    {isSelected ? 'In Theater' : 'Play'}
                  </span>
                </button>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span className="tech-badge">{vid.category || 'Video'}</span>
                    <span className="font-mono tabular-nums" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={11} /> {formatVideoDate(vid.publishedAt)}
                    </span>
                  </div>

                  <h3 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.35 }}>
                    {vid.title}
                  </h3>

                  {vid.description && (
                    <p
                      style={{
                        margin: 0,
                        fontSize: '0.84rem',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.55,
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {vid.description}
                    </p>
                  )}

                  <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', paddingTop: '8px' }}>
                    <button
                      type="button"
                      onClick={() => handleSelectVideo(vid.id)}
                      className="btn btn-secondary"
                      style={{ flex: 1, height: '34px', fontSize: '0.8rem' }}
                    >
                      <Play size={13} /> Watch here
                    </button>
                    <a
                      href={vid.watchUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary"
                      style={{ height: '34px', padding: '0 10px', fontSize: '0.8rem' }}
                      title="Open on YouTube"
                    >
                      <ExternalLink size={13} />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Upcoming Trailers Pipeline */}
      <section>
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Clock size={16} style={{ color: 'var(--accent-primary)' }} />
            <h2 style={{ margin: 0, fontSize: '1.35rem' }}>Upcoming trailers slate</h2>
          </div>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            New release trailers and walkthroughs sync automatically to this page once published on{' '}
            <a
              href={YOUTUBE_CHANNEL.url}
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--accent-primary)', textDecoration: 'underline' }}
            >
              {YOUTUBE_CHANNEL.handle}
            </a>.
          </p>
        </div>

        <div
          className="stagger-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',
            gap: '20px',
          }}
        >
          {UPCOMING_TRAILERS.map((item) => (
            <div
              key={item.id}
              className="app-card"
              style={{
                padding: '22px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '14px',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '12px' }}>
                  <span className="tech-badge">{item.tag}</span>
                  <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--accent-primary)' }}>
                    {item.eta}
                  </span>
                </div>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {item.title}
                </h3>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {item.subtitle}
                </p>
              </div>

              <div style={{ paddingTop: '12px', borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <NavLink
                  to={item.link}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.825rem',
                    fontWeight: 500,
                    color: 'var(--accent-primary)',
                  }}
                >
                  View app details <ArrowRight size={13} className="card-arrow" />
                </NavLink>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
