# HCM202: The Socialism Quest — Tóm tắt Tiến độ Dự án

## 1. Tổng quan dự án
- **Tên dự án:** HCM202: The Socialism Quest
- **Thể loại:** Historical Vietnamese Pixel Art RPG Educational Game (trò chơi giáo dục tương tác trên lớp cho môn HCM202)
- **Định hướng mỹ thuật:** Official Art Bible v2.0 — *Historical Vietnamese Pixel Art RPG* (32-bit SNES/GBA pixel art)
- **Tech Stack:**
  - Phaser 3 (`^3.88.2`) + Vanilla JS + Vite 6 (`^6.2.0`)
  - Static SPA tương thích **Cloudflare Pages** (`public/_redirects`, không backend, không database, không VPS)
  - Dev tooling xử lý ảnh: `sharp` (`^0.35.6` trong `devDependencies` only)

---

## 2. Các phần đã hoàn thành & nghiệm thu

### Giai đoạn 1 — Phân tích, Kiến trúc & Tài liệu (`docs/`)
Hoàn tất 6 tài liệu thiết kế và nội dung học thuật:
- `docs/01-GDD.md` — Game Design Document
- `docs/02-TDD.md` — Technical Design Document
- `docs/03-ARCHITECTURE.md` — Kiến trúc module & đồng bộ
- `docs/04-ROADMAP.md` — Kế hoạch triển khai 5 giai đoạn
- `docs/05-ASSET-LIST.md` — Danh sách 25 asset Pixel Art & ngân sách `< 5 MB`
- `docs/06-QUESTIONS-BANK.md` — Ngân hàng 25 câu hỏi (5 Phase × 5 câu) + 3 câu Tie-breaker

### Giai đoạn 2 & Stage 2.1 — Core Engine, Host Sync & Regression Hardening
- **SPA Routing tách bundle:**
  - `/` và `/game` (`src/gameApp.js`): Nạp Phaser 3 + UI Overlay
  - `/host` (`src/host/hostApp.js`, `src/host/HostPanel.js`): Chỉ nạp Host Console, không tải Phaser bundle
  - Phím `H` trên `/game` (`src/ui/HostDrawer.js`): Host Drawer dự phòng
- **State & Đồng bộ (`/host` ↔ `/game`):**
  - `src/state/GameStore.js` & `src/state/SyncChannel.js` (`BroadcastChannel` + `LocalStorage`) theo mô hình Authoritative Host Controller
  - Hỗ trợ **Continue Quest**, **F5 recovery**, **xác nhận Reset**, và **bảo toàn điểm khi đổi tên đội**
- **Môi trường & Cloudflare Pages:**
  - `public/_redirects`, `.env.development`, `.env.production` (`VITE_ENABLE_DEBUG_TOOLS=false`, `VITE_LOG_SYNC_EVENTS=false` ở bản production)

### Giai đoạn 3 — World Map & Full 5-Phase Gameplay
- **World Map (`src/scenes/WorldMapScene.js`) & Phase (`src/systems/PhaseManager.js`):**
  - Đủ 5 Phase với trạng thái khóa/mở rõ ràng, hỗ trợ **Host Override** mở khóa có thông báo và ghi nhận vào state
- **Đủ 25 câu hỏi & 3 Tie-breaker:**
  - Dữ liệu: `src/data/phase1.js`, `src/data/phase2.js`, `src/data/phase3.js`, `src/data/phase4.js`, `src/data/phase5.js`, `src/data/phases.js`, `src/data/tiebreaker.js`
  - Các dạng câu hỏi: Multiple Choice, True/False, Matching (Q4, Q9, Q14), Fill-in-blank (Q5), Arrange Order (Q19), Scenario / Open Rubric (Q20–Q25)
  - Thang điểm Rubric (Q21, Q24, Q25): `100% = 250`, `75% = 190`, `50% = 125`, `0% = 0`; giữ `Q21 = +250` và `Q23 = +150`; đồng hồ **30 giây** riêng cho từng đội ở Q25 và chặn cộng điểm hai lần
- **Vật phẩm, Mạng, Boss HP & Tie-breaker:**
  - 4 vật phẩm (`Knowledge Scroll`, `Protection Shield`, `Time Crystal`, `Bonus Coin`) dùng 1 lần/đội
  - Đội về `0 ❤️` vẫn chơi tiếp được; cơ chế **Boss HP** ở Phase 5
  - **Tie-breaker** chỉ kích hoạt khi đồng điểm hạng nhất (`TB-1 → TB-2 → TB-3`, `+100` điểm quyết định, không trừ mạng, không dùng vật phẩm; nếu vẫn hòa sau TB-3 thì đồng hạng nhất)
  - Màn hình Result + **4 danh hiệu cuối game** tính từ dữ liệu thực tế (`1280×720` và `1920×1080`)

