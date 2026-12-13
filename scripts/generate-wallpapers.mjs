import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const WIDTH = 1920;
const HEIGHT = 1080;
const OUT_DIR = path.resolve('public/wallpapers');

/**
 * 构建抽象流体光影 SVG：多层高饱和弧形光带、径向光场与细腻几何曲线，
 * 专为 Liquid Glass 提供丰富的色彩边界与明暗对比，以便玻璃边缘呈现清晰折射与色散。
 */
function buildWallpaperSvg({ base, gradA, gradB, ribbon1, ribbon2, ribbon3, arcStroke, gridColor, orb1, orb2, orb3 }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${base[0]}"/>
      <stop offset="52%" stop-color="${base[1]}"/>
      <stop offset="100%" stop-color="${base[2]}"/>
    </linearGradient>
    <radialGradient id="gA" cx="80%" cy="14%" r="60%">
      <stop offset="0%" stop-color="${gradA[0]}" stop-opacity="${gradA[1]}"/>
      <stop offset="55%" stop-color="${gradA[2]}" stop-opacity="${gradA[3]}"/>
      <stop offset="100%" stop-color="${gradA[2]}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="gB" cx="16%" cy="78%" r="58%">
      <stop offset="0%" stop-color="${gradB[0]}" stop-opacity="${gradB[1]}"/>
      <stop offset="55%" stop-color="${gradB[2]}" stop-opacity="${gradB[3]}"/>
      <stop offset="100%" stop-color="${gradB[2]}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="r1" x1="0%" y1="15%" x2="100%" y2="85%">
      <stop offset="0%" stop-color="${ribbon1[0]}" stop-opacity="${ribbon1[2]}"/>
      <stop offset="50%" stop-color="${ribbon1[1]}" stop-opacity="${ribbon1[3]}"/>
      <stop offset="100%" stop-color="${ribbon1[0]}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="r2" x1="100%" y1="10%" x2="0%" y2="90%">
      <stop offset="0%" stop-color="${ribbon2[0]}" stop-opacity="${ribbon2[2]}"/>
      <stop offset="50%" stop-color="${ribbon2[1]}" stop-opacity="${ribbon2[3]}"/>
      <stop offset="100%" stop-color="${ribbon2[0]}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="r3" x1="10%" y1="90%" x2="90%" y2="10%">
      <stop offset="0%" stop-color="${ribbon3[0]}" stop-opacity="${ribbon3[2]}"/>
      <stop offset="60%" stop-color="${ribbon3[1]}" stop-opacity="${ribbon3[3]}"/>
      <stop offset="100%" stop-color="${ribbon3[0]}" stop-opacity="0"/>
    </linearGradient>
    <filter id="blurSoft" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="52"/>
    </filter>
    <filter id="blurMid" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="24"/>
    </filter>
    <pattern id="fineGrid" width="72" height="72" patternUnits="userSpaceOnUse">
      <path d="M 72 0 L 0 0 0 72" fill="none" stroke="${gridColor}" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="100%" height="100%" fill="url(#bg)"/>
  <rect width="100%" height="100%" fill="url(#gA)"/>
  <rect width="100%" height="100%" fill="url(#gB)"/>

  <!-- 柔化流体光带：为水玻璃提供宏观色彩过渡 -->
  <g filter="url(#blurSoft)">
    <path d="M -120 260 C 380 40, 760 520, 1280 220 C 1580 50, 1820 220, 2060 120 L 2060 560 C 1660 660, 1340 360, 920 640 C 520 900, 180 620, -120 740 Z" fill="url(#r1)"/>
    <path d="M -140 820 C 320 560, 680 960, 1180 620 C 1540 380, 1780 680, 2080 540 L 2080 1120 L -140 1120 Z" fill="url(#r2)"/>
    <ellipse cx="1480" cy="240" rx="460" ry="260" fill="${orb1}"/>
    <ellipse cx="380" cy="760" rx="500" ry="280" fill="${orb2}"/>
    <ellipse cx="980" cy="480" rx="340" ry="210" fill="${orb3}"/>
  </g>

  <!-- 中景锐利光丝带：横穿页面，在玻璃圆角边缘形成肉眼可见的折射弯折 -->
  <g filter="url(#blurMid)">
    <path d="M -100 420 C 420 140, 860 680, 1420 300 C 1680 120, 1880 280, 2060 210 L 2060 340 C 1820 420, 1580 280, 1320 460 C 820 800, 380 300, -100 560 Z" fill="url(#r3)"/>
  </g>

  <!-- 极细几何弧线与建筑网格：增强极客科技层次 -->
  <g opacity="0.55">
    <rect width="100%" height="100%" fill="url(#fineGrid)"/>
    <path d="M -80 360 Q 640 80 1280 420 T 2040 240" fill="none" stroke="${arcStroke[0]}" stroke-width="2.2"/>
    <path d="M -80 690 Q 560 940 1220 580 T 2040 760" fill="none" stroke="${arcStroke[1]}" stroke-width="1.8"/>
    <circle cx="1460" cy="230" r="290" fill="none" stroke="${arcStroke[0]}" stroke-width="1.2" opacity="0.65"/>
    <circle cx="420" cy="780" r="340" fill="none" stroke="${arcStroke[1]}" stroke-width="1.2" opacity="0.55"/>
  </g>
</svg>`;
}

const PRESETS = {
  'gold-cosmos-dark': {
    base: ['#050811', '#091122', '#060c18'],
    gradA: ['#f6c453', 0.42, '#d97706', 0.16],
    gradB: ['#2dd4bf', 0.34, '#0284c7', 0.14],
    ribbon1: ['#f6c453', '#f59e0b', 0.36, 0.24],
    ribbon2: ['#2dd4bf', '#38bdf8', 0.32, 0.22],
    ribbon3: ['#fde68a', '#fb7185', 0.28, 0.18],
    arcStroke: ['rgba(246,196,83,0.42)', 'rgba(45,212,191,0.34)'],
    gridColor: 'rgba(255,255,255,0.045)',
    orb1: 'rgba(246,196,83,0.32)',
    orb2: 'rgba(45,212,191,0.28)',
    orb3: 'rgba(56,189,248,0.16)',
  },
  'gold-cosmos-light': {
    base: ['#faf6ee', '#f3ead9', '#eef5f3'],
    gradA: ['#f59e0b', 0.38, '#f6c453', 0.18],
    gradB: ['#14b8a6', 0.28, '#38bdf8', 0.16],
    ribbon1: ['#f59e0b', '#fbbf24', 0.36, 0.24],
    ribbon2: ['#2dd4bf', '#60a5fa', 0.3, 0.2],
    ribbon3: ['#fb7185', '#f59e0b', 0.22, 0.26],
    arcStroke: ['rgba(180,115,12,0.34)', 'rgba(15,118,110,0.28)'],
    gridColor: 'rgba(15,23,42,0.045)',
    orb1: 'rgba(245,158,11,0.28)',
    orb2: 'rgba(20,184,166,0.24)',
    orb3: 'rgba(59,130,246,0.14)',
  },
  'jade-aurora-dark': {
    base: ['#030b0e', '#06191f', '#071020'],
    gradA: ['#2dd4bf', 0.44, '#059669', 0.18],
    gradB: ['#38bdf8', 0.34, '#6366f1', 0.18],
    ribbon1: ['#2dd4bf', '#10b981', 0.4, 0.24],
    ribbon2: ['#38bdf8', '#818cf8', 0.34, 0.22],
    ribbon3: ['#f6c453', '#2dd4bf', 0.26, 0.24],
    arcStroke: ['rgba(45,212,191,0.44)', 'rgba(246,196,83,0.32)'],
    gridColor: 'rgba(255,255,255,0.045)',
    orb1: 'rgba(16,185,129,0.34)',
    orb2: 'rgba(56,189,248,0.3)',
    orb3: 'rgba(246,196,83,0.18)',
  },
  'jade-aurora-light': {
    base: ['#eef8f6', '#e3f3f0', '#f6f4ec'],
    gradA: ['#10b981', 0.34, '#2dd4bf', 0.18],
    gradB: ['#38bdf8', 0.3, '#818cf8', 0.14],
    ribbon1: ['#14b8a6', '#34d399', 0.34, 0.22],
    ribbon2: ['#38bdf8', '#6366f1', 0.26, 0.16],
    ribbon3: ['#f59e0b', '#2dd4bf', 0.24, 0.24],
    arcStroke: ['rgba(15,118,110,0.34)', 'rgba(154,98,6,0.28)'],
    gridColor: 'rgba(15,23,42,0.045)',
    orb1: 'rgba(16,185,129,0.26)',
    orb2: 'rgba(56,189,248,0.24)',
    orb3: 'rgba(245,158,11,0.18)',
  },
};

await fs.mkdir(OUT_DIR, { recursive: true });

for (const [name, config] of Object.entries(PRESETS)) {
  const svg = buildWallpaperSvg(config);
  const outPath = path.join(OUT_DIR, `${name}.webp`);
  await sharp(Buffer.from(svg), { density: 96 })
    .resize(WIDTH, HEIGHT)
    .webp({ quality: 86, effort: 5 })
    .toFile(outPath);
  const stat = await fs.stat(outPath);
  console.log(`Generated ${name}.webp (${(stat.size / 1024).toFixed(1)} KB)`);
}
