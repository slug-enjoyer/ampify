const artworkCache = new Map<string, string>();

async function fetchItunesArt(artist: string, track: string): Promise<string | null> {
  try {
    const query = encodeURIComponent(`${artist} ${track}`);
    const res = await fetch(
      `https://itunes.apple.com/search?term=${query}&media=music&limit=5&entity=song`,
    );
    if (!res.ok) return null;
    const data = await res.json();
    const match = data.results?.find(
      (r: { trackName: string; artworkUrl100: string }) =>
        r.trackName?.toLowerCase().includes(track.toLowerCase()),
    );
    if (match?.artworkUrl100) {
      return match.artworkUrl100.replace('100x100bb', '600x600bb');
    }
    if (data.results?.[0]?.artworkUrl100) {
      return data.results[0].artworkUrl100.replace('100x100bb', '600x600bb');
    }
  } catch {
    // fall through
  }
  return null;
}

async function fetchMusicBrainzArt(artist: string, album: string): Promise<string | null> {
  try {
    const query = encodeURIComponent(`release:"${album}" AND artist:"${artist}"`);
    const searchRes = await fetch(
      `https://musicbrainz.org/ws/2/release/?query=${query}&fmt=json&limit=5`,
      { headers: { 'User-Agent': 'Ampify/1.0 (https://github.com/ampify)' } },
    );
    if (!searchRes.ok) return null;
    const searchData = await searchRes.json();
    const release = searchData.releases?.[0];
    if (!release?.id) return null;

    const artRes = await fetch(`https://coverartarchive.org/release/${release.id}/front`);
    if (artRes.ok) return artRes.url;
  } catch {
    // fall through
  }
  return null;
}

export async function fetchArtwork(
  trackId: string,
  spotifyArtUrl: string | undefined,
  artist: string,
  track: string,
  album: string,
): Promise<string | null> {
  if (artworkCache.has(trackId)) return artworkCache.get(trackId)!;

  // 1. Spotify's own art (still available for now)
  if (spotifyArtUrl) {
    artworkCache.set(trackId, spotifyArtUrl);
    return spotifyArtUrl;
  }

  // 2. iTunes Search API
  const itunesArt = await fetchItunesArt(artist, track);
  if (itunesArt) {
    artworkCache.set(trackId, itunesArt);
    return itunesArt;
  }

  // 3. MusicBrainz + Cover Art Archive
  const mbArt = await fetchMusicBrainzArt(artist, album);
  if (mbArt) {
    artworkCache.set(trackId, mbArt);
    return mbArt;
  }

  return null;
}
