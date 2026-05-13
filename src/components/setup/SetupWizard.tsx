import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { saveClientId } from '../../lib/spotify/auth';
import './SetupWizard.css';

interface SetupWizardProps {
  onComplete: () => void;
}

const REDIRECT_URI = `${window.location.origin}/callback`;

export function SetupWizard({ onComplete }: SetupWizardProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [clientId, setClientId] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleCopyUri = () => {
    navigator.clipboard.writeText(REDIRECT_URI).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleContinue = () => {
    const trimmed = clientId.trim();
    if (!trimmed) {
      setError('Client ID cannot be empty.');
      inputRef.current?.focus();
      return;
    }
    if (!/^[a-f0-9]{32}$/i.test(trimmed)) {
      setError('That doesn\'t look like a valid Client ID (32 hex chars).');
      inputRef.current?.focus();
      return;
    }
    setError('');
    saveClientId(trimmed);
    setStep(2);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleContinue();
  };

  const stepVariants = {
    initial: { opacity: 0, x: 40 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -40 },
  };

  return (
    <div className="setup-overlay">
      <motion.div
        className="setup-card"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
      >
        {/* Header */}
        <div className="setup-header">
          <span className="setup-logo">AMPIFY</span>
          <span className="setup-step-badge">SETUP {step} / 2</span>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              className="setup-body"
              variants={stepVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.18 }}
            >
              <p className="setup-intro">
                Ampify needs a <strong>Spotify Developer App</strong> to control playback.
                It takes about 2 minutes to set up.
              </p>

              <ol className="setup-steps">
                <li>
                  Go to{' '}
                  <a
                    href="https://developer.spotify.com/dashboard"
                    target="_blank"
                    rel="noreferrer"
                    className="setup-link"
                  >
                    developer.spotify.com/dashboard
                  </a>
                </li>
                <li>Click <strong>Create App</strong></li>
                <li>
                  Under <strong>Redirect URIs</strong>, add:
                  <div className="setup-uri-row">
                    <code className="setup-uri">{REDIRECT_URI}</code>
                    <button
                      className="setup-copy-btn"
                      onClick={handleCopyUri}
                      title="Copy to clipboard"
                    >
                      {copied ? '✓ Copied' : '⎘ Copy'}
                    </button>
                  </div>
                </li>
                <li>
                  Paste your <strong>Client ID</strong> here:
                  <input
                    ref={inputRef}
                    className={`setup-input ${error ? 'setup-input--error' : ''}`}
                    type="text"
                    placeholder="e.g. 4b3c1d2e5f6a7b8c9d0e1f2a3b4c5d6e"
                    value={clientId}
                    onChange={(e) => {
                      setClientId(e.target.value);
                      setError('');
                    }}
                    onKeyDown={handleKeyDown}
                    autoFocus
                    spellCheck={false}
                  />
                  {error && <span className="setup-error">{error}</span>}
                </li>
              </ol>

              <div className="setup-footer">
                <button
                  className="setup-btn setup-btn--primary"
                  onClick={handleContinue}
                  disabled={!clientId.trim()}
                >
                  Continue →
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              className="setup-body"
              variants={stepVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.18 }}
            >
              <p className="setup-intro">
                Almost there. Connect your Spotify account to start listening.
              </p>

              <div className="setup-connect-area">
                <div className="setup-check">
                  <span className="setup-check__icon">✓</span>
                  <span>Client ID saved</span>
                </div>

                <button className="setup-spotify-btn" onClick={onComplete}>
                  <span className="setup-spotify-btn__icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424a.622.622 0 0 1-.857.207c-2.348-1.435-5.304-1.76-8.785-.964a.622.622 0 0 1-.277-1.215c3.809-.87 7.077-.496 9.712 1.115a.623.623 0 0 1 .207.857zm1.223-2.722a.78.78 0 0 1-1.072.257c-2.687-1.652-6.785-2.131-9.965-1.166a.78.78 0 0 1-.973-.519.781.781 0 0 1 .519-.972c3.632-1.102 8.147-.568 11.234 1.328a.78.78 0 0 1 .257 1.072zm.105-2.835C14.692 8.95 9.375 8.775 6.297 9.71a.937.937 0 1 1-.543-1.794c3.532-1.072 9.404-.865 13.115 1.338a.937.937 0 0 1-.955 1.613z" />
                    </svg>
                  </span>
                  Connect with Spotify
                </button>

                <p className="setup-note">
                  You'll be redirected to Spotify to authorize Ampify.
                  <br />
                  Spotify Premium is required for in-app playback.
                </p>
              </div>

              <div className="setup-footer">
                <button
                  className="setup-btn setup-btn--ghost"
                  onClick={() => setStep(1)}
                >
                  ← Change Client ID
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
