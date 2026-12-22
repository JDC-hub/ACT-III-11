import { useCallback, useEffect, useState } from 'react';

export type DeviceTier = 'compact-mobile' | 'mobile' | 'tablet' | 'desktop';
export type UiDensityMode = 'auto' | 'compact' | 'standard';

export interface DeviceProfile {
  tier: DeviceTier;
  width: number;
  height: number;
  isTouch: boolean;
  isPortrait: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isCompactHeight: boolean;
  isCompactUi: boolean;
  densityMode: UiDensityMode;
  setDensityMode: (mode: UiDensityMode) => void;
  tierLabel: string;
}

const UI_DENSITY_KEY = 'sxs_ui_density';
const UI_DENSITY_EVENT = 'sxs-ui-density-change';

export function readStoredUiDensity(): UiDensityMode {
  if (typeof window === 'undefined') return 'auto';
  try {
    const raw = window.localStorage.getItem(UI_DENSITY_KEY);
    if (raw === 'compact' || raw === 'standard' || raw === 'auto') {
      return raw;
    }
  } catch {
    // ignore storage failures
  }
  return 'auto';
}

export function writeStoredUiDensity(mode: UiDensityMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(UI_DENSITY_KEY, mode);
  } catch {
    // ignore storage failures
  }
  window.dispatchEvent(new CustomEvent<UiDensityMode>(UI_DENSITY_EVENT, { detail: mode }));
}

function detectTouchCapable(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    'ontouchstart' in window ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
    window.matchMedia?.('(pointer: coarse)').matches === true
  );
}

export function classifyDeviceTier(
  width: number,
  height: number,
  isTouch: boolean
): DeviceTier {
  if (width < 430 || (isTouch && width < 640 && height < 680)) {
    return 'compact-mobile';
  }
  if (width < 768) {
    return 'mobile';
  }
  if (width < 1024) {
    return 'tablet';
  }
  return 'desktop';
}

export function getDeviceTierLabel(tier: DeviceTier): string {
  switch (tier) {
    case 'compact-mobile':
      return 'Compact Phone';
    case 'mobile':
      return 'Phone';
    case 'tablet':
      return 'Tablet';
    case 'desktop':
      return 'Desktop';
  }
}

export function syncDocumentDeviceAttributes(
  tier: DeviceTier,
  densityMode: UiDensityMode,
  isCompactUi: boolean,
  isCompactHeight: boolean
): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-device', tier);
  root.setAttribute('data-ui-density-mode', densityMode);
  root.setAttribute('data-ui-density', isCompactUi ? 'compact' : 'standard');
  root.setAttribute('data-compact-height', isCompactHeight ? 'true' : 'false');
}

export function useDeviceProfile(): DeviceProfile {
  const [viewport, setViewport] = useState<{
    width: number;
    height: number;
    isTouch: boolean;
  }>(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
    isTouch: detectTouchCapable(),
  }));

  const [densityMode, setDensityModeState] = useState<UiDensityMode>(() =>
    readStoredUiDensity()
  );

  useEffect(() => {
    const handleResize = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
        isTouch: detectTouchCapable(),
      });
    };

    const handleDensitySync = (evt: Event) => {
      const custom = evt as CustomEvent<UiDensityMode>;
      if (custom.detail === 'auto' || custom.detail === 'compact' || custom.detail === 'standard') {
        setDensityModeState(custom.detail);
      } else {
        setDensityModeState(readStoredUiDensity());
      }
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });
    window.addEventListener(UI_DENSITY_EVENT, handleDensitySync);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      window.removeEventListener(UI_DENSITY_EVENT, handleDensitySync);
    };
  }, []);

  const setDensityMode = useCallback((mode: UiDensityMode) => {
    setDensityModeState(mode);
    writeStoredUiDensity(mode);
  }, []);

  const tier = classifyDeviceTier(viewport.width, viewport.height, viewport.isTouch);
  const isPortrait = viewport.height >= viewport.width;
  const isMobile = tier === 'compact-mobile' || tier === 'mobile';
  const isTablet = tier === 'tablet';
  const isDesktop = tier === 'desktop';
  const isCompactHeight = viewport.height < 680;
  const isCompactUi =
    densityMode === 'compact' ||
    (densityMode === 'auto' && (tier === 'compact-mobile' || (isMobile && isCompactHeight)));

  useEffect(() => {
    syncDocumentDeviceAttributes(tier, densityMode, isCompactUi, isCompactHeight);
  }, [tier, densityMode, isCompactUi, isCompactHeight]);

  return {
    tier,
    width: viewport.width,
    height: viewport.height,
    isTouch: viewport.isTouch,
    isPortrait,
    isMobile,
    isTablet,
    isDesktop,
    isCompactHeight,
    isCompactUi,
    densityMode,
    setDensityMode,
    tierLabel: getDeviceTierLabel(tier),
  };
}
