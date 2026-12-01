import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, 'assets-raw');
const PUBLIC_ASSETS_DIR = path.join(ROOT, 'public', 'assets');

const ASSETS_CONFIG = {
  backgrounds: [
    {
      id: 'BG-01',
      raw: 'bg-menu-village.jpg',
      out: 'backgrounds/bg-menu-village.webp',
      width: 640,
      height: 360
    },
    {
      id: 'BG-02',
      raw: 'bg-world-map.jpg',
      out: 'backgrounds/bg-world-map.webp',
      width: 640,
      height: 360
    },
    {
      id: 'BG-03',
      raw: 'bg-phase1-origin.jpg',
      out: 'backgrounds/bg-phase1-origin.webp',
      width: 640,
      height: 360
    },
    {
      id: 'BG-04',
      raw: 'bg-phase2-journey.jpg',
      out: 'backgrounds/bg-phase2-journey.webp',
      width: 640,
      height: 360
    },
    {
      id: 'BG-05',
      raw: 'bg-phase3-pillars.jpg',
      out: 'backgrounds/bg-phase3-pillars.webp',
      width: 640,
      height: 360
    },
    {
      id: 'BG-06',
      raw: 'bg-phase4-city.jpg',
      out: 'backgrounds/bg-phase4-city.webp',
      width: 640,
      height: 360
    },
    {
      id: 'BG-07',
      raw: 'bg-phase5-boss.jpg',
      out: 'backgrounds/bg-phase5-boss.webp',
      width: 640,
      height: 360
    }
  ],
  sprites: [
    {
      id: 'CHR-01',
      category: 'characters',
      raw: 'npc-guide.jpg',
      out: 'characters/npc-guide.png',
      width: 128,
      height: 128
    },
    {
      id: 'CHR-02',
      category: 'characters',
      raw: 'hero-explorer.jpg',
      out: 'characters/hero-explorer.png',
      width: 96,
      height: 96
    },
    {
      id: 'CHR-03',
      category: 'characters',
      raw: 'boss-barriers.jpg',
      out: 'characters/boss-barriers.png',
      width: 256,
      height: 256
    },
    {
      id: 'ICN-01',
      category: 'icons',
      raw: 'item-scroll.jpg',
      out: 'icons/item-scroll.png',
      width: 64,
      height: 64
    },
    {
      id: 'ICN-02',
      category: 'icons',
      raw: 'item-shield.jpg',
      out: 'icons/item-shield.png',
      width: 64,
      height: 64
    },
    {
      id: 'ICN-03',
      category: 'icons',
      raw: 'item-crystal.jpg',
      out: 'icons/item-crystal.png',
      width: 64,
      height: 64
    },
    {
      id: 'ICN-04',
      category: 'icons',
      raw: 'item-coin.jpg',
      out: 'icons/item-coin.png',
      width: 64,
      height: 64
    },
    {
      id: 'ICN-05',
      category: 'icons',
      raw: 'heart-full.jpg',
      out: 'icons/heart-full.png',
      width: 64,
      height: 64
    },
    {
      id: 'ICN-06',
      category: 'icons',
      raw: 'heart-empty.jpg',
      out: 'icons/heart-empty.png',
      width: 64,
      height: 64
    },
    {
      id: 'ICN-07',
      category: 'icons',
      raw: 'map-lock.jpg',
      out: 'icons/map-lock.png',
      width: 64,
      height: 64
    },
    {
      id: 'ICN-08',
      category: 'icons',
      raw: 'trophy-gold.jpg',
      out: 'icons/trophy-gold.png',
      width: 64,
      height: 64
    },
    {
      id: 'ICN-09',
      category: 'icons',
      raw: 'map-fragment.jpg',
      out: 'icons/map-fragment.png',
      width: 64,
      height: 64
    },
    {
      id: 'PRP-01',
      category: 'props',
      raw: 'village-gate.jpg',
      out: 'props/village-gate.png',
      width: 192,
      height: 192
    },
    {
      id: 'PRP-02',
      category: 'props',
      raw: 'map-pieces.jpg',
      out: 'props/map-pieces.png',
      width: 256,
      height: 128
    },
    {
      id: 'PRP-03',
      category: 'props',
      raw: 'city-school.jpg',
      out: 'props/city-school.png',
      width: 128,
      height: 128
    },
    {
      id: 'PRP-04',
      category: 'props',
      raw: 'city-hospital.jpg',
      out: 'props/city-hospital.png',
      width: 128,
      height: 128
    },
    {
      id: 'PRP-05',
      category: 'props',
      raw: 'city-housing.jpg',
      out: 'props/city-housing.png',
      width: 128,
      height: 128
    },
    {
      id: 'PRP-06',
      category: 'props',
      raw: 'city-community.jpg',
      out: 'props/city-community.png',
      width: 128,
      height: 128
    }
  ]
};

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function resolveRawPath(rawFilename) {
  const direct = path.join(RAW_DIR, rawFilename);
  if (await fileExists(direct)) return direct;
  const parsed = path.parse(rawFilename);
  for (const ext of ['.png', '.webp', '.jpeg']) {
    const candidate = path.join(RAW_DIR, `${parsed.name}${ext}`);
    if (await fileExists(candidate)) return candidate;
  }
  return null;
}

