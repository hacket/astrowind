interface TodoItem {
  text: string;
  done: boolean;
}

const TODO_KEY = 'hacket_glance_todos_v1';
const POMO_TOTAL = 25 * 60;
const SHICHEN_LIST = ['子时', '丑时', '寅时', '卯时', '辰时', '巳时', '午时', '未时', '申时', '酉时', '戌时', '亥时'];
const WEEK_LIST = ['日', '一', '二', '三', '四', '五', '六'];
const DEFAULT_TODOS: TodoItem[] = [
  { text: '整理 hacket-nav.json 常用入口', done: false },
  { text: '部署到 Cloudflare Workers / Pages', done: false },
];

function escapeHtml(text: string): string {
  return text.replace(
    /[&<>"']/g,
    (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m] ?? m
  );
}

function loadTodos(): TodoItem[] {
  try {
    const saved = localStorage.getItem(TODO_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is TodoItem =>
          Boolean(item && typeof item === 'object' && typeof (item as TodoItem).text === 'string')
        );
      }
    }
  } catch {
    // Ignore storage read failure in restricted browser contexts.
  }
  return DEFAULT_TODOS.map((item) => ({ ...item }));
}

function saveTodos(todos: TodoItem[]): void {
  try {
    localStorage.setItem(TODO_KEY, JSON.stringify(todos));
  } catch {
    // Ignore quota or privacy-mode storage errors.
  }
}

export function initGlanceWidgets(): () => void {
  // 1. 主题切换（与 AstroWind ApplyColorMode 的 localStorage.theme 完全同步）
  const themeBtn = document.getElementById('hk-theme-toggle');
  const syncThemeText = () => {
    const isDark = document.documentElement.classList.contains('dark');
    if (themeBtn) themeBtn.textContent = isDark ? '亮色 · 宣纸' : '暗色 · 鎏金';
  };
  syncThemeText();
  themeBtn?.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    try {
      localStorage.theme = isDark ? 'dark' : 'light';
    } catch {
      // Ignore storage error.
    }
    document.dispatchEvent(new CustomEvent('aw:theme-change'));
    syncThemeText();
  });

  // 2. 十二时辰实时钟
  const tickClock = () => {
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
  tickClock();
  const clockTimer = window.setInterval(tickClock, 15000);

  // 3. 极简番茄钟（基于目标时间戳防后台休眠漂移）
  let pomoSec = POMO_TOTAL;
  let pomoRunning = false;
  let pomoEndAt = 0;
  let pomoTimer: number | null = null;
  const pomoTime = document.getElementById('hk-pomo-time');
  const pomoState = document.getElementById('hk-pomo-state');
  const pomoToggle = document.getElementById('hk-pomo-toggle');
  const pomoReset = document.getElementById('hk-pomo-reset');

  const stopPomo = () => {
    if (pomoTimer !== null) {
      window.clearInterval(pomoTimer);
      pomoTimer = null;
    }
    pomoRunning = false;
  };

  const renderPomo = () => {
    const m = String(Math.floor(pomoSec / 60)).padStart(2, '0');
    const s = String(pomoSec % 60).padStart(2, '0');
    if (pomoTime) pomoTime.textContent = `${m}:${s}`;
    if (pomoState) pomoState.textContent = pomoRunning ? '专注中' : pomoSec === POMO_TOTAL ? '待机' : '已暂停';
    if (pomoToggle) pomoToggle.textContent = pomoRunning ? '暂停' : pomoSec === POMO_TOTAL ? '开始专注' : '继续';
  };
  renderPomo();

  pomoToggle?.addEventListener('click', () => {
    if (pomoRunning) {
      pomoSec = Math.max(0, Math.ceil((pomoEndAt - Date.now()) / 1000));
      stopPomo();
    } else {
      if (pomoSec <= 0) pomoSec = POMO_TOTAL;
      pomoEndAt = Date.now() + pomoSec * 1000;
      pomoRunning = true;
      pomoTimer = window.setInterval(() => {
        pomoSec = Math.max(0, Math.ceil((pomoEndAt - Date.now()) / 1000));
        if (pomoSec <= 0) stopPomo();
        renderPomo();
      }, 500);
    }
    renderPomo();
  });

  pomoReset?.addEventListener('click', () => {
    stopPomo();
    pomoSec = POMO_TOTAL;
    renderPomo();
  });

  // 4. 今日待办（localStorage）
  const todos = loadTodos();
  const todoList = document.getElementById('hk-todo-list');
  const todoCount = document.getElementById('hk-todo-count');
  const renderTodos = () => {
    if (!todoList) return;
    const doneCnt = todos.filter((t) => t.done).length;
    if (todoCount) todoCount.textContent = `${doneCnt} / ${todos.length}`;
    todoList.innerHTML = todos
      .map(
        (t, i) => `
          <li class="flex items-center justify-between gap-2">
            <button type="button" data-todo-toggle="${i}" class="flex items-center gap-1.5 text-left truncate cursor-pointer flex-1" style="color: ${t.done ? 'var(--aw-color-text-muted)' : 'var(--aw-color-text-heading)'}; text-decoration: ${t.done ? 'line-through' : 'none'};">
              <span class="font-mono" style="color: var(--aw-color-primary);">${t.done ? '[✓]' : '[ ]'}</span>
              <span class="truncate">${escapeHtml(t.text)}</span>
            </button>
            <button type="button" data-todo-del="${i}" class="text-[10px] text-muted hover:opacity-100 opacity-50 px-1 cursor-pointer">×</button>
          </li>`
      )
      .join('');
  };
  renderTodos();

  todoList?.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const tog = target.closest<HTMLElement>('[data-todo-toggle]');
    if (tog) {
      const i = Number(tog.dataset.todoToggle);
      if (todos[i]) {
        todos[i].done = !todos[i].done;
        saveTodos(todos);
        renderTodos();
      }
      return;
    }
    const del = target.closest<HTMLElement>('[data-todo-del]');
    if (del) {
      todos.splice(Number(del.dataset.todoDel), 1);
      saveTodos(todos);
      renderTodos();
    }
  });

  const todoForm = document.getElementById('hk-todo-form');
  const todoInput = document.getElementById('hk-todo-input') as HTMLInputElement | null;
  todoForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = todoInput?.value.trim();
    if (!val) return;
    todos.unshift({ text: val, done: false });
    if (todoInput) todoInput.value = '';
    saveTodos(todos);
    renderTodos();
  });

  return () => {
    window.clearInterval(clockTimer);
    stopPomo();
  };
}
