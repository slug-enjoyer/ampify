import { useEffect, useState } from 'react';
import { fetchArtwork } from '../lib/artwork/fetcher';
import { usePlayerStore } from '../store/playerStore';

export function useArtwork() {
  const { currentTrack, setArtwork } = usePlayerStore();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentTrack) {
      setArtwork(null);
      return;
    }

    const spotifyArt = currentTrack.album.images?.[0]?.url;
    const artist = currentTrack.artists?.[0]?.name ?? '';
    const track = currentTrack.name;
    const album = currentTrack.album.name;

    setLoading(true);
    fetchArtwork(currentTrack.id, spotifyArt, artist, track, album)
      .then((url) => setArtwork(url))
      .finally(() => setLoading(false));
  }, [currentTrack?.id]);

  return { loading };
}
