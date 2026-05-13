import { refreshAccessToken, loadTokens, saveTokens, isTokenExpired, type TokenSet } from './auth';

export interface SpotifyTrack {
  id: string;
  name: string;
  duration_ms: number;
  artists: { id: string; name: string }[];
  album: {
    id: string;
    name: string;
    images: { url: string; width: number; height: number }[];
  };
  uri: string;
  isrc?: string;
}

export interface SpotifyPlaylist {
  id: string;
  name: string;
  description: string;
  images: { url: string }[];
  tracks: { total: number };
  uri: string;
}

export interface SpotifyPlaylistTrack {
  track: SpotifyTrack;
  added_at: string;
}

export interface SpotifyPlayerState {
  is_playing: boolean;
  progress_ms: number;
  item: SpotifyTrack | null;
  device: { id: string; name: string; volume_percent: number } | null;
}

class SpotifyAPI {
  private tokens: TokenSet | null = null;

  private async getToken(): Promise<string> {
    this.tokens = loadTokens();
    if (!this.tokens) throw new Error('Not authenticated');

    if (isTokenExpired(this.tokens)) {
      this.tokens = await refreshAccessToken(this.tokens.refreshToken);
      saveTokens(this.tokens);
    }

    return this.tokens.accessToken;
  }

  private async fetch<T>(path: string, options?: RequestInit): Promise<T> {
    const token = await this.getToken();
    const res = await fetch(`https://api.spotify.com/v1${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (res.status === 204) return undefined as T;
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message ?? `Spotify API ${res.status}`);
    }

    return res.json() as Promise<T>;
  }

  async getMe() {
    return this.fetch<{ id: string; display_name: string; email: string; images: { url: string }[] }>('/me');
  }

  async getMyPlaylists(limit = 50, offset = 0): Promise<{ items: SpotifyPlaylist[]; total: number }> {
    return this.fetch(`/me/playlists?limit=${limit}&offset=${offset}`);
  }

  async getPlaylistTracks(playlistId: string, limit = 50, offset = 0): Promise<{ items: SpotifyPlaylistTrack[]; total: number }> {
    return this.fetch(`/playlists/${playlistId}/tracks?limit=${limit}&offset=${offset}`);
  }

  async getTrack(trackId: string): Promise<SpotifyTrack> {
    return this.fetch(`/tracks/${trackId}`);
  }

  async getPlayerState(): Promise<SpotifyPlayerState | null> {
    return this.fetch<SpotifyPlayerState | null>('/me/player');
  }

  async play(options: { context_uri?: string; uris?: string[]; offset?: { position: number } } = {}): Promise<void> {
    const devices = await this.getDevices();
    const activeDevice = devices.find((d) => d.is_active) ?? devices[0];
    const deviceId = activeDevice?.id ?? '';

    await this.fetch(`/me/player/play${deviceId ? `?device_id=${deviceId}` : ''}`, {
      method: 'PUT',
      body: JSON.stringify(options),
    });
  }

  async pause(): Promise<void> {
    await this.fetch('/me/player/pause', { method: 'PUT' });
  }

  async next(): Promise<void> {
    await this.fetch('/me/player/next', { method: 'POST' });
  }

  async previous(): Promise<void> {
    await this.fetch('/me/player/previous', { method: 'POST' });
  }

  async seek(positionMs: number): Promise<void> {
    await this.fetch(`/me/player/seek?position_ms=${positionMs}`, { method: 'PUT' });
  }

  async setVolume(volumePercent: number): Promise<void> {
    await this.fetch(`/me/player/volume?volume_percent=${Math.round(volumePercent)}`, { method: 'PUT' });
  }

  async setShuffle(state: boolean): Promise<void> {
    await this.fetch(`/me/player/shuffle?state=${state}`, { method: 'PUT' });
  }

  async setRepeat(state: 'track' | 'context' | 'off'): Promise<void> {
    await this.fetch(`/me/player/repeat?state=${state}`, { method: 'PUT' });
  }

  async getDevices(): Promise<{ id: string; name: string; type: string; is_active: boolean }[]> {
    const data = await this.fetch<{ devices: { id: string; name: string; type: string; is_active: boolean }[] }>('/me/player/devices');
    return data?.devices ?? [];
  }

  async transferPlayback(deviceId: string, play = true): Promise<void> {
    await this.fetch('/me/player', {
      method: 'PUT',
      body: JSON.stringify({ device_ids: [deviceId], play }),
    });
  }
}

export const spotifyAPI = new SpotifyAPI();
