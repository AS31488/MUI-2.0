import { NextResponse } from 'next/server';

const YT_BASE = 'https://www.googleapis.com/youtube/v3';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const playlistId = searchParams.get('playlistId');

  if (!playlistId) {
    return NextResponse.json({ tracks: [] });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;

  try {
    const params = new URLSearchParams({
      part: 'snippet',
      maxResults: '25',
      playlistId,
      key: apiKey,
    });

    const res = await fetch(`${YT_BASE}/playlistItems?${params.toString()}`);
    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { error: data.error?.message || 'Failed to load album tracks' },
        { status: res.status }
      );
    }

    const tracks = (data.items || [])
      .filter(
        (item) =>
          item.snippet?.title !== 'Private video' &&
          item.snippet?.title !== 'Deleted video' &&
          item.snippet?.resourceId?.videoId
      )
      .map((item) => ({
        id: item.snippet.resourceId.videoId,
        type: 'song',
        title: item.snippet.title,
        artist: (
          item.snippet.videoOwnerChannelTitle || item.snippet.channelTitle
        ).replace(/\s*-\s*Topic$/i, ''),
        thumbnail:
          item.snippet.thumbnails?.high?.url ||
          item.snippet.thumbnails?.medium?.url,
      }));

    return NextResponse.json({ tracks });
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to fetch album tracks.' },
      { status: 500 }
    );
  }
}