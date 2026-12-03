import { NextResponse } from 'next/server';

const YT_BASE = 'https://www.googleapis.com/youtube/v3';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q')?.trim();
  const category = searchParams.get('category') || 'song'; // 'song' | 'album' | 'artist'

  if (!query) {
    return NextResponse.json({ items: [] });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Missing YOUTUBE_API_KEY in environment variables.' },
      { status: 500 }
    );
  }

  try {
    const params = new URLSearchParams({
      part: 'snippet',
      maxResults: '12',
      key: apiKey,
    });

    if (category === 'album') {
      // Search music album playlists so clicking an album loads its songs
      params.set('type', 'playlist');
      params.set('q', `${query} full album`);
    } else if (category === 'artist') {
      // Target official artist audio & YouTube auto-generated "- Topic" tracks
      params.set('type', 'video');
      params.set('videoCategoryId', '10'); // 10 = Music
      params.set('videoEmbeddable', 'true');
      params.set('q', `${query} "Topic" OR "official audio"`);
    } else {
      // Default: 'song' — official audio tracks in the Music category
      params.set('type', 'video');
      params.set('videoCategoryId', '10');
      params.set('videoEmbeddable', 'true');
      params.set('q', `${query} official audio`);
    }

    const res = await fetch(`${YT_BASE}/search?${params.toString()}`);
    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { error: data.error?.message || 'YouTube API error' },
        { status: res.status }
      );
    }

    const items = (data.items || []).map((item) => {
      const isAlbum = category === 'album';
      return {
        id: isAlbum ? item.id.playlistId : item.id.videoId,
        type: isAlbum ? 'album' : 'song',
        title: decodeHtml(item.snippet.title),
        artist: decodeHtml(
          item.snippet.channelTitle.replace(/\s*-\s*Topic$/i, '')
        ),
        thumbnail:
          item.snippet.thumbnails?.high?.url ||
          item.snippet.thumbnails?.medium?.url,
      };
    });

    return NextResponse.json({ items });
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to fetch from YouTube API.' },
      { status: 500 }
    );
  }
}

function decodeHtml(str = '') {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}