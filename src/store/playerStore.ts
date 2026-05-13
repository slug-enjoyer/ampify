import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SpotifyTrack } from '../lib/spotify/api';

export interface WindowState {
  open: boolean;
  x: number;
  y: number;
  folded: boolean;
}

interface PlayerStore {
  currentTrack: SpotifyTrack | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  volume: number;
  shuffle: boolean;
  repeat: 0 | 1 | 2;
  artworkUrl: string | null;

  windows: {
    main: WindowState;
    eq: WindowState;
    playlist: WindowState;
  };

  setTrack: (track: SpotifyTrack | null) => void;
  setPlaying: (val: boolean) => void;
  setPosition: (ms: number) => void;
  setDuration: (ms: number) => void;
  setVolume: (v: number) => void;
  setShuffle: (v: boolean) => void;
  setRepeat: (v: 0 | 1 | 2) => void;
  setArtwork: (url: string | null) => void;
  setWindow: (id: keyof PlayerStore['windows'], state: Partial<WindowState>) => void;
  toggleWindow: (id: keyof PlayerStore['windows']) => void;
  toggleFold: (id: keyof PlayerStore['windows']) => void;
}

const defaultWindow = (x: number, y: number): WindowState => ({
  open: true,
  x,
  y,
  folded: false,
});

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set) => ({
      currentTrack: null,
      isPlaying: false,
      position: 0,
      duration: 0,
      volume: 0.8,
      shuffle: false,
      repeat: 0,
      artworkUrl: null,

      windows: {
        main: defaultWindow(80, 80),
        eq: defaultWindow(80, 310),
        playlist: defaultWindow(355, 80),
      },

      setTrack: (track) => set({ currentTrack: track }),
      setPlaying: (val) => set({ isPlaying: val }),
      setPosition: (ms) => set({ position: ms }),
      setDuration: (ms) => set({ duration: ms }),
      setVolume: (v) => set({ volume: v }),
      setShuffle: (v) => set({ shuffle: v }),
      setRepeat: (v) => set({ repeat: v }),
      setArtwork: (url) => set({ artworkUrl: url }),

      setWindow: (id, state) =>
        set((s) => ({ windows: { ...s.windows, [id]: { ...s.windows[id], ...state } } })),

      toggleWindow: (id) =>
        set((s) => ({
          windows: {
            ...s.windows,
            [id]: { ...s.windows[id], open: !s.windows[id].open },
          },
        })),

      toggleFold: (id) =>
        set((s) => ({
          windows: {
            ...s.windows,
            [id]: { ...s.windows[id], folded: !s.windows[id].folded },
          },
        })),
    }),
    {
      name: 'ampify-player',
      partialize: (s) => ({
        volume: s.volume,
        shuffle: s.shuffle,
        repeat: s.repeat,
        windows: s.windows,
      }),
    },
  ),
);
