import { Button, Glass, Menu } from 'glisse';
import { WALLPAPERS, type ColorTheme, type WallpaperId } from '~/utils/wallpapers';

interface DashboardHeaderProps {
  siteName: string;
  brandIconSrc: string;
  blogHref: string;
  theme: ColorTheme;
  wallpaper: WallpaperId;
  onToggleTheme: () => void;
  onSelectWallpaper: (id: WallpaperId) => void;
}

function WallpaperIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m21 16-4.5-4.5a2 2 0 0 0-2.8 0L7 18" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </svg>
  );
}

export function DashboardHeader({
  siteName,
  brandIconSrc,
  blogHref,
  theme,
  wallpaper,
  onToggleTheme,
  onSelectWallpaper,
}: DashboardHeaderProps) {
  const themeLabel = theme === 'dark' ? '深色' : '浅色';

  const wallpaperMenuItems = WALLPAPERS.map((preset) => ({
    label: preset.name,
    icon: preset.id === wallpaper ? <CheckIcon /> : undefined,
    onSelect: () => onSelectWallpaper(preset.id),
  }));

  return (
    <header className="hk-header">
      <div className="hk-container flex h-16 items-center justify-between gap-3">
        <Glass variant="regular" className="hk-brand-pill">
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <img src={brandIconSrc} width={32} height={32} alt="" className="hacket-seal" loading="eager" />
            <span className="font-mono text-lg font-bold tracking-tight text-heading">{siteName}</span>
          </span>
        </Glass>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <a href={blogHref} className="hk-blog-link" aria-label="进入博客">
            <Glass interactive variant="regular" className="hk-blog-pill">
              <BookIcon />
              <span>博客</span>
            </Glass>
          </a>

          <Menu aria-label="切换壁纸" icon={<WallpaperIcon />} align="end" items={wallpaperMenuItems} />

          <Button
            id="hk-theme-toggle"
            className="whitespace-nowrap shrink-0"
            size="md"
            icon={theme === 'dark' ? <MoonIcon /> : <SunIcon />}
            onClick={onToggleTheme}
            title="切换主题"
            aria-label={`切换主题，当前是${themeLabel}`}
          >
            {themeLabel}
          </Button>
        </div>
      </div>
    </header>
  );
}
