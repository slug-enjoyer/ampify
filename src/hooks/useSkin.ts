import { useEffect } from 'react';
import { useSkinStore } from '../store/skinStore';
import { applySkin } from '../lib/skin/loader';

export function useSkin() {
  const { activeSkin, setSkin, allSkins, addCustomSkin } = useSkinStore();

  useEffect(() => {
    applySkin(activeSkin);
  }, [activeSkin]);

  return { activeSkin, setSkin, allSkins: allSkins(), addCustomSkin };
}
