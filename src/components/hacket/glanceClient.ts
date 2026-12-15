const SHICHEN_LIST = ['子时', '丑时', '寅时', '卯时', '辰时', '巳时', '午时', '未时', '申时', '酉时', '戌时', '亥时'];
const WEEK_LIST = ['日', '一', '二', '三', '四', '五', '六'];

// 外部引擎的搜索地址，回车时把关键词接在后面。站内引擎直接打开第一个匹配的站点
const ENGINE_URLS: Record<string, string> = {
  google: 'https://www.google.com/search?q=',
  github: 'https://github.com/search?q=',
  bilibili: 'https://search.bilibili.com/all?keyword=',
};

// 十二时辰实时钟。每 15 秒对一次就够
function startClock(): () => void {
  const tick = () => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const elClock = document.getElementById('hk-clock');
    const elSc = document.getElementById('hk-shichen');
    const elDate = document.getElementById('hk-date');
    if (elClock) elClock.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    if (elSc) elSc.textContent = SHICHEN_LIST[Math.floor(((now.getHours() + 1) % 24) / 2)];
    if (elDate) {
      elDate.textContent = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} · 周${WEEK_LIST[now.getDay()]}`;
    }
  };
  tick();
  const timer = window.setInterval(tick, 15000);
  return () => window.clearInterval(timer);
}

let activeCleanup: (() => void) | null = null;

function initHacketDashboard(): void {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  const searchInput = document.getElementById('hk-search-input') as HTMLInputElement | null;
  if (!searchInput) return;

  const stopClock = startClock();

  // 搜索 + 分组过滤
  let activeGroup = 'all';
  let engine = 'local';
  const clearBtn = document.getElementById('hk-search-clear');
  const cards = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-item]'));
  const countEl = document.getElementById('hk-visible-count');
  const emptyEl = document.getElementById('hk-empty');

  // 选中态只写 aria-pressed，样式在 hacket-widgets.css 和 hacket-nav.css 里
  const syncPills = () => {
    document.querySelectorAll<HTMLButtonElement>('#hk-group-tabs [data-group]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.group === activeGroup));
    });
    document.querySelectorAll<HTMLButtonElement>('#hk-engine-bar [data-eng]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.eng === engine));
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

  searchInput.addEventListener('input', filterCards);
  clearBtn?.addEventListener('click', () => {
    searchInput.value = '';
    searchInput.focus();
    filterCards();
  });

  document.getElementById('hk-search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = (searchInput.value || '').trim();
    if (!q) return;
    if (engine === 'local') {
      const first = cards.find((c) => !c.classList.contains('hidden'));
      if (first) window.open(first.href, '_blank', 'noopener,noreferrer');
    } else {
      const url = ENGINE_URLS[engine];
      if (url) window.open(url + encodeURIComponent(q), '_blank', 'noopener,noreferrer');
    }
  });

  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchInput.focus();
      searchInput.select();
    }
  };
  document.addEventListener('keydown', onKeyDown);

  activeCleanup = () => {
    stopClock();
    document.removeEventListener('keydown', onKeyDown);
  };
}

// 首次加载由模块自己初始化；之后每次换页都在 astro:after-swap 时初始化，
// 这样过渡动画开始时时钟和筛选已经就位（astro:page-load 要等动画结束才触发）
initHacketDashboard();
document.addEventListener('astro:after-swap', initHacketDashboard);
document.addEventListener('astro:before-swap', () => {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
});
