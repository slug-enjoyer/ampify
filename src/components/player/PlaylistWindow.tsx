import { useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Titlebar } from './Titlebar';
import { usePlayerStore } from '../../store/playerStore';
import { useSpotifyStore } from '../../store/spotifyStore';
import { useSpotify } from '../../hooks/useSpotify';
import './PlaylistWindow.css';

function msToTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export function PlaylistWindow() {
  const { windows, currentTrack } = usePlayerStore();
  const { playlists, activePlaylistId, activePlaylistTracks } = useSpotifyStore();
  const { loadPlaylist, playTrack, playPlaylist } = useSpotify();
  const win = windows.playlist;

  const handleSelectPlaylist = useCallback(
    (id: string) => {
      loadPlaylist(id);
    },
    [loadPlaylist],
  );

  const handlePlayTrack = useCallback(
    (uri: string) => {
      const activeList = playlists.find((p) => p.id === activePlaylistId);
      playTrack(uri, activeList?.uri);
    },
    [activePlaylistId, playlists, playTrack],
  );

  if (!win.open) return null;

  return (
    <motion.div
      className="amp-window amp-playlist-window"
      style={{ left: win.x, top: win.y }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.15 }}
    >
      <Titlebar windowId="playlist" title="▐ PLAYLIST" />

      <AnimatePresence>
        {!win.folded && (
          <motion.div
            className="amp-playlist-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {/* Playlist selector */}
            <div className="amp-playlist-selector">
              <select
                className="amp-select"
                value={activePlaylistId ?? ''}
                onChange={(e) => handleSelectPlaylist(e.target.value)}
              >
                <option value="" disabled>
                  — Select Playlist —
                </option>
                {playlists.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.tracks.total})
                  </option>
                ))}
              </select>
              {activePlaylistId && (
                <button
                  className="amp-btn amp-btn--sm"
                  onClick={() => {
                    const p = playlists.find((p) => p.id === activePlaylistId);
                    if (p) playPlaylist(p.uri);
                  }}
                  title="Play playlist from start"
                >
                  ▶
                </button>
              )}
            </div>

            {/* Track list */}
            <div className="amp-tracklist">
              {activePlaylistTracks.length === 0 && (
                <div className="amp-tracklist__empty">Select a playlist to view tracks</div>
              )}
              {activePlaylistTracks.map(({ track }, i) => {
                if (!track) return null;
                const isCurrent = currentTrack?.id === track.id;
                return (
                  <div
                    key={`${track.id}-${i}`}
                    className={`amp-track-row ${isCurrent ? 'amp-track-row--active' : ''}`}
                    onDoubleClick={() => handlePlayTrack(track.uri)}
                  >
                    <span className="amp-track-num">{isCurrent ? '▶' : i + 1}</span>
                    <span className="amp-track-name">
                      {track.artists?.[0]?.name} — {track.name}
                    </span>
                    <span className="amp-track-dur">{msToTime(track.duration_ms)}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