function colorDist(r1, g1, b1, r2, g2, b2) {
  return Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2);
}

/**
 * Phát hiện màu nền chroma (xanh lá neon hoặc magenta/trắng góc ảnh).
 */
function sampleCornerColors(data, width, height) {
  const coords = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1]
  ];
  return coords.map(([x, y]) => {
    const idx = (y * width + x) * 4;
    return [data[idx], data[idx + 1], data[idx + 2], data[idx + 3]];
  });
}

function isGreenChroma(r, g, b) {
  return g > 130 && g - r > 35 && g - b > 35;
}

function isPureInteriorGreenHole(r, g, b) {
  return g > 175 && g - r > 60 && g - b > 60;
}

function isMagentaChroma(r, g, b) {
  return r > 135 && b > 135 && r - g > 45 && b - g > 45;
}

function isPureInteriorMagentaHole(r, g, b) {
  return r > 175 && b > 175 && r - g > 65 && b - g > 65;
}

/**
 * Tách nền sprite:
 * 1) Outer flood-fill (BFS) từ viền ngoài để xóa nền chính (#00FF00 hoặc #FF00FF hoặc góc ảnh).
 * 2) Quét các vùng chroma thuần bị bao kín (lỗ giữa tay/chân/phụ kiện).
 * 3) Defringe giữ viền tối #1b1429, chỉ giữ binary alpha (0 hoặc 255).
 */
