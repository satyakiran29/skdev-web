import { useState, useEffect, useCallback } from 'react';

export const YOUTUBE_CHANNEL = {
  name: 'SkDev Studio',
  handle: '@skdevstudiohq',
  channelId: 'UCAJqOrigqwwRIPabtuWBuaA',
  url: 'https://www.youtube.com/@skdevstudiohq',
  subscribeUrl: 'https://www.youtube.com/@skdevstudiohq?sub_confirmation=1',
  rssUrl: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCAJqOrigqwwRIPabtuWBuaA',
  avatar:
    'https://yt3.googleusercontent.com/Y4eB8Go4zYgl1Bh5g4CpIpujjOjRuGT2AvA2uifOHZvAWQR3-xPUoHhdAVHqJCFgiyUiBq0npg=s900-c-k-c0x00ffffff-no-rj',
  tagline: 'App showcases, launch trailers, and Android customization builds.',
};

/**
 * Curated seed videos so initial render is instant even before RSS sync finishes
 * or when offline. Newly uploaded videos from @skdevstudiohq are automatically merged
 * by useYouTubeVideos().
 */
export const SEED_VIDEOS = [
  {
    id: 'SYLuK1gD-h8',
    title: 'Anify: Free Android App for Widgets, 290+ Wallpapers & Life Calendar',
    category: 'Trailers',
    publishedAt: '2026-12-15T17:24:12Z',
    description:
      'Anify gives your Android phone 25 native home screen widgets, 290+ wallpapers, Life Calendar, Creative Lab auto-rotation, Focus Lock, and Sticker Studio (990+ packs).',
    watchUrl: 'https://www.youtube.com/watch?v=SYLuK1gD-h8',
    appLink: '/apps/anify',
    appLabel: 'Explore Anify',
  },
  {
    id: 'icW3zVSz-0w',
    title: 'Welcome to SkDev - Intro',
    category: 'Intro',
    publishedAt: '2026-12-12T18:22:08Z',
    description:
      'Welcome to SkDev! I build Android apps, widgets, and customization tools, and this channel is where I showcase them — featuring Anify, Aniset, and upcoming launches.',
    watchUrl: 'https://www.youtube.com/watch?v=icW3zVSz-0w',
    appLink: '/apps',
    appLabel: 'Explore Apps',
  },
];

/**
 * Upcoming trailers & showcase videos tied directly to the active product roadmap.
 */
export const UPCOMING_TRAILERS = [
  {
    id: 'upcoming-milky-trailer',
    title: 'Milky Launcher — Official Launch Trailer',
    subtitle: 'Jetpack Compose motion tokens, smart search & native widgets showcase.',
    eta: 'Target: 25 Dec 2026',
    tag: 'Launch Trailer',
    link: '/apps/milky-launcher',
  },
  {
    id: 'upcoming-anify-showcase',
    title: 'Anify v1.1.7 — Feature & Widget Walkthrough',
    subtitle: 'Sticker Studio, BlockIt focus lock, and ready-to-use home screen widgets.',
    eta: 'In Production',
    tag: 'App Showcase',
    link: '/apps/anify',
  },
  {
    id: 'upcoming-pockio-preview',
    title: 'Pockio — Offline Expense & Sub Tracker Preview',
    subtitle: 'Under-5-second quick add, offline ML Kit receipt OCR, 9 widgets & encrypted backups.',
    eta: 'In Development',
    tag: 'Upcoming App',
    link: '/apps/pockio',
  },
  {
    id: 'upcoming-aniset-showcase',
    title: 'Aniset 2.0 — Anime KWGT & KLWP Pack Preview',
    subtitle: 'Redesigned widget packs, live wallpapers, and color customization walkthrough.',
    eta: 'Upcoming Sprint',
    tag: 'Widget Pack',
    link: '/apps/aniset',
  },
];

const CACHE_KEY = 'skdev_youtube_feed_v2';
const CACHE_TTL_MS = 10 * 60 * 1000;

export function getThumbnailUrl(videoId, quality = 'maxresdefault') {
  return `https://i.ytimg.com/vi/${videoId}/${quality}.jpg`;
}

export function getEmbedUrl(videoId, { autoplay = true } = {}) {
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    autoplay: autoplay ? '1' : '0',
  });
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

