import { useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useSkin } from './hooks/useSkin';
import { useSpotify } from './hooks/useSpotify';
import { useArtwork } from './hooks/useArtwork';
import { usePlayerStore } from './store/playerStore';
import { useSpotifyStore } from './store/spotifyStore';
import { MainWindow } from './components/player/MainWindow';
import { EQWindow } from './components/player/EQWindow';
import { PlaylistWindow } from './components/player/PlaylistWindow';
import { SetupWizard } from './components/setup/SetupWizard';
import { loadSkinFromFile } from './lib/skin/loader';
import { getClientId, clearClientId, clearTokens } from './lib/spotify/auth';
import './components/player/AmpWindow.css';

export default function App() {
  const { activeSkin, setSkin, allSkins, addCustomSkin } = useSkin();
  const { isAuthenticated, login, logout } = useSpotify();
  useArtwork();

  const { windows } = usePlayerStore();
  const { isPremium } = useSpotifyStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasClientId = Boolean(getClientId());
  const needsSetup = !hasClientId || !isAuthenticated;

  const handleImportSkin = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const skin = await loadSkinFromFile(file);
      addCustomSkin(skin);
      setSkin(skin);
    } catch (err) {
      alert(`Failed to load skin: ${(err as Error).message}`);
    }
    e.target.value = '';
  };

  const handleReset = () => {
    if (!confirm('Disconnect Spotify and clear stored credentials?')) return;
    logout();
    clearTokens();
    clearClientId();
  };

  return (
    <>
      <div className="amp-app-bg" />

      {/* First-run + re-auth wizard */}
      {needsSetup && (
        <SetupWizard
          onComplete={login}
        />
      )}

      {/* Once authenticated, show the player */}
      {isAuthenticated && (
        <>
          {/* Skin switcher */}
          <div className="amp-skin-picker">
            <span className="amp-skin-picker__label">Skin</span>
            <div className="amp-skin-picker__grid">
              {allSkins.map((skin) => (
                <button
                  key={skin.id}
                  className={`amp-skin-chip ${activeSkin.id === skin.id ? 'amp-skin-chip--active' : ''}`}
                  onClick={() => setSkin(skin.id)}
                >
                  {skin.name}
                </button>
              ))}
            </div>
          </div>

          {/* Import custom .amp skin */}
          <div className="amp-import-skin">
            <input
              ref={fileInputRef}
              type="file"
              accept=".amp,.zip"
              style={{ display: 'none' }}
              onChange={handleImportSkin}
            />
            <button className="amp-import-btn" onClick={() => fileInputRef.current?.click()}>
              + Load Skin
            </button>
            <button className="amp-import-btn" onClick={handleReset} title="Disconnect Spotify">
              ⏏ Disconnect
            </button>
          </div>

          {/* Player windows */}
          <AnimatePresence>
            {windows.main.open && <MainWindow key="main" />}
            {windows.eq.open && <EQWindow key="eq" />}
            {windows.playlist.open && <PlaylistWindow key="playlist" />}
          </AnimatePresence>

          {/* Non-premium badge */}
          {!isPremium && (
            <div
              style={{
                position: 'fixed',
                bottom: 12,
                right: 12,
                fontFamily: 'var(--amp-font-ui)',
                fontSize: 9,
                color: 'var(--amp-fg2)',
                background: 'var(--amp-bg2)',
                border: '1px solid var(--amp-border)',
                padding: '3px 8px',
                borderRadius: 'var(--amp-radius)',
                opacity: 0.7,
                letterSpacing: '0.5px',
              }}
            >
              Non-Premium: Spotify Connect mode
            </div>
          )}
        </>
      )}
    </>
  );
}
