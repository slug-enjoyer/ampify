import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SkinManifest } from '../lib/skin/types';
import { BUILTIN_SKINS, applySkin } from '../lib/skin/loader';

interface SkinStore {
  activeSkin: SkinManifest;
  customSkins: SkinManifest[];
  setSkin: (skinOrId: SkinManifest | string) => void;
  addCustomSkin: (skin: SkinManifest) => void;
  removeCustomSkin: (id: string) => void;
  allSkins: () => SkinManifest[];
}

export const useSkinStore = create<SkinStore>()(
  persist(
    (set, get) => ({
      activeSkin: BUILTIN_SKINS[1], // frutiger-aero default
      customSkins: [],

      setSkin: (skinOrId) => {
        const skin =
          typeof skinOrId === 'string'
            ? get().allSkins().find((s) => s.id === skinOrId) ?? get().activeSkin
            : skinOrId;
        applySkin(skin);
        set({ activeSkin: skin });
      },

      addCustomSkin: (skin) => {
        set((state) => ({
          customSkins: [...state.customSkins.filter((s) => s.id !== skin.id), skin],
        }));
      },

      removeCustomSkin: (id) => {
        set((state) => ({ customSkins: state.customSkins.filter((s) => s.id !== id) }));
      },

      allSkins: () => [...BUILTIN_SKINS, ...get().customSkins],
    }),
    {
      name: 'ampify-skin',
      partialize: (state) => ({
        activeSkin: state.activeSkin,
        customSkins: state.customSkins,
      }),
    },
  ),
);