export function extractVideoId(linkOrGuid = '') {
  if (!linkOrGuid) return null;
  if (linkOrGuid.startsWith('yt:video:')) {
    return linkOrGuid.replace('yt:video:', '').trim();
  }
  const watchMatch = linkOrGuid.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch) return watchMatch[1];
  const shortMatch = linkOrGuid.match(/(?:youtu\.be|shorts|embed)\/([a-zA-Z0-9_-]{11})/);
  return shortMatch ? shortMatch[1] : null;
}

export function inferVideoCategory(title = '', description = '', link = '') {
  const text = `${title} ${description}`.toLowerCase();
  if (link.includes('/shorts/') || text.includes('#shorts')) return 'Shorts';
  if (text.includes('trailer') || text.includes('teaser') || text.includes('launch')) return 'Trailers';
  if (text.includes('intro') || text.includes('welcome to skdev')) return 'Intro';
  if (text.includes('tutorial') || text.includes('guide') || text.includes('how to') || text.includes('setup')) {
    return 'Guides';
  }
  return 'Showcases';
}

export function stripRssHtml(rawHtml = '') {
  if (!rawHtml) return '';
  return rawHtml
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/p>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatVideoDate(dateString) {
  if (!dateString) return '';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function mergeVideos(remoteItems = []) {
  const seedById = new Map(SEED_VIDEOS.map((item) => [item.id, item]));
  const mergedMap = new Map();

  for (const item of remoteItems) {
    const id = extractVideoId(item.guid || item.link);
    if (!id) continue;
    const curated = seedById.get(id);
    const cleanedDesc = stripRssHtml(item.description || item.content || '');
    mergedMap.set(id, {
      id,
      title: item.title || curated?.title || 'SkDev Studio Video',
      category: curated?.category || inferVideoCategory(item.title, cleanedDesc, item.link),
      publishedAt: item.pubDate ? new Date(item.pubDate.replace(' ', 'T') + 'Z').toISOString() : (curated?.publishedAt || ''),
      description: curated?.description || cleanedDesc,
      watchUrl: `https://www.youtube.com/watch?v=${id}`,
      isShort: Boolean(item.link && item.link.includes('/shorts/')),
      appLink: curated?.appLink || null,
      appLabel: curated?.appLabel || null,
    });
  }

  for (const seed of SEED_VIDEOS) {
    if (!mergedMap.has(seed.id)) {
      mergedMap.set(seed.id, seed);
    }
  }

  return Array.from(mergedMap.values()).sort((a, b) => {
    const timeA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const timeB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    return timeB - timeA;
  });
}

function readCachedVideos() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.videos) || parsed.videos.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Loads curated channel videos immediately and syncs recent uploads from @skdevstudiohq RSS feed.
 */
export function useYouTubeVideos() {
  const [videos, setVideos] = useState(() => {
    const cached = readCachedVideos();
    return cached ? cached.videos : SEED_VIDEOS;
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLiveSynced, setIsLiveSynced] = useState(false);

  const syncFeed = useCallback(async ({ force = false, signal } = {}) => {
    if (!force) {
      const cached = readCachedVideos();
      if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
        setVideos(cached.videos);
        setIsLiveSynced(true);
        return true;
      }
    }

    setIsRefreshing(true);
    try {
      const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(YOUTUBE_CHANNEL.rssUrl)}`;
      const response = await fetch(endpoint, { signal });
      if (!response.ok) throw new Error(`Feed returned ${response.status}`);
      const payload = await response.json();
      if (payload?.status !== 'ok' || !Array.isArray(payload.items)) {
        throw new Error('Invalid RSS payload');
      }

      const merged = mergeVideos(payload.items);
      if (merged.length > 0) {
        setVideos(merged);
        setIsLiveSynced(true);
        try {
          sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ fetchedAt: Date.now(), videos: merged })
          );
        } catch {
          // Ignore sessionStorage quota issues cleanly
        }
      }
      return true;
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setIsLiveSynced(false);
      }
      return false;
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    syncFeed({ signal: controller.signal });
    return () => controller.abort();
  }, [syncFeed]);

  return {
    videos,
    isRefreshing,
    isLiveSynced,
    refresh: () => syncFeed({ force: true }),
  };
}