### Stage 4.1 v2 — Official Art Bible v2.0 & 5 Asset mẫu (Đã duyệt)
Đã tạo, xử lý bằng Sharp (`nearest-neighbor`, tách nền binary alpha `SemiPx = 0`) và nghiệm thu 5 asset mẫu mang bản sắc lịch sử – văn hóa Việt Nam trong `public/assets/` (tổng **143.5 KB**):
1. `BG-01`: `public/assets/backgrounds/bg-menu-village.webp` (`640×360`, `53.6 KB`)
2. `BG-02`: `public/assets/backgrounds/bg-world-map.webp` (`640×360`, `47.0 KB`)
3. `CHR-01`: `public/assets/characters/npc-guide.png` (`128×128`, `4.1 KB`)
4. `CHR-02`: `public/assets/characters/hero-explorer.png` (`96×96`, `3.2 KB`)
5. `CHR-03`: `public/assets/characters/boss-barriers.png` (`256×256`, `35.6 KB`)

### Pipeline xử lý ảnh (`scripts/process-assets.mjs`)
- Đã nâng cấp sẵn cấu hình cho đủ **25 asset**, hỗ trợ tách nền cả chroma xanh (`#00FF00`) và magenta (`#FF00FF`), sửa resize cho sprite không vuông (`PRP-02`: `256×128`), và tự động xuất contact sheet + bảng so sánh nền tối/sáng vào `assets-raw/` (thư mục `assets-raw/` được ignore khỏi Git).

---

## 3. Cấu trúc thư mục chính

```text
HCM202/
├── docs/                   # 6 tài liệu GDD, TDD, Architecture, Roadmap, Asset List, Question Bank
├── public/
│   ├── _redirects          # SPA fallback cho Cloudflare Pages
│   └── assets/             # Asset đã tối ưu (< 5 MB budget; hiện có 5 asset Stage 4.1 v2)
│       ├── backgrounds/
│       └── characters/
├── scripts/
│   ├── process-assets.mjs  # Pipeline xử lý & kiểm định pixel art bằng Sharp
│   └── test-core.mjs       # Core unit/integration tests (Stage 2.1 + Stage 3)
├── src/
│   ├── config/             # constants.js, env.js
│   ├── data/               # phase1.js..phase5.js, phases.js, tiebreaker.js
│   ├── host/               # hostApp.js, HostPanel.js
│   ├── scenes/             # BootScene, MainMenuScene, WorldMapScene, StageScene, sceneRouter
│   ├── state/              # GameStore.js, SyncChannel.js
│   ├── styles/             # tokens.css, rpg-ui.css, host.css
│   ├── systems/            # PhaseManager, QuestionManager, ScoreManager, TeamManager
│   ├── ui/                 # MainMenuUI, SetupTeamsModal, QuestionOverlay, OverlayManager, HostDrawer
│   └── utils/              # html.js
├── index.html
├── package.json
└── vite.config.js
```

---

## 4. Các công việc còn lại (6 task)

1. **Stage 4.2** *(đang chờ quota model tạo ảnh reset)*: Sinh và xử lý 20 asset còn lại (`BG-03..BG-07`, `ICN-01..ICN-09`, `PRP-01..PRP-06`), giữ tổng `public/assets/ < 5 MB`.
2. **Stage 4.3:** Tích hợp hình ảnh môi trường, nhân vật, icon và cơ chế trực quan đặc trưng cho Phase 1–4 vào Phaser Scenes.
3. **Stage 4.4:** Tích hợp hình ảnh Boss Battle (`BG-07` + `CHR-03`) gắn với Boss HP và hoàn thiện visual màn Result.
4. **Stage 4.5:** Triển khai `AudioEngine` (Web Audio API 8-bit BGM + 9 SFX, tôn trọng autoplay, Mute & Volume).
5. **Stage 4.6:** Kiểm thử hồi quy và responsive (`1280×720`, `1920×1080`) kết thúc Giai đoạn 4.
6. **Giai đoạn 5:** QA toàn diện edge cases, viết `README.md` vận hành & deploy Cloudflare Pages, kiểm tra production build/preview.

---

## 5. Lệnh chạy & kiểm thử

```bash
npm install
npm run dev
npm run test:core
npm run build
npm run preview
```
