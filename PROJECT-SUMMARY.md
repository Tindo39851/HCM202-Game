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
Hoàn tất 6 tài liệu thiết kế và cập nhật ngân hàng câu hỏi đồng bộ 100% với mã nguồn:
- `docs/01-GDD.md` — Game Design Document
- `docs/02-TDD.md` — Technical Design Document
- `docs/03-ARCHITECTURE.md` — Kiến trúc module & đồng bộ
- `docs/04-ROADMAP.md` — Kế hoạch triển khai 5 giai đoạn
- `docs/05-ASSET-LIST.md` — Danh sách 25 asset Pixel Art & ngân sách `< 5 MB`
- `docs/06-QUESTIONS-BANK.md` — Ngân hàng 25 câu hỏi + 3 Tie-breaker đồng bộ với runtime (`Q1–Q15` & `TB-1..TB-3` từ giáo trình HCM202 trang 53–57; `Q16–Q25` vận dụng & Rubric)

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
  - Dữ liệu: `src/data/phase1.js` … `src/data/phase5.js`, `src/data/phases.js`, `src/data/tiebreaker.js`
  - Phase 01–03 (`Q1–Q15`) & Tie-breaker (`TB-1..TB-3`): Multiple Choice 4 phương án A/B/C/D bám sát PDF giáo trình trang 53–57
  - Phase 04–05 (`Q16–Q25`): Multiple Choice, True/False, Arrange Order (`Q19`), Scenario/Decision & Open Rubric (`Q20–Q25`)
  - Thang điểm Rubric (`Q21, Q24, Q25`): `100% = 250`, `75% = 190`, `50% = 125`, `0% = 0`; giữ `Q21 = +250` và `Q23 = +150`; đồng hồ **30 giây** riêng cho từng đội ở `Q25` và chặn cộng điểm hai lần
- **Vật phẩm, Mạng, Boss HP & Tie-breaker:**
  - 4 vật phẩm (`Knowledge Scroll`, `Protection Shield`, `Time Crystal`, `Bonus Coin`) dùng 1 lần/đội
  - Đội về `0 ❤️` vẫn chơi tiếp được; cơ chế **Boss HP** ở Phase 5
  - **Tie-breaker** chỉ kích hoạt khi đồng điểm hạng nhất (`TB-1 → TB-2 → TB-3`, `+100` điểm quyết định, không trừ mạng, không dùng vật phẩm)
  - Màn hình Result + **4 danh hiệu cuối game** tính từ dữ liệu thực tế (`1280×720` và `1920×1080`)

### Giai đoạn 4 — Bộ 25/25 Pixel Art Assets, Bố cục Prop, Boss Battle & AudioEngine
- **Stage 4.1–4.2 (25/25 Assets Ready):** Hoàn tất đủ 25 asset trong `public/assets/` (`7` backgrounds `.webp` `640×360`, `3` characters `.png`, `9` icons `.png` `64×64`, `6` props `.png`), tổng dung lượng **`504.7 KB` (`0.49 MB < 5 MB`)**, tách nền binary alpha `SemiPx = 0`, kiểm soát qua `src/config/assetManifest.js`.
- **Stage 4.3–4.4 (Tích hợp Phaser & Cơ chế đặc trưng 5 Phase):** Tích hợp vào `BootScene`, `MainMenuScene`, `WorldMapScene`, `StageScene`, `stageVisualHelpers.js`, `hudIcons.js`; ưu tiên `prp-map-pieces` tại Phase 2 và bố trí `PRP-02` cùng 4 công trình Phase 4 ở vùng an toàn giữa/dưới màn chiếu (đã kiểm chứng cả `1280×720` & `1920×1080`).
- **Stage 4.5 (`src/audio/AudioEngine.js`):** Web Audio API 8-bit Synthesizer (4 bản BGM + 9 SFX, tôn trọng autoplay, Mute & Volume đồng bộ 2 tab).
- **Stage 4.6 (QA & Audit Fix):** Pass `40` kiểm tra Stage 4 (`scripts/test-stage4.mjs`) cùng unit/integration test Stage 2.1–3 (`scripts/test-core.mjs`).

### Giai đoạn 5 — Hoàn thiện Production & Tài liệu Deploy
- Đã bổ sung `README.md` hướng dẫn cài đặt local, vận hành `/game` + `/host` và deploy Cloudflare Pages.
- Bản production build (`dist/`, gồm `dist/_redirects`) đã được kiểm tra qua `vite preview` cho `DEV TOOLS` ẩn, F5 recovery, Reset và `0` lỗi 404/console.

---

## 3. Việc cuối cùng của người dùng

- Kết nối repository GitHub `Tindo39851/HCM202-Game` (`main`) vào **Cloudflare Pages** (hoặc chạy `npx wrangler pages deploy dist --project-name hcm202-socialism-quest`) để xuất bản URL live công khai.

---

## 4. Lệnh chạy & kiểm thử

```bash
npm install
npm run dev
npm run test:core
npm run build
npm run preview
```
