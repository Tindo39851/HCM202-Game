# Kiến trúc thư mục & Modules — HCM202: The Socialism Quest

> **Phiên bản:** 1.0 (Giai đoạn 1)  
> Tài liệu này định nghĩa cấu trúc mã nguồn, trách nhiệm từng module, luồng dữ liệu và quy tắc phụ thuộc cho toàn bộ dự án.

---

## 1. Cấu trúc thư mục dự án

```text
hcm202-the-socialism-quest/
├── docs/                               # Tài liệu thiết kế Giai đoạn 1
│   ├── 01-GDD.md
│   ├── 02-TDD.md
│   ├── 03-ARCHITECTURE.md
│   ├── 04-ROADMAP.md
│   ├── 05-ASSET-LIST.md
│   └── 06-QUESTIONS-BANK.md
│
├── public/
│   ├── _redirects                      # SPA fallback cho Cloudflare Pages: /* /index.html 200
│   ├── favicon.png                     # Icon pixel art trình duyệt
│   └── assets/                         # Toàn bộ Pixel Art đồng bộ theo 05-ASSET-LIST.md
│       ├── backgrounds/                # Menu, World Map, nền Phase 1..5
│       ├── characters/                 # NPC Guide, Explorer, Boss Phase 5
│       ├── icons/                      # 4 vật phẩm, tim, ổ khóa, cúp, mảnh bản đồ
│       ├── props/                      # Cổng làng, 4 mảnh map, 4 phòng, 4 công trình
│       └── audio/                      # (Tùy chọn) file âm thanh thay thế Web Audio synth
│
├── src/
│   ├── main.js                         # Client router (/game, /host, /) + dynamic import()
│   ├── gameApp.js                      # Khởi tạo Phaser 3 + Game Overlay + Host Drawer (phím H)
│   │
│   ├── config/
│   │   ├── constants.js                # Điểm số, luật mất mạng, thông số timer, 1280x720
│   │   └── env.js                      # Đọc VITE_APP_ENV, VITE_ENABLE_DEBUG_TOOLS
│   │
│   ├── state/
│   │   ├── GameStore.js                # Nguồn sự thật duy nhất (State + Actions + Listeners)
│   │   ├── SyncChannel.js              # BroadcastChannel + LocalStorage persistence
│   │   └── AudioEngine.js              # Web Audio 8-bit BGM & SFX
│   │
│   ├── systems/                        # Nghiệp vụ thuần JS (không phụ thuộc Phaser DOM)
│   │   ├── TeamManager.js              # Khởi tạo 3-5 đội, mạng, vật phẩm, tiêu hao vật phẩm
│   │   ├── ScoreManager.js             # Tính điểm, bonus <=5s, Bonus Coin, xếp hạng, 4 danh hiệu
│   │   ├── QuestionManager.js          # Truy vấn 25 câu + Tie-breaker, kiểm tra đáp án
│   │   └── PhaseManager.js             # Điều kiện mở khóa phase, cập nhật tiến trình đặc biệt
│   │
│   ├── data/                           # Dữ liệu tách riêng để người dùng dễ kiểm tra & chỉnh sửa
│   │   ├── phases.js                   # Metadata 5 phase (tên, mô tả, cơ chế đặc biệt)
│   │   ├── phase1.js                   # Câu 1..5
│   │   ├── phase2.js                   # Câu 6..10
│   │   ├── phase3.js                   # Câu 11..15
│   │   ├── phase4.js                   # Câu 16..20
│   │   ├── phase5.js                   # Câu 21..25 (Boss Phase)
│   │   └── tiebreaker.js               # Ngân hàng câu hỏi phụ khi bằng điểm
│   │
│   ├── scenes/                         # Phaser 3 Scenes (chỉ nạp ở /game)
│   │   ├── BootScene.js                # Preload Pixel Art assets + fallback textures
│   │   ├── MainMenuScene.js            # Nền làng pixel + nhân vật hướng dẫn
│   │   ├── WorldMapScene.js            # Bản đồ 5 khu vực, ổ khóa, di chuyển nhân vật
│   │   ├── PhaseScene.js               # Hiệu ứng đặc biệt Phase 1..4 (cổng, mảnh map, 4 phòng, thành phố)
│   │   ├── BossScene.js                # Phase 5: Boss sprite, thanh HP, đòn đánh & rung màn hình
│   │   └── ResultScene.js              # Bục vinh quang, hiệu ứng pháo hoa
│   │
│   ├── ui/                             # HTML/CSS Pixel RPG Overlay trên /game
│   │   ├── OverlayManager.js           # Điều phối DOM overlay theo state.status
│   │   ├── MainMenuUI.js               # Start / Continue / How to Play / Settings / Open Host
│   │   ├── SetupTeamsModal.js          # Chọn 3-5 đội, đặt tên, màu đội
│   │   ├── HudBar.js                   # Thanh Phase, bảng điểm & mạng, đồng hồ, vật phẩm đang bật
│   │   ├── QuestionOverlay.js          # Render MC, T/F, Matching, Arrange Order, Fill-blank, Scenario, Boss
│   │   ├── FeedbackBanner.js           # Công bố đáp án đúng, giải thích, điểm cộng từng đội
│   │   ├── ResultOverlay.js            # Bảng tổng sắp, 4 danh hiệu, nút Tie-breaker
│   │   └── HostDrawer.js               # Bảng Host trượt ra khi nhấn phím H trên /game
│   │
│   ├── host/                           # Giao diện điều khiển MC (/host & dùng chung logic với HostDrawer)
│   │   ├── hostApp.js                  # Entrypoint nhẹ cho /host (không nạp Phaser)
│   │   └── HostPanel.js                # Bảng điều khiển hoàn chỉnh: Timer, Team grading, Items, Phase nav
│   │
│   └── styles/
│       ├── tokens.css                  # Bảng màu Pixel RPG, biến CSS, font scale
│       ├── rpg-ui.css                  # Viền pixel 9-slice/box-shadow, nút bấm, HUD, Overlay 16:9
│       └── host.css                    # Layout tối ưu cho màn hình laptop MC
│
├── .env.development                    # VITE_ENABLE_DEBUG_TOOLS=true
├── .env.production                     # VITE_ENABLE_DEBUG_TOOLS=false
├── index.html                          # Entrypoint duy nhất (kèm Google Fonts hỗ trợ tiếng Việt)
├── package.json
├── vite.config.js
└── README.md
```

