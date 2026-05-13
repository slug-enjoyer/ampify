import { useEffect, useCallback } from 'react';
import {
  loadTokens,
  clearTokens,
  startAuth,
  handleCallback,
  refreshAccessToken,
  isTokenExpired,
} from '../lib/spotify/auth';
import { spotifyAPI } from '../lib/spotify/api';
import { ampifyPlayer } from '../lib/spotify/player';
import { useSpotifyStore } from '../store/spotifyStore';
import { usePlayerStore } from '../store/playerStore';

export function useSpotify() {
  const {
    isAuthenticated,
    setAuthenticated,
    setProfile,
    setPlaylists,
    setIsPremium,
    setActivePlaylist,
    reset,
  } = useSpotifyStore();

  const { setTrack, setPlaying, setPosition, setDuration, setVolume } = usePlayerStore();

  // handle OAuth callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const error = params.get('error');

    if (error) {
      console.warn('Spotify auth error:', error);
      window.history.replaceState({}, '', '/');
      return;
    }

    if (code) {
      handleCallback(code)
        .then(() => {
          window.history.replaceState({}, '', '/');
          initSession();
        })
        .catch(console.error);
    }
  }, []);

  // restore session on mount
  useEffect(() => {
    const tokens = loadTokens();
    if (!tokens) return;

    if (isTokenExpired(tokens)) {
      refreshAccessToken(tokens.refreshToken)
        .then(() => initSession())
        .catch(() => reset());
    } else {
      initSession();
    }
  }, []);

  const initSession = useCallback(async () => {
    try {
      const me = await spotifyAPI.getMe();
      setProfile({
        id: me.id,
        displayName: me.display_name,
        email: me.email,
        imageUrl: me.images?.[0]?.url ?? '',
      });
      setAuthenticated(true);

      // load playlists
      const data = await spotifyAPI.getMyPlaylists(50);
      setPlaylists(data.items);

      // init Web Playback SDK
      const getToken = async () => {
        let tokens = loadTokens();
        if (!tokens) return '';
        if (isTokenExpired(tokens)) {
          tokens = await refreshAccessToken(tokens.refreshToken);
        }
        return tokens.accessToken;
      };

      await ampifyPlayer.init(getToken);

      const unsubscribe = ampifyPlayer.onStateChange((state) => {
        if (!state) return;
        setTrack(state.track);
        setPlaying(!state.paused);
        setPosition(state.position);
        setDuration(state.duration);
        setVolume(state.volume);
      });

      // mark premium — check if Web Playback SDK connected
      setTimeout(() => setIsPremium(ampifyPlayer.isReady()), 2000);

      return unsubscribe;
    } catch (err) {
      console.error('Spotify init error:', err);
    }
  }, []);

  const login = useCallback(() => startAuth(), []);

  const logout = useCallback(() => {
    clearTokens();
    ampifyPlayer.disconnect();
    reset();
  }, [reset]);

  const loadPlaylist = useCallback(
    async (playlistId: string) => {
      const data = await spotifyAPI.getPlaylistTracks(playlistId, 100);
      setActivePlaylist(playlistId, data.items);
    },
    [setActivePlaylist],
  );

  const playPlaylist = useCallback(async (playlistUri: string) => {
    await spotifyAPI.play({ context_uri: playlistUri });
  }, []);

  const playTrack = useCallback(async (trackUri: string, contextUri?: string) => {
    if (contextUri) {
      const tracks = await spotifyAPI.getPlaylistTracks(contextUri.split(':')[2], 100);
      const idx = tracks.items.findIndex((t) => t.track.uri === trackUri);
      await spotifyAPI.play({ context_uri: contextUri, offset: { position: idx } });
    } else {
      await spotifyAPI.play({ uris: [trackUri] });
    }
  }, []);

  return {
    isAuthenticated,
    login,
    logout,
    loadPlaylist,
    playPlaylist,
    playTrack,
  };
}
