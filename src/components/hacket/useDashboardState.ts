import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_WALLPAPER,
  WALLPAPER_STORAGE_KEY,
  resolveWallpaperId,
  type ColorTheme,
  type WallpaperId,
} from '~/utils/wallpapers';
import type { EngineId, GroupTab, NavGroup, NavItem } from './types';

const SHICHEN_LIST = ['子时', '丑时', '寅时', '卯时', '辰时', '巳时', '午时', '未时', '申时', '酉时', '戌时', '亥时'];
const WEEK_LIST = ['日', '一', '二', '三', '四', '五', '六'];

function readClock() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
    shichen: SHICHEN_LIST[Math.floor(((now.getHours() + 1) % 24) / 2)],
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} · 周${WEEK_LIST[now.getDay()]}`,
  };
}

export function useDashboardState(groups: NavGroup[], items: NavItem[]) {
  const [theme, setTheme] = useState<ColorTheme>('dark');
  const [wallpaper, setWallpaper] = useState<WallpaperId>(DEFAULT_WALLPAPER);
  const [clock, setClock] = useState({ time: '--:--', shichen: '--', date: '----' });
  const [activeGroup, setActiveGroup] = useState('all');
  const [engine, setEngine] = useState<EngineId>('local');
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const syncFromDom = () => {
      const root = document.documentElement;
      const nextTheme: ColorTheme = root.classList.contains('dark') ? 'dark' : 'light';
      root.dataset.theme = nextTheme;
      setTheme(nextTheme);
      setWallpaper(resolveWallpaperId(root.dataset.wallpaper));
    };

    syncFromDom();
    setClock(readClock());
    const timer = window.setInterval(() => setClock(readClock()), 15000);

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('aw:theme-change', syncFromDom);
    document.addEventListener('aw:wallpaper-change', syncFromDom);
    document.addEventListener('astro:after-swap', syncFromDom);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('aw:theme-change', syncFromDom);
      document.removeEventListener('aw:wallpaper-change', syncFromDom);
      document.removeEventListener('astro:after-swap', syncFromDom);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const isDark = document.documentElement.classList.toggle('dark');
    const nextTheme: ColorTheme = isDark ? 'dark' : 'light';
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.theme = nextTheme;
    } catch {
      // Ignore storage errors in private mode.
    }
    setTheme(nextTheme);
    document.dispatchEvent(new CustomEvent('aw:theme-change'));
  }, []);

  const selectWallpaper = useCallback((id: WallpaperId) => {
    const resolved = resolveWallpaperId(id);
    document.documentElement.dataset.wallpaper = resolved;
    try {
      localStorage.setItem(WALLPAPER_STORAGE_KEY, resolved);
    } catch {
      // Ignore storage errors in private mode.
    }
    setWallpaper(resolved);
    document.dispatchEvent(new CustomEvent('aw:wallpaper-change'));
  }, []);

  const tabs = useMemo<GroupTab[]>(() => {
    return groups
      .map((group) => {
        const [element, name = ''] = group.label.split(' · ');
        const count = items.filter((item) => item.group === group.key).length;
        return { ...group, element, name, count };
      })
      .filter((tab) => tab.count > 0);
  }, [groups, items]);

  const pinnedCount = useMemo(() => items.filter((item) => item.pinned).length, [items]);

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchGroup =
        activeGroup === 'all' || (activeGroup === 'pinned' ? item.pinned : item.group === activeGroup);
      if (!matchGroup) return false;
      if (!q || engine !== 'local') return true;
      const haystack = `${item.name} ${item.desc} ${item.url} ${item.glyph}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [items, activeGroup, query, engine]);

  const submitSearch = useCallback(() => {
    const q = query.trim();
    if (!q) return;
    if (engine === 'local') {
      const first = visibleItems[0];
      if (first) window.open(first.url, '_blank', 'noopener,noreferrer');
    } else if (engine === 'google') {
      window.open(`https://www.google.com/search?q=${encodeURIComponent(q)}`, '_blank', 'noopener,noreferrer');
    } else if (engine === 'github') {
      window.open(`https://github.com/search?q=${encodeURIComponent(q)}`, '_blank', 'noopener,noreferrer');
    } else if (engine === 'bilibili') {
      window.open(`https://search.bilibili.com/all?keyword=${encodeURIComponent(q)}`, '_blank', 'noopener,noreferrer');
    }
  }, [query, engine, visibleItems]);

  return {
    theme,
    wallpaper,
    clock,
    activeGroup,
    setActiveGroup,
    engine,
    setEngine,
    query,
    setQuery,
    searchInputRef,
    tabs,
    pinnedCount,
    visibleItems,
    toggleTheme,
    selectWallpaper,
    submitSearch,
  };
}