---

## 2. Trách nhiệm các nhóm Module

### 2.1. Tầng Dữ liệu (`src/data/`)
- Lưu hoàn toàn dưới dạng JS object thuần, tách theo từng file `phase1.js` … `phase5.js` và `tiebreaker.js`.
- Không chứa logic DOM hay Phaser để người dùng (giảng viên/nhóm thuyết trình) có thể mở trực tiếp sửa câu chữ, đáp án hoặc thời gian mà không ảnh hưởng code game.

### 2.2. Tầng Nghiệp vụ (`src/systems/`)
- **`TeamManager`:** Validate số đội (3–5), tạo state ban đầu (3 ❤️, 4 vật phẩm), kiểm tra và tiêu hao vật phẩm hợp lệ (mỗi loại tối đa 1 lần/đội/toàn game).
- **`ScoreManager`:** Tính điểm theo đúng bảng điểm GDD:
  - Cơ bản (`100` / `150` / `200` / `250`) × mức lập luận (`1`, `0.75`, `0.5`, `0`).
  - Cộng `+50` bonus tốc độ nếu `isFast5s === true` và đội **không** dùng `Knowledge Scroll` ở câu đó.
  - Nhân đôi (`x2`) nếu đội bật `Bonus Coin` và đạt điểm > 0.
  - Tính bảng xếp hạng và xác định chủ nhân 4 danh hiệu (*Knowledge Master*, *Strategic Thinker*, *Social Builder*, *Perfect Journey*), đồng thời phát hiện hòa điểm hạng nhất.
- **`QuestionManager`:** Lấy câu hỏi theo `index`, hỗ trợ loại 1 đáp án sai cho `Knowledge Scroll`, cung cấp dữ liệu `Matching` / `Arrange Order` / `Rubric`.
- **`PhaseManager`:** Quản lý chuyển trạng thái cơ chế đặc biệt từng Phase (mở cổng làng Phase 1, đếm mảnh bản đồ Phase 2, bật đèn 4 phòng Phase 3, mở khóa 4 công trình Phase 4, tính sát thương lên Boss HP Phase 5).

### 2.3. Tầng Trạng thái & Đồng bộ (`src/state/`)
- **`GameStore`:** Quản lý `state` hiện tại, nhận các Action hợp lệ, gọi các `systems/*` để biến đổi state bất biến, tăng `revision`, lưu xuống `LocalStorage` và phát sự kiện tới các subscriber trong tab hiện tại lẫn qua `SyncChannel`.
- **`SyncChannel`:** Đóng gói `BroadcastChannel('hcm202-socialism-quest')` và `LocalStorage` (`hcm202_quest_state_v1`), tự lọc thông điệp từ chính tab gửi và xử lý `SYNC_REQUEST` khi mở `/host` sau `/game`.

