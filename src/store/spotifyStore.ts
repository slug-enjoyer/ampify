import { create } from 'zustand';
import type { SpotifyPlaylist, SpotifyPlaylistTrack } from '../lib/spotify/api';

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  imageUrl: string;
}

interface SpotifyStore {
  isAuthenticated: boolean;
  isPremium: boolean;
  profile: UserProfile | null;
  playlists: SpotifyPlaylist[];
  playlistsLoaded: boolean;
  activePlaylistId: string | null;
  activePlaylistTracks: SpotifyPlaylistTrack[];

  setAuthenticated: (val: boolean) => void;
  setProfile: (profile: UserProfile) => void;
  setPlaylists: (lists: SpotifyPlaylist[]) => void;
  setIsPremium: (val: boolean) => void;
  setActivePlaylist: (id: string, tracks: SpotifyPlaylistTrack[]) => void;
  reset: () => void;
}

export const useSpotifyStore = create<SpotifyStore>((set) => ({
  isAuthenticated: false,
  isPremium: false,
  profile: null,
  playlists: [],
  playlistsLoaded: false,
  activePlaylistId: null,
  activePlaylistTracks: [],

  setAuthenticated: (val) => set({ isAuthenticated: val }),
  setProfile: (profile) => set({ profile }),
  setPlaylists: (lists) => set({ playlists: lists, playlistsLoaded: true }),
  setIsPremium: (val) => set({ isPremium: val }),
  setActivePlaylist: (id, tracks) => set({ activePlaylistId: id, activePlaylistTracks: tracks }),
  reset: () =>
    set({
      isAuthenticated: false,
      isPremium: false,
      profile: null,
      playlists: [],
      playlistsLoaded: false,
      activePlaylistId: null,
      activePlaylistTracks: [],
    }),
}));
