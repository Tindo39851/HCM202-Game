/**
 * Manifest cho 25 Pixel Art asset theo 05-ASSET-LIST.md & Official Art Bible v2.0.
 * Chỉ những asset có `ready: true` mới được Phaser preload và DOM sử dụng để tránh 404.
 * Script `scripts/process-assets.mjs` tự động cập nhật trạng thái `ready` theo file trong `public/assets/`.
 */
export const ASSET_MANIFEST = [
  {
    "id": "BG-01",
    "key": "bg-menu-village",
    "category": "backgrounds",
    "url": "/assets/backgrounds/bg-menu-village.webp",
    "ready": true
  },
  {
    "id": "BG-02",
    "key": "bg-world-map",
    "category": "backgrounds",
    "url": "/assets/backgrounds/bg-world-map.webp",
    "ready": true
  },
  {
    "id": "BG-03",
    "key": "bg-phase1-origin",
    "category": "backgrounds",
    "url": "/assets/backgrounds/bg-phase1-origin.webp",
    "ready": true
  },
  {
    "id": "BG-04",
    "key": "bg-phase2-journey",
    "category": "backgrounds",
    "url": "/assets/backgrounds/bg-phase2-journey.webp",
    "ready": true
  },
  {
    "id": "BG-05",
    "key": "bg-phase3-pillars",
    "category": "backgrounds",
    "url": "/assets/backgrounds/bg-phase3-pillars.webp",
    "ready": true
  },
  {
    "id": "BG-06",
    "key": "bg-phase4-city",
    "category": "backgrounds",
    "url": "/assets/backgrounds/bg-phase4-city.webp",
    "ready": false
  },
  {
    "id": "BG-07",
    "key": "bg-phase5-boss",
    "category": "backgrounds",
    "url": "/assets/backgrounds/bg-phase5-boss.webp",
    "ready": false
  },
  {
    "id": "CHR-01",
    "key": "chr-npc-guide",
    "category": "characters",
    "url": "/assets/characters/npc-guide.png",
    "ready": true
  },
  {
    "id": "CHR-02",
    "key": "chr-hero-explorer",
    "category": "characters",
    "url": "/assets/characters/hero-explorer.png",
    "ready": true
  },
  {
    "id": "CHR-03",
    "key": "chr-boss-barriers",
    "category": "characters",
    "url": "/assets/characters/boss-barriers.png",
    "ready": true
  },
  {
    "id": "ICN-01",
    "key": "icn-scroll",
    "category": "icons",
    "url": "/assets/icons/item-scroll.png",
    "ready": false
  },
  {
    "id": "ICN-02",
    "key": "icn-shield",
    "category": "icons",
    "url": "/assets/icons/item-shield.png",
    "ready": false
  },
  {
    "id": "ICN-03",
    "key": "icn-crystal",
    "category": "icons",
    "url": "/assets/icons/item-crystal.png",
    "ready": false
  },
  {
    "id": "ICN-04",
    "key": "icn-coin",
    "category": "icons",
    "url": "/assets/icons/item-coin.png",
    "ready": false
  },
  {
    "id": "ICN-05",
    "key": "icn-heart-full",
    "category": "icons",
    "url": "/assets/icons/heart-full.png",
    "ready": false
  },
  {
    "id": "ICN-06",
    "key": "icn-heart-empty",
    "category": "icons",
    "url": "/assets/icons/heart-empty.png",
    "ready": false
  },
  {
    "id": "ICN-07",
    "key": "icn-map-lock",
    "category": "icons",
    "url": "/assets/icons/map-lock.png",
    "ready": false
  },
  {
    "id": "ICN-08",
    "key": "icn-trophy-gold",
    "category": "icons",
    "url": "/assets/icons/trophy-gold.png",
    "ready": false
  },
  {
    "id": "ICN-09",
    "key": "icn-map-fragment",
    "category": "icons",
    "url": "/assets/icons/map-fragment.png",
    "ready": false
  },
  {
    "id": "PRP-01",
    "key": "prp-village-gate",
    "category": "props",
    "url": "/assets/props/village-gate.png",
    "ready": false
  },
  {
    "id": "PRP-02",
    "key": "prp-map-pieces",
    "category": "props",
    "url": "/assets/props/map-pieces.png",
    "ready": false
  },
  {
    "id": "PRP-03",
    "key": "prp-city-school",
    "category": "props",
    "url": "/assets/props/city-school.png",
    "ready": false
  },
  {
    "id": "PRP-04",
    "key": "prp-city-hospital",
    "category": "props",
    "url": "/assets/props/city-hospital.png",
    "ready": false
  },
  {
    "id": "PRP-05",
    "key": "prp-city-housing",
    "category": "props",
    "url": "/assets/props/city-housing.png",
    "ready": false
  },
  {
    "id": "PRP-06",
    "key": "prp-city-community",
    "category": "props",
    "url": "/assets/props/city-community.png",
    "ready": false
  }
];

export const ASSET_BY_KEY = Object.fromEntries(ASSET_MANIFEST.map((item) => [item.key, item]));

export function getReadyAssets() {
  return ASSET_MANIFEST.filter((item) => item.ready);
}

export function getAssetUrlIfReady(key) {
  const entry = ASSET_BY_KEY[key];
  return entry?.ready ? entry.url : null;
}