async function removeChromaBackground(rawBuffer) {
  const { data, info } = await sharp(rawBuffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const buf = Buffer.from(data);
  const corners = sampleCornerColors(buf, width, height);
  const avgBg = [
    Math.round(corners.reduce((s, c) => s + c[0], 0) / 4),
    Math.round(corners.reduce((s, c) => s + c[1], 0) / 4),
    Math.round(corners.reduce((s, c) => s + c[2], 0) / 4)
  ];

  // Nếu ảnh gốc đã có nền trong suốt thực sự (> 40% biên trên alpha === 0)
  let transparentEdgeCount = 0;
  for (let x = 0; x < width; x += 1) {
    if (buf[x * 4 + 3] === 0) transparentEdgeCount += 1;
  }
  if (transparentEdgeCount > width * 0.4) {
    for (let i = 0; i < buf.length; i += 4) {
      buf[i + 3] = buf[i + 3] >= 128 ? 255 : 0;
    }
    return { buf, width, height, mode: 'native-alpha' };
  }

  const useGreenChroma = isGreenChroma(avgBg[0], avgBg[1], avgBg[2]);
  const useMagentaChroma = !useGreenChroma && isMagentaChroma(avgBg[0], avgBg[1], avgBg[2]);
  const visited = new Uint8Array(width * height);
  const isBg = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const matchesOuterBg = (pixelIdx) => {
    const o = pixelIdx * 4;
    const r = buf[o];
    const g = buf[o + 1];
    const b = buf[o + 2];
    const a = buf[o + 3];
    if (a < 32) return true;
    if (useGreenChroma) {
      return isGreenChroma(r, g, b) || colorDist(r, g, b, avgBg[0], avgBg[1], avgBg[2]) <= 90;
    }
    if (useMagentaChroma) {
      return isMagentaChroma(r, g, b) || colorDist(r, g, b, avgBg[0], avgBg[1], avgBg[2]) <= 90;
    }
    return colorDist(r, g, b, avgBg[0], avgBg[1], avgBg[2]) <= 65;
  };

  const pushSeed = (x, y) => {
    const p = y * width + x;
    if (visited[p]) return;
    if (matchesOuterBg(p)) {
      visited[p] = 1;
      isBg[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < width; x += 1) {
    pushSeed(x, 0);
    pushSeed(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    pushSeed(0, y);
    pushSeed(width - 1, y);
  }

  const dirs = [-1, 1, -width, width];
  while (head < tail) {
    const p = queue[head++];
    const x = p % width;
    const y = (p - x) / width;

    for (let d = 0; d < 4; d += 1) {
      const np = p + dirs[d];
      if (d === 0 && x === 0) continue;
      if (d === 1 && x === width - 1) continue;
      if (d === 2 && y === 0) continue;
      if (d === 3 && y === height - 1) continue;
      if (visited[np]) continue;
      if (matchesOuterBg(np)) {
        visited[np] = 1;
        isBg[np] = 1;
        queue[tail++] = np;
      }
    }
  }

  // Bước 2: Phát hiện lỗ màu chroma thuần bị bao kín giữa tay/chân/phụ kiện
  if (useGreenChroma) {
    for (let p = 0; p < width * height; p += 1) {
      if (isBg[p]) continue;
      const o = p * 4;
      if (isPureInteriorGreenHole(buf[o], buf[o + 1], buf[o + 2])) {
        isBg[p] = 1;
      }
    }
  } else if (useMagentaChroma) {
    for (let p = 0; p < width * height; p += 1) {
      if (isBg[p]) continue;
      const o = p * 4;
      if (isPureInteriorMagentaHole(buf[o], buf[o + 1], buf[o + 2])) {
        isBg[p] = 1;
      }
    }
  }

  // Áp dụng alpha = 0 cho nền, giữ 255 cho foreground
  for (let p = 0; p < width * height; p += 1) {
    const o = p * 4;
    if (isBg[p]) {
      buf[o] = 0;
      buf[o + 1] = 0;
      buf[o + 2] = 0;
      buf[o + 3] = 0;
    } else {
      buf[o + 3] = 255;
    }
  }

  // Bước 3: Pixel defringe — chỉ xử lý pixel sát biên trong suốt bị ánh chroma
  if (useGreenChroma || useMagentaChroma) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const p = y * width + x;
        if (isBg[p]) continue;
        let touchesBg = false;
        if (x > 0 && isBg[p - 1]) touchesBg = true;
        else if (x < width - 1 && isBg[p + 1]) touchesBg = true;
        else if (y > 0 && isBg[p - width]) touchesBg = true;
        else if (y < height - 1 && isBg[p + width]) touchesBg = true;
        if (!touchesBg) continue;

        const o = p * 4;
        const r = buf[o];
        const g = buf[o + 1];
        const b = buf[o + 2];

        if (useGreenChroma) {
          const greenDominance = g - Math.max(r, b);
          if (greenDominance > 36) {
            buf[o] = 0;
            buf[o + 1] = 0;
            buf[o + 2] = 0;
            buf[o + 3] = 0;
          } else if (greenDominance > 10) {
            // Giữ viền tối pixel art #1b1429 thay vì lem xanh
            buf[o] = Math.min(r, 0x1b);
            buf[o + 1] = Math.min(Math.round((r + b) / 2), 0x14);
            buf[o + 2] = Math.min(b, 0x29);
            buf[o + 3] = 255;
          }
        } else if (useMagentaChroma) {
          const magentaDominance = Math.min(r, b) - g;
          if (magentaDominance > 36) {
            buf[o] = 0;
            buf[o + 1] = 0;
            buf[o + 2] = 0;
            buf[o + 3] = 0;
          } else if (magentaDominance > 12) {
            // Giữ viền tối pixel art #1b1429 thay vì lem hồng magenta
            buf[o] = Math.min(r, 0x1b);
            buf[o + 1] = Math.min(g, 0x14);
            buf[o + 2] = Math.min(b, 0x29);
            buf[o + 3] = 255;
          }
        }
      }
    }
  }

  const mode = useGreenChroma
    ? 'green-floodfill'
    : useMagentaChroma
      ? 'magenta-floodfill'
      : 'corner-floodfill';
  return { buf, width, height, mode };
}

function findOpaqueBounds(buf, width, height) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (buf[(y * width + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) {
    return { left: 0, top: 0, width, height };
  }
  return {
    left: minX,
    top: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1
  };
}

async function processBackground(item, srcPath) {
  const outPath = path.join(PUBLIC_ASSETS_DIR, item.out);
  await fs.mkdir(path.dirname(outPath), { recursive: true });

  await sharp(srcPath)
    .resize(item.width, item.height, {
      fit: 'cover',
      kernel: sharp.kernel.nearest
    })
    .webp({ quality: 86, effort: 6 })
    .toFile(outPath);

  const stat = await fs.stat(outPath);
  const meta = await sharp(outPath).metadata();
  return {
    id: item.id,
    out: item.out,
    width: meta.width,
    height: meta.height,
    bytes: stat.size,
    hasAlpha: Boolean(meta.hasAlpha),
    semiTransparentPixels: 0
  };
}

async function processSprite(item, srcPath) {
  const outPath = path.join(PUBLIC_ASSETS_DIR, item.out);
  await fs.mkdir(path.dirname(outPath), { recursive: true });

  const rawBuf = await fs.readFile(srcPath);
  const cleaned = await removeChromaBackground(rawBuf);
  const bounds = findOpaqueBounds(cleaned.buf, cleaned.width, cleaned.height);

  // Thêm lề nhẹ quanh sprite trước khi resize nearest-neighbor về khung chuẩn (hỗ trợ cả khung không vuông như 256x128)
  const innerW = Math.round(item.width * 0.92);
  const innerH = Math.round(item.height * 0.92);
  const croppedPng = await sharp(cleaned.buf, {
    raw: { width: cleaned.width, height: cleaned.height, channels: 4 }
  })
    .extract(bounds)
    .resize(innerW, innerH, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      kernel: sharp.kernel.nearest
    })
    .png()
    .toBuffer();

  const composed = await sharp({
    create: {
      width: item.width,
      height: item.height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
    .composite([{ input: croppedPng, gravity: 'center' }])
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Đảm bảo binary alpha 100% (không pixel bán trong suốt)
  const finalRaw = Buffer.from(composed.data);
  let transparentCount = 0;
  let semiCount = 0;
  for (let i = 0; i < finalRaw.length; i += 4) {
    if (finalRaw[i + 3] < 128) {
      finalRaw[i] = 0;
      finalRaw[i + 1] = 0;
      finalRaw[i + 2] = 0;
      finalRaw[i + 3] = 0;
      transparentCount += 1;
    } else {
      if (finalRaw[i + 3] !== 255) semiCount += 1;
      finalRaw[i + 3] = 255;
    }
  }

  await sharp(finalRaw, {
    raw: { width: composed.info.width, height: composed.info.height, channels: 4 }
  })
    .png({ compressionLevel: 9, palette: true, quality: 100 })
    .toFile(outPath);

  const stat = await fs.stat(outPath);
  const meta = await sharp(outPath).metadata();
  const totalPixels = meta.width * meta.height;
  return {
    id: item.id,
    category: item.category,
    out: item.out,
    mode: cleaned.mode,
    width: meta.width,
    height: meta.height,
    bytes: stat.size,
    hasAlpha: Boolean(meta.hasAlpha),
    transparentPct: Math.round((transparentCount / totalPixels) * 100),
    semiTransparentPixels: semiCount
  };
}

/**
 * Tạo sheet so sánh nền tối #12101e và nền sáng #f8f1dc cho một nhóm sprite.
 */
async function buildCategoryComparisonSheet(items, filename, cellW, cellH, fitW, fitH) {
  if (items.length === 0) return null;
  const cols = items.length;
  const sheetW = cols * cellW;
  const sheetH = cellH * 2;
  const padX = Math.floor((cellW - fitW) / 2);
  const padY = Math.floor((cellH - fitH) / 2);

  const bgTiles = [];
  for (let c = 0; c < cols; c += 1) {
    bgTiles.push({
      input: await sharp({
        create: { width: cellW, height: cellH, channels: 4, background: '#12101e' }
      })
        .png()
        .toBuffer(),
      left: c * cellW,
      top: 0
    });
    bgTiles.push({
      input: await sharp({
        create: { width: cellW, height: cellH, channels: 4, background: '#f8f1dc' }
      })
        .png()
        .toBuffer(),
      left: c * cellW,
      top: cellH
    });

    const spritePath = path.join(PUBLIC_ASSETS_DIR, items[c].out);
    const scaled = await sharp(spritePath)
      .resize(fitW, fitH, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 }, kernel: sharp.kernel.nearest })
      .png()
      .toBuffer();

    bgTiles.push({ input: scaled, left: c * cellW + padX, top: padY });
    bgTiles.push({ input: scaled, left: c * cellW + padX, top: cellH + padY });
  }

  const sheetPath = path.join(RAW_DIR, filename);
  await sharp({
    create: { width: sheetW, height: sheetH, channels: 4, background: '#12101e' }
  })
    .composite(bgTiles)
    .png()
    .toFile(sheetPath);
  return sheetPath;
}

/**
 * Tạo contact sheet tất cả backgrounds (BG-01..BG-07).
 */
async function buildBackgroundContactSheet(backgrounds) {
  if (backgrounds.length === 0) return null;
  const tileW = 320;
  const tileH = 180;
  const gap = 8;
  const cols = 2;
  const rows = Math.ceil(backgrounds.length / cols);
  const sheetW = cols * tileW + (cols + 1) * gap;
  const sheetH = rows * tileH + (rows + 1) * gap;

  const layers = [];
  for (let i = 0; i < backgrounds.length; i += 1) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const bgPath = path.join(PUBLIC_ASSETS_DIR, backgrounds[i].out);
    const thumb = await sharp(bgPath)
      .resize(tileW, tileH, { fit: 'cover', kernel: sharp.kernel.nearest })
      .png()
      .toBuffer();
    layers.push({
      input: thumb,
      left: gap + col * (tileW + gap),
      top: gap + row * (tileH + gap)
    });
  }

  const sheetPath = path.join(RAW_DIR, 'contact-sheet-backgrounds.png');
  await sharp({
    create: { width: sheetW, height: sheetH, channels: 4, background: '#12101e' }
  })
    .composite(layers)
    .png()
    .toFile(sheetPath);
  return sheetPath;
}

/**
 * Ghép contact sheet tổng hợp (Backgrounds + Characters + Icons + Props).
 */
async function buildAllContactSheet(sheetPaths) {
  const validPaths = sheetPaths.filter(Boolean);
  if (validPaths.length === 0) return null;

  const targetWidth = 1280;
  const renderedSections = [];
  let totalHeight = 16;

  for (const p of validPaths) {
    const meta = await sharp(p).metadata();
    const scaleH = Math.round((meta.height * (targetWidth - 32)) / meta.width);
    const buf = await sharp(p)
      .resize(targetWidth - 32, scaleH, { fit: 'contain', kernel: sharp.kernel.nearest })
      .png()
      .toBuffer();
    renderedSections.push({ buf, top: totalHeight, height: scaleH });
    totalHeight += scaleH + 16;
  }

  const allPath = path.join(RAW_DIR, 'contact-sheet-all.png');
  await sharp({
    create: { width: targetWidth, height: totalHeight, channels: 4, background: '#12101e' }
  })
    .composite(renderedSections.map((s) => ({ input: s.buf, left: 16, top: s.top })))
    .png()
    .toFile(allPath);
  return allPath;
}

const MANIFEST_KEY_BY_ID = {
  'BG-01': 'bg-menu-village',
  'BG-02': 'bg-world-map',
  'BG-03': 'bg-phase1-origin',
  'BG-04': 'bg-phase2-journey',
  'BG-05': 'bg-phase3-pillars',
  'BG-06': 'bg-phase4-city',
  'BG-07': 'bg-phase5-boss',
  'CHR-01': 'chr-npc-guide',
  'CHR-02': 'chr-hero-explorer',
  'CHR-03': 'chr-boss-barriers',
  'ICN-01': 'icn-scroll',
  'ICN-02': 'icn-shield',
  'ICN-03': 'icn-crystal',
  'ICN-04': 'icn-coin',
  'ICN-05': 'icn-heart-full',
  'ICN-06': 'icn-heart-empty',
  'ICN-07': 'icn-map-lock',
  'ICN-08': 'icn-trophy-gold',
  'ICN-09': 'icn-map-fragment',
  'PRP-01': 'prp-village-gate',
  'PRP-02': 'prp-map-pieces',
  'PRP-03': 'prp-city-school',
  'PRP-04': 'prp-city-hospital',
  'PRP-05': 'prp-city-housing',
  'PRP-06': 'prp-city-community'
};

async function syncAssetManifest() {
  const entries = [];
  for (const bg of ASSETS_CONFIG.backgrounds) {
    entries.push({
      id: bg.id,
      key: MANIFEST_KEY_BY_ID[bg.id],
      category: 'backgrounds',
      url: `/assets/${bg.out}`,
      ready: await fileExists(path.join(PUBLIC_ASSETS_DIR, bg.out))
    });
  }
  for (const sp of ASSETS_CONFIG.sprites) {
    entries.push({
      id: sp.id,
      key: MANIFEST_KEY_BY_ID[sp.id],
      category: sp.category,
      url: `/assets/${sp.out}`,
      ready: await fileExists(path.join(PUBLIC_ASSETS_DIR, sp.out))
    });
  }

  const content = `/**
 * Manifest cho 25 Pixel Art asset theo 05-ASSET-LIST.md & Official Art Bible v2.0.
 * Chỉ những asset có \`ready: true\` mới được Phaser preload và DOM sử dụng để tránh 404.
 * Script \`scripts/process-assets.mjs\` tự động cập nhật trạng thái \`ready\` theo file trong \`public/assets/\`.
 */
export const ASSET_MANIFEST = ${JSON.stringify(entries, null, 2)};

export const ASSET_BY_KEY = Object.fromEntries(ASSET_MANIFEST.map((item) => [item.key, item]));

export function getReadyAssets() {
  return ASSET_MANIFEST.filter((item) => item.ready);
}

export function getAssetUrlIfReady(key) {
  const entry = ASSET_BY_KEY[key];
  return entry?.ready ? entry.url : null;
}
`;
  const manifestPath = path.join(ROOT, 'src', 'config', 'assetManifest.js');
  await fs.writeFile(manifestPath, content, 'utf8');
  return entries.filter((e) => e.ready).length;
}

async function inspectExistingProcessed(item, isSprite) {
  const outPath = path.join(PUBLIC_ASSETS_DIR, item.out);
  if (!(await fileExists(outPath))) return null;
  const stat = await fs.stat(outPath);
  const meta = await sharp(outPath).metadata();
  return {
    id: item.id,
    category: item.category,
    out: item.out,
    width: meta.width,
    height: meta.height,
    bytes: stat.size,
    hasAlpha: Boolean(meta.hasAlpha),
    transparentPct: isSprite ? undefined : undefined,
    semiTransparentPixels: 0
  };
}

async function main() {
  await fs.mkdir(RAW_DIR, { recursive: true });

  const processedBackgrounds = [];
  for (const bg of ASSETS_CONFIG.backgrounds) {
    const srcPath = await resolveRawPath(bg.raw);
    if (srcPath) {
      processedBackgrounds.push(await processBackground(bg, srcPath));
    } else {
      const existing = await inspectExistingProcessed(bg, false);
      if (existing) processedBackgrounds.push(existing);
    }
  }
  const processedSprites = [];
  for (const sp of ASSETS_CONFIG.sprites) {
    const srcPath = await resolveRawPath(sp.raw);
    if (srcPath) {
      processedSprites.push(await processSprite(sp, srcPath));
    } else {
      const existing = await inspectExistingProcessed(sp, true);
      if (existing) processedSprites.push(existing);
    }
  }

  const results = [...processedBackgrounds, ...processedSprites];

  const bgSheet = await buildBackgroundContactSheet(processedBackgrounds);
  const charSheet = await buildCategoryComparisonSheet(
    processedSprites.filter((s) => s.category === 'characters'),
    'inspect-sprites-compare.png',
    280,
    280,
    240,
    240
  );
  const iconSheet = await buildCategoryComparisonSheet(
    processedSprites.filter((s) => s.category === 'icons'),
    'inspect-icons-compare.png',
    160,
    160,
    128,
    128
  );
  const propSheet = await buildCategoryComparisonSheet(
    processedSprites.filter((s) => s.category === 'props'),
    'inspect-props-compare.png',
    256,
    216,
    220,
    180
  );
  const allSheet = await buildAllContactSheet([bgSheet, charSheet, iconSheet, propSheet]);
  const readyCount = await syncAssetManifest();

  console.log('Contact sheets:', { bgSheet, charSheet, iconSheet, propSheet, allSheet });
  console.log(`Synced assetManifest.js: ${readyCount}/25 ready`);

  const totalBytes = results.reduce((sum, r) => sum + r.bytes, 0);
  console.table(
    results.map((r) => ({
      ID: r.id,
      File: r.out,
      Size: `${r.width}x${r.height}`,
      KB: (r.bytes / 1024).toFixed(1),
      Alpha: r.hasAlpha,
      TransparentPct: r.transparentPct !== undefined ? `${r.transparentPct}%` : '-',
      SemiPx: r.semiTransparentPixels
    }))
  );
  console.log(`Total size: ${(totalBytes / 1024).toFixed(1)} KB (${(totalBytes / (1024 * 1024)).toFixed(2)} MB, ${results.length} assets)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