### 2.4. Tầng Hiển thị (`/game` và `/host`)
- **Phaser Scenes (`src/scenes/`):** Đăng ký lắng nghe `GameStore` để đồng bộ hình ảnh nền, chuyển Scene mượt theo `state.status` và kích hoạt hoạt ảnh theo `UI_EVENT` (nổ sáng, rung màn hình, đòn đánh Boss).
- **DOM Overlay (`src/ui/`):** Hiển thị câu hỏi, đáp án, tương tác ghép nối / sắp xếp minh họa và HUD ở tỷ lệ 16:9 phía trên Canvas.
- **Host Console (`src/host/HostPanel.js`):** Dùng chung một component điều khiển cho cả trang `/host` độc lập và `HostDrawer` (phím `H`). Trên `/host`, component chạy ở chế độ full-screen cho laptop; trong `HostDrawer`, component thu gọn thành ngăn kéo trượt bên phải/dưới.

---

## 3. Luồng dữ liệu & Đồng bộ (Mermaid)

### 3.1. Kiến trúc luồng dữ liệu tổng thể
```mermaid
flowchart LR
    MC["MC trên Laptop (/host hoặc phím H)"] -->|"Thao tác điều khiển / Chấm điểm"| HostUI["HostPanel.js"]
    HostUI -->|"Gửi HOST_COMMAND"| Store["GameStore + Systems"]
    Store -->|"Lưu bền vững"| LS["LocalStorage (hcm202_quest_state_v1)"]
    Store -->|"Phát STATE_SNAPSHOT + UI_EVENT"| BC["BroadcastChannel"]
    BC -->|"Nhận đồng bộ realtime"| GameStoreCopy["GameStore tại /game"]
    GameStoreCopy -->|"Cập nhật UI câu hỏi & HUD"| DOM["HTML/CSS Pixel Overlay"]
    GameStoreCopy -->|"Đổi Scene & Hiệu ứng"| Phaser["Phaser 3 Scenes"]
    GameStoreCopy -->|"Phát BGM / SFX"| Audio["AudioEngine (Web Audio)"]
```

### 3.2. Chuỗi tương tác một câu hỏi trên lớp
```mermaid
sequenceDiagram
    participant Host as "Màn hình /host (Laptop)"
    participant BC as "BroadcastChannel + LocalStorage"
    participant Game as "Màn hình /game (Máy chiếu)"

    Host->>BC: "HOST_COMMAND: START_TIMER (30s)"
    BC-->>Game: "STATE_SNAPSHOT (timer.running = true)"
    Game->>Game: "Chạy đồng hồ + phát SFX tick 5s cuối"

    Note over Host,Game: "Đội A xin dùng Time Crystal (+10s)"
    Host->>BC: "HOST_COMMAND: USE_ITEM (Team A, crystal)"
    BC-->>Game: "STATE_SNAPSHOT (+10s) + UI_EVENT (item_use)"

    Host->>BC: "HOST_COMMAND: LOCK_AND_SCORE (kết quả 4 đội)"
    BC-->>Game: "STATE_SNAPSHOT (điểm, mạng, tiến trình Phase) + UI_EVENT"
    Game->>Game: "Hiện đáp án + giải thích + hiệu ứng mở cổng/đánh Boss"

    Host->>BC: "HOST_COMMAND: NEXT_QUESTION"
    BC-->>Game: "STATE_SNAPSHOT (chuyển câu hoặc Phase mới)"
```

---

## 4. Quy tắc phụ thuộc giữa các tầng

1. **`src/data/`** là tầng thấp nhất — **không** import bất kỳ file nào từ `systems/`, `state/`, `ui/`, `scenes/` hay `host/`.
2. **`src/systems/`** chỉ import `src/config/` và `src/data/` — không đụng `window`, `document`, `Phaser`, hay `localStorage`, giúp logic tính điểm và luật chơi hoàn toàn tách bạch và dễ kiểm thử.
3. **`src/host/`** **không bao giờ** import `Phaser` hay `src/scenes/` để giữ bundle của `/host` cực nhẹ.
4. **Mọi thay đổi state** bắt buộc đi qua `GameStore` — các `Scene` và `UI` chỉ đọc state và gửi Action, không tự ý sửa trực tiếp biến trạng thái.
