import type { RefObject, SubmitEvent } from 'react';
import { Glass, SearchField, SegmentedControl } from 'glisse';
import type { EngineId } from './types';

interface DashboardControlsProps {
  clock: { time: string; shichen: string; date: string };
  query: string;
  onQueryChange: (value: string) => void;
  engine: EngineId;
  onEngineChange: (engine: EngineId) => void;
  onSubmit: () => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
}

const ENGINE_ITEMS: { value: EngineId; label: string }[] = [
  { value: 'local', label: '站内' },
  { value: 'google', label: 'Google' },
  { value: 'github', label: 'GitHub' },
  { value: 'bilibili', label: 'B站' },
];

export function DashboardControls({
  clock,
  query,
  onQueryChange,
  engine,
  onEngineChange,
  onSubmit,
  searchInputRef,
}: DashboardControlsProps) {
  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <>
      <section aria-label="状态">
        <Glass variant="regular" className="hk-card hk-clock-card lg:w-5/12">
          <div className="hk-label">
            <span>STATUS · 本地时间</span>
            <span className="hk-live">
              <span className="hk-dot hk-dot--pulse" aria-hidden="true" />
              LIVE
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span id="hk-clock" className="hk-clock">
              {clock.time}
            </span>
            <span id="hk-shichen" className="hk-badge">
              {clock.shichen}
            </span>
          </div>
          <div id="hk-date" className="font-mono text-xs text-muted">
            {clock.date}
          </div>
        </Glass>
      </section>

      <section className="flex flex-col gap-3 sm:flex-row sm:items-center" aria-label="搜索">
        <form id="hk-search-form" className="hk-search-form flex-1" role="search" onSubmit={handleSubmit}>
          <SearchField
            ref={searchInputRef}
            id="hk-search-input"
            style={{ maxWidth: 'none' }}
            size="lg"
            value={query}
            onValueChange={onQueryChange}
            placeholder="筛选导航，回车直达"
            aria-label="筛选导航或搜索"
            autoComplete="off"
            enterKeyHint="go"
            trailing={
              <span className="hk-kbd hidden md:inline-flex" aria-hidden="true">
                Ctrl K
              </span>
            }
          />
        </form>

        <div id="hk-engine-bar" className="hk-engine-wrap">
          <SegmentedControl
            size="lg"
            aria-label="回车搜索用的引擎"
            items={ENGINE_ITEMS}
            value={engine}
            onValueChange={(value) => onEngineChange(value as EngineId)}
          />
        </div>
      </section>
    </>
  );
}
