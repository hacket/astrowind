export type WallpaperId = 'gold-cosmos' | 'jade-aurora';
export type ColorTheme = 'dark' | 'light';

export interface WallpaperPreset {
  id: WallpaperId;
  name: string;
  desc: string;
}

export const WALLPAPER_STORAGE_KEY = 'aw-wallpaper';
export const DEFAULT_WALLPAPER: WallpaperId = 'gold-cosmos';

export const WALLPAPERS: readonly WallpaperPreset[] = [
  { id: 'gold-cosmos', name: '聚宝金蓝', desc: '深空流金与青绿光场' },
  { id: 'jade-aurora', name: '翡翠极光', desc: '墨青翡翠与鎏金波带' },
] as const;

export const VALID_WALLPAPER_IDS: readonly WallpaperId[] = WALLPAPERS.map((w) => w.id);

export function resolveWallpaperId(value: string | null | undefined): WallpaperId {
  return VALID_WALLPAPER_IDS.includes(value as WallpaperId) ? (value as WallpaperId) : DEFAULT_WALLPAPER;
}

export function getWallpaperUrl(id: WallpaperId, theme: ColorTheme): string {
  return `/wallpapers/${id}-${theme}.webp`;
}
