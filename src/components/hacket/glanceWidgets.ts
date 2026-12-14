const SHICHEN_LIST = ['子时', '丑时', '寅时', '卯时', '辰时', '巳时', '午时', '未时', '申时', '酉时', '戌时', '亥时'];
const WEEK_LIST = ['日', '一', '二', '三', '四', '五', '六'];

export function initGlanceWidgets(): () => void {
  // 1. 主题切换（与 AstroWind ApplyColorMode 的 localStorage.theme 完全同步）
  const themeBtn = document.getElementById('hk-theme-toggle');
  const syncThemeText = () => {
    const isDark = document.documentElement.classList.contains('dark');
    // 按钮文字和无障碍名称都标明当前主题
    const name = isDark ? '深色' : '浅色';
    if (themeBtn) {
      themeBtn.textContent = name;
      themeBtn.setAttribute('aria-label', `切换主题，当前是${name}`);
    }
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

  return () => {
    window.clearInterval(clockTimer);
  };
}
