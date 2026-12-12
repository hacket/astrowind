import { initGlanceWidgets } from './glanceWidgets';

let activeCleanup: (() => void) | null = null;

function initHacketDashboard(): void {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  if (!document.getElementById('hk-clock')) return;

  const cleanupWidgets = initGlanceWidgets();

  // 搜索 + 分组过滤
  let activeGroup = 'all';
  let engine = 'local';
  const searchInput = document.getElementById('hk-search-input') as HTMLInputElement | null;
  const clearBtn = document.getElementById('hk-search-clear');
  const cards = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-item]'));
  const countEl = document.getElementById('hk-visible-count');
  const emptyEl = document.getElementById('hk-empty');

  const syncPills = () => {
    document.querySelectorAll<HTMLButtonElement>('#hk-group-tabs [data-group]').forEach((b) => {
      const act = b.dataset.group === activeGroup;
      b.style.background = act ? 'color-mix(in srgb, var(--aw-color-primary) 15%, transparent)' : 'transparent';
      b.style.color = act ? 'var(--aw-color-primary)' : 'var(--aw-color-text-muted)';
      b.style.border = act
        ? '1px solid color-mix(in srgb, var(--aw-color-primary) 42%, transparent)'
        : '1px solid transparent';
    });
    document.querySelectorAll<HTMLButtonElement>('#hk-engine-bar [data-eng]').forEach((b) => {
      const act = b.dataset.eng === engine;
      b.style.background = act ? 'var(--aw-color-primary)' : 'transparent';
      b.style.color = act ? 'var(--primary-foreground)' : 'var(--aw-color-text-muted)';
    });
  };

  const filterCards = () => {
    const q = (searchInput?.value || '').trim().toLowerCase();
    clearBtn?.classList.toggle('hidden', !q);
    let visible = 0;
    cards.forEach((c) => {
      const matchGroup =
        activeGroup === 'all' ||
        (activeGroup === 'pinned' ? c.dataset.pinned === '1' : c.dataset.group === activeGroup);
      const matchQuery = !q || engine !== 'local' || (c.dataset.search || '').includes(q);
      const show = matchGroup && matchQuery;
      c.classList.toggle('hidden', !show);
      if (show) visible += 1;
    });
    if (countEl) countEl.textContent = String(visible);
    emptyEl?.classList.toggle('hidden', visible > 0);
  };

  syncPills();
  filterCards();

  document.getElementById('hk-group-tabs')?.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-group]');
    if (!b) return;
    activeGroup = b.dataset.group || 'all';
    syncPills();
    filterCards();
  });

  document.getElementById('hk-engine-bar')?.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-eng]');
    if (!b) return;
    engine = b.dataset.eng || 'local';
    syncPills();
    filterCards();
  });

  searchInput?.addEventListener('input', filterCards);
  clearBtn?.addEventListener('click', () => {
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    filterCards();
  });

  document.getElementById('hk-search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = (searchInput?.value || '').trim();
    if (!q) return;
    if (engine === 'local') {
      const first = cards.find((c) => !c.classList.contains('hidden'));
      if (first) window.open(first.href, '_blank', 'noopener,noreferrer');
    } else if (engine === 'google') {
      window.open(`https://www.google.com/search?q=${encodeURIComponent(q)}`, '_blank', 'noopener,noreferrer');
    } else if (engine === 'github') {
      window.open(`https://github.com/search?q=${encodeURIComponent(q)}`, '_blank', 'noopener,noreferrer');
    } else if (engine === 'bilibili') {
      window.open(`https://search.bilibili.com/all?keyword=${encodeURIComponent(q)}`, '_blank', 'noopener,noreferrer');
    }
  });

  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchInput?.focus();
      searchInput?.select();
    }
  };
  document.addEventListener('keydown', onKeyDown);

  activeCleanup = () => {
    cleanupWidgets();
    document.removeEventListener('keydown', onKeyDown);
  };
}

document.addEventListener('astro:page-load', initHacketDashboard);
document.addEventListener('astro:before-swap', () => {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
});
