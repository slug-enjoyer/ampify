import { useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Titlebar } from './Titlebar';
import { LCDDisplay, TimeDisplay } from '../ui/LCDDisplay';
import { SeekBar } from '../ui/SeekBar';
import { TransportButton } from '../ui/TransportButton';
import { usePlayerStore } from '../../store/playerStore';
import { useSpotifyStore } from '../../store/spotifyStore';
import { spotifyAPI } from '../../lib/spotify/api';
import { ampifyPlayer } from '../../lib/spotify/player';
import './MainWindow.css';

export function MainWindow() {
  const {
    windows,
    currentTrack,
    isPlaying,
    position,
    duration,
    volume,
    shuffle,
    repeat,
    artworkUrl,
    setVolume,
    setPosition,
    setShuffle,
    setRepeat,
    toggleWindow,
  } = usePlayerStore();
  const { isPremium } = useSpotifyStore();
  const win = windows.main;

  const trackTitle = currentTrack?.name ?? 'No Track';
  const artist = currentTrack?.artists?.map((a) => a.name).join(', ') ?? '';
  const album = currentTrack?.album?.name ?? '';

  const handleSeek = useCallback(
    (v: number) => {
      const ms = Math.round(v * duration);
      setPosition(ms);
      if (isPremium) {
        ampifyPlayer.seek(ms);
      } else {
        spotifyAPI.seek(ms);
      }
    },
    [duration, isPremium],
  );

  const handleVolume = useCallback(
    (v: number) => {
      setVolume(v);
      if (isPremium) {
        ampifyPlayer.setVolume(v);
      } else {
        spotifyAPI.setVolume(v * 100);
      }
    },
    [isPremium],
  );

  const handlePlay = useCallback(() => {
    if (isPremium) {
      ampifyPlayer.togglePlay();
    } else {
      isPlaying ? spotifyAPI.pause() : spotifyAPI.play();
    }
  }, [isPlaying, isPremium]);

  const handleNext = useCallback(() => {
    isPremium ? ampifyPlayer.next() : spotifyAPI.next();
  }, [isPremium]);

  const handlePrev = useCallback(() => {
    isPremium ? ampifyPlayer.previous() : spotifyAPI.previous();
  }, [isPremium]);

  const handleShuffle = useCallback(() => {
    const next = !shuffle;
    setShuffle(next);
    spotifyAPI.setShuffle(next);
  }, [shuffle]);

  const handleRepeat = useCallback(() => {
    const next = ((repeat + 1) % 3) as 0 | 1 | 2;
    setRepeat(next);
    const modes: ('off' | 'context' | 'track')[] = ['off', 'context', 'track'];
    spotifyAPI.setRepeat(modes[next]);
  }, [repeat]);

  if (!win.open) return null;

  return (
    <motion.div
      className="amp-window amp-main-window"
      style={{ left: win.x, top: win.y }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.15 }}
    >
      <Titlebar windowId="main" title="▐ AMPIFY">
        <button
          className="amp-titlebar__btn"
          onClick={() => toggleWindow('eq')}
          title="Toggle EQ"
        >
          EQ
        </button>
        <button
          className="amp-titlebar__btn"
          onClick={() => toggleWindow('playlist')}
          title="Toggle Playlist"
        >
          PL
        </button>
      </Titlebar>

      <AnimatePresence>
        {!win.folded && (
          <motion.div
            className="amp-main-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {/* Track display */}
            <div className="amp-track-display">
              <div
                className="amp-album-art"
                style={{ backgroundImage: artworkUrl ? `url(${artworkUrl})` : 'none' }}
              >
                {!artworkUrl && <span className="amp-album-art__placeholder">♫</span>}
              </div>

              <div className="amp-track-info">
                <LCDDisplay text={trackTitle} scroll className="amp-track-title" />
                <LCDDisplay text={artist} scroll className="amp-track-artist" />
                <LCDDisplay text={album} className="amp-track-album" />
                <div className="amp-time-row">
                  <TimeDisplay ms={position} />
                  <span className="amp-time-sep"> / </span>
                  <TimeDisplay ms={duration} />
                </div>
              </div>
            </div>

            {/* Seek bar */}
            <div className="amp-seek-row">
              <SeekBar
                value={duration > 0 ? position / duration : 0}
                onChange={handleSeek}
              />
            </div>

            {/* Transport + volume */}
            <div className="amp-controls-row">
              <div className="amp-transport">
                <TransportButton variant="prev" onClick={handlePrev} title="Previous" />
                <TransportButton
                  variant={isPlaying ? 'pause' : 'play'}
                  onClick={handlePlay}
                  size="lg"
                  title={isPlaying ? 'Pause' : 'Play'}
                />
                <TransportButton variant="stop" onClick={() => spotifyAPI.pause()} title="Stop" />
                <TransportButton variant="next" onClick={handleNext} title="Next" />
              </div>

              <div className="amp-extras">
                <TransportButton
                  variant="shuffle"
                  active={shuffle}
                  onClick={handleShuffle}
                  title="Shuffle"
                />
                <TransportButton
                  variant="repeat"
                  active={repeat > 0}
                  onClick={handleRepeat}
                  title={['Off', 'Repeat All', 'Repeat One'][repeat]}
                />
              </div>

              <div className="amp-volume-row">
                <span className="amp-vol-label">VOL</span>
                <SeekBar
                  value={volume}
                  onChange={handleVolume}
                  className="amp-volume-bar"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
