export type EngineId = 'local' | 'google' | 'github' | 'bilibili';

export interface NavGroup {
  key: string;
  label: string;
}

export interface NavItem {
  id: string;
  name: string;
  desc: string;
  url: string;
  group: string;
  glyph: string;
  pinned: boolean;
}

export interface GroupTab extends NavGroup {
  element: string;
  name: string;
  count: number;
}

export interface GlanceDashboardProps {
  siteName: string;
  brandIconSrc: string;
  blogHref: string;
  groups: NavGroup[];
  items: NavItem[];
}
