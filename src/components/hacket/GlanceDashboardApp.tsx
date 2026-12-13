import 'glisse/styles.css';
import { DashboardControls } from './DashboardControls';
import { DashboardHeader } from './DashboardHeader';
import { DashboardNav } from './DashboardNav';
import type { GlanceDashboardProps } from './types';
import { useDashboardState } from './useDashboardState';

export default function GlanceDashboardApp({
  siteName,
  brandIconSrc,
  blogHref,
  groups,
  items,
}: GlanceDashboardProps) {
  const {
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
  } = useDashboardState(groups, items);

  return (
    <div className="hk-page flex min-h-screen flex-col">
      <DashboardHeader
        siteName={siteName}
        brandIconSrc={brandIconSrc}
        blogHref={blogHref}
        theme={theme}
        wallpaper={wallpaper}
        onToggleTheme={toggleTheme}
        onSelectWallpaper={selectWallpaper}
      />

      <main className="hk-container flex-1 space-y-8 py-8 md:py-10">
        <section>
          <h1 className="hk-title">聚宝盆 · 极客导航</h1>
          <p className="hk-subtitle">常用站点。输入即筛选，回车直达第一个匹配。</p>
        </section>

        <DashboardControls
          clock={clock}
          query={query}
          onQueryChange={setQuery}
          engine={engine}
          onEngineChange={setEngine}
          onSubmit={submitSearch}
          searchInputRef={searchInputRef}
        />

        <DashboardNav
          groups={groups}
          tabs={tabs}
          totalCount={items.length}
          pinnedCount={pinnedCount}
          activeGroup={activeGroup}
          onSelectGroup={setActiveGroup}
          visibleItems={visibleItems}
        />
      </main>
    </div>
  );
}
