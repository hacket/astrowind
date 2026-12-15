// 顶栏高 48px，再加一点余量，就是判断「读到哪一节」的参考线
const ACTIVE_LINE = 96;

let tocCleanup: (() => void) | null = null;

function initTableOfContents(): void {
  if (tocCleanup) {
    tocCleanup();
    tocCleanup = null;
  }

  const toc = document.getElementById('hk-toc');
  const body = document.getElementById('hk-article-body');
  const list = toc?.querySelector('ul');
  if (!toc || !body || !list) return;

  const headings = Array.from(body.querySelectorAll<HTMLElement>('h2, h3')).filter((heading) => heading.id);
  if (headings.length < 2) {
    toc.remove();
    return;
  }

  for (const heading of headings) {
    const item = document.createElement('li');
    if (heading.tagName === 'H3') item.className = 'is-nested';
    const link = document.createElement('a');
    link.href = `#${heading.id}`;
    link.textContent = heading.textContent?.trim() ?? '';
    link.dataset.target = heading.id;
    item.append(link);
    list.append(item);
  }

  const links = Array.from(toc.querySelectorAll<HTMLAnchorElement>('a[data-target]'));
  const sync = () => {
    // 最后一节往往够不着参考线，页面滚到底时直接算作当前小节
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let current = atEnd ? headings[headings.length - 1] : headings[0];
    if (!atEnd) {
      for (const heading of headings) {
        // 参考线之上的最后一个标题就是当前小节。锚点落点常带不到 1px 的偏差，所以留 2px 容差
        if (heading.getBoundingClientRect().top > ACTIVE_LINE + 2) break;
        current = heading;
      }
    }
    links.forEach((link) => {
      const active = link.dataset.target === current.id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      sync();
      ticking = false;
    });
  };

  sync();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  tocCleanup = () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
  };
}

// 首次加载由模块自己初始化；之后每次换页都在 astro:after-swap 时初始化，
// 过渡动画看到的就是已经填好的目录（astro:page-load 要等动画结束才触发）
initTableOfContents();
document.addEventListener('astro:after-swap', initTableOfContents);
document.addEventListener('astro:before-swap', () => {
  if (tocCleanup) {
    tocCleanup();
    tocCleanup = null;
  }
});
