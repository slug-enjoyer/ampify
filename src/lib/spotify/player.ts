import type { SpotifyTrack } from './api';

export interface PlayerState {
  paused: boolean;
  position: number;
  duration: number;
  track: SpotifyTrack | null;
  volume: number;
  shuffle: boolean;
  repeatMode: 0 | 1 | 2;
}

type StateListener = (state: PlayerState | null) => void;

declare global {
  interface Window {
    Spotify: {
      Player: new (options: {
        name: string;
        getOAuthToken: (cb: (token: string) => void) => void;
        volume?: number;
      }) => SpotifyPlayerInstance;
    };
    onSpotifyWebPlaybackSDKReady: () => void;
  }
}

interface SpotifyPlayerInstance {
  connect(): Promise<boolean>;
  disconnect(): void;
  getCurrentState(): Promise<WebPlaybackState | null>;
  setVolume(volume: number): Promise<void>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  togglePlay(): Promise<void>;
  seek(positionMs: number): Promise<void>;
  previousTrack(): Promise<void>;
  nextTrack(): Promise<void>;
  addListener(event: string, cb: (data: unknown) => void): void;
  removeListener(event: string, cb?: (data: unknown) => void): void;
}

interface WebPlaybackState {
  paused: boolean;
  position: number;
  duration: number;
  repeat_mode: 0 | 1 | 2;
  shuffle: boolean;
  track_window: {
    current_track: {
      id: string;
      name: string;
      duration_ms: number;
      uri: string;
      artists: { name: string; uri: string }[];
      album: {
        name: string;
        images: { url: string; width: number; height: number }[];
        uri: string;
      };
    };
  };
}

function webPlaybackStateToPlayerState(state: WebPlaybackState): PlayerState {
  const t = state.track_window.current_track;
  return {
    paused: state.paused,
    position: state.position,
    duration: state.duration,
    shuffle: state.shuffle,
    repeatMode: state.repeat_mode,
    volume: 1,
    track: {
      id: t.id,
      name: t.name,
      duration_ms: t.duration_ms,
      uri: t.uri,
      artists: t.artists.map((a) => ({ id: '', name: a.name })),
      album: {
        id: '',
        name: t.album.name,
        images: t.album.images,
      },
    },
  };
}

class AmpifyPlayer {
  private player: SpotifyPlayerInstance | null = null;
  private deviceId = '';
  private listeners: StateListener[] = [];
  private ready = false;
  private getToken: (() => Promise<string>) | null = null;

  init(getToken: () => Promise<string>): Promise<string> {
    this.getToken = getToken;

    return new Promise((resolve, reject) => {
      if (window.Spotify) {
        resolve(this.createPlayer());
        return;
      }

      window.onSpotifyWebPlaybackSDKReady = () => resolve(this.createPlayer());

      const script = document.createElement('script');
      script.src = 'https://sdk.scdn.co/spotify-player.js';
      script.onerror = () => reject(new Error('Failed to load Spotify SDK'));
      document.head.appendChild(script);
    });
  }

  private createPlayer(): string {
    this.player = new window.Spotify.Player({
      name: 'Ampify',
      getOAuthToken: (cb) => {
        this.getToken!().then(cb).catch(() => cb(''));
      },
      volume: 0.8,
    });

    this.player.addListener('ready', (data: unknown) => {
      this.deviceId = (data as { device_id: string }).device_id;
      this.ready = true;
    });

    this.player.addListener('not_ready', () => {
      this.ready = false;
    });

    this.player.addListener('player_state_changed', (state: unknown) => {
      const s = state as WebPlaybackState | null;
      const mapped = s ? webPlaybackStateToPlayerState(s) : null;
      this.listeners.forEach((l) => l(mapped));
    });

    this.player.connect();
    return this.deviceId;
  }

  onStateChange(listener: StateListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  getDeviceId() { return this.deviceId; }
  isReady() { return this.ready; }

  async getCurrentState(): Promise<PlayerState | null> {
    if (!this.player) return null;
    const state = await this.player.getCurrentState();
    return state ? webPlaybackStateToPlayerState(state) : null;
  }

  async play() { await this.player?.resume(); }
  async pause() { await this.player?.pause(); }
  async togglePlay() { await this.player?.togglePlay(); }
  async next() { await this.player?.nextTrack(); }
  async previous() { await this.player?.previousTrack(); }
  async seek(ms: number) { await this.player?.seek(ms); }
  async setVolume(v: number) { await this.player?.setVolume(v); }

  disconnect() {
    this.player?.disconnect();
    this.player = null;
    this.ready = false;
  }
}

export const ampifyPlayer = new AmpifyPlayer();
