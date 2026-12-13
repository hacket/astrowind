import type { CSSProperties, KeyboardEvent } from 'react';
import { Glass } from 'glisse';
import type { GroupTab, NavGroup, NavItem } from './types';

interface DashboardNavProps {
  groups: NavGroup[];
  tabs: GroupTab[];
  totalCount: number;
  pinnedCount: number;
  activeGroup: string;
  onSelectGroup: (group: string) => void;
  visibleItems: NavItem[];
}

export function DashboardNav({
  groups,
  tabs,
  totalCount,
  pinnedCount,
  activeGroup,
  onSelectGroup,
  visibleItems,
}: DashboardNavProps) {
  const handleTabKeyDown = (group: string) => (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectGroup(group);
    }
  };

  return (
    <section className="flex flex-col gap-4 lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-8" aria-label="导航">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div
          id="hk-group-tabs"
          className="hk-tabs max-lg:-mx-4 max-lg:px-4 sm:max-lg:-mx-6 sm:max-lg:px-6"
          role="group"
          aria-label="按分组筛选"
        >
          <Glass
            interactive
            variant="regular"
            role="button"
            tabIndex={0}
            data-group="all"
            aria-pressed={activeGroup === 'all'}
            className="hk-tab"
            onClick={() => onSelectGroup('all')}
            onKeyDown={handleTabKeyDown('all')}
          >
            <span>全部</span>
            <span className="hk-tab-count">{totalCount}</span>
          </Glass>

          <Glass
            interactive
            variant="regular"
            role="button"
            tabIndex={0}
            data-group="pinned"
            aria-pressed={activeGroup === 'pinned'}
            className="hk-tab"
            onClick={() => onSelectGroup('pinned')}
            onKeyDown={handleTabKeyDown('pinned')}
          >
            <span aria-hidden="true">★</span>
            <span>常用</span>
            <span className="hk-tab-count">{pinnedCount}</span>
          </Glass>

          {tabs.map((tab) => (
            <Glass
              key={tab.key}
              interactive
              variant="regular"
              role="button"
              tabIndex={0}
              data-group={tab.key}
              aria-pressed={activeGroup === tab.key}
              className="hk-tab"
              style={{ '--t': `var(--group-${tab.key})` } as CSSProperties}
              onClick={() => onSelectGroup(tab.key)}
              onKeyDown={handleTabKeyDown(tab.key)}
            >
              <span className="hk-dot" aria-hidden="true" />
              <span>{tab.element}</span>
              <span className="hk-tab-name">{tab.name}</span>
              <span className="hk-tab-count">{tab.count}</span>
            </Glass>
          ))}
        </div>
      </div>

      <div className="min-w-0 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-heading">导航入口</h2>
          <span className="inline-flex items-center gap-1 font-mono text-xs text-muted">
            <span>显示</span>
            <strong id="hk-visible-count" className="font-semibold text-heading">
              {visibleItems.length}
            </strong>
            <span>项</span>
          </span>
        </div>

        {visibleItems.length > 0 ? (
          <nav id="hk-nav-grid" className="hk-grid" aria-label="导航入口">
            {visibleItems.map((item) => {
              const group = groups.find((g) => g.key === item.group) || groups[0];
              return (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-nav-item=""
                  data-group={item.group}
                  data-pinned={item.pinned ? '1' : '0'}
                  className="hk-tile-link"
                  style={{ '--g': `var(--group-${group.key})` } as CSSProperties}
                >
                  <Glass interactive variant="regular" className="hk-tile">
                    <span className="hk-tile-glyph" aria-hidden="true">
                      {item.glyph}
                    </span>
                    <span className="hk-tile-body">
                      <span className="hk-tile-name">
                        <span className="truncate">{item.name}</span>
                        {item.pinned && (
                          <span className="hk-pin" title="常用" aria-hidden="true">
                            ★
                          </span>
                        )}
                      </span>
                      <span className="hk-tile-desc">{item.desc}</span>
                    </span>
                    <span className="hk-tile-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </Glass>
                </a>
              );
            })}
          </nav>
        ) : (
          <Glass variant="regular" id="hk-empty" className="hk-card items-center py-10 text-center text-sm text-muted">
            未找到匹配的导航入口
          </Glass>
        )}
      </div>
    </section>
  );
}
