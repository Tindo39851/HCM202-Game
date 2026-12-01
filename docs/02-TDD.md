# Technical Design Document (TDD) — HCM202: The Socialism Quest

> **Phiên bản:** 1.0 (Giai đoạn 1)  
> **Mục tiêu kỹ thuật:** Game web 2D Pixel Art mượt trên máy chiếu 16:9, đồng bộ realtime `/host` ↔ `/game` không cần backend, build tĩnh tối ưu cho **Cloudflare Pages (Free)**.

---

## 1. Ngăn xếp công nghệ & Kiến trúc Hybrid

| Thành phần | Công nghệ lựa chọn | Vai trò |
| :--- | :--- | :--- |
| **Game Engine** | **Phaser 3** | Render Canvas 16:9 (`1280×720`), quản lý các Scene (Menu, World Map, Phase Stage, Boss Battle, Result), hoạt ảnh nhân vật, hạt sáng, rung màn hình |
| **UI Overlay & Host Console** | **HTML5 + CSS3 + Vanilla JS (ES6+)** | Hiển thị câu hỏi, đáp án, Matching, Arrange Order, HUD điểm/mạng, đồng hồ, Host Drawer (`H`) và trang `/host` độc lập |
| **Build Tool** | **Vite** | Dev server HMR, tối ưu bundle, dynamic import code-splitting, build ra thư mục `dist/` |
| **Đồng bộ 2 cửa sổ** | **BroadcastChannel API** | Đồng bộ tức thời state và hiệu ứng giữa `/host` và `/game` trong cùng trình duyệt |
| **Lưu trữ bền vững** | **LocalStorage API** | Lưu tiến trình game, tự động khôi phục khi F5 hoặc mở lại tab |
| **Âm thanh** | **Web Audio API (8-bit Synth)** | Tổng hợp nhạc nền và hiệu ứng âm thanh Chiptune offline, 0KB băng thông, hỗ trợ tùy chọn thay thế bằng file audio |
| **Hosting** | **Cloudflare Pages (Free)** | Triển khai tự động từ GitHub, phục vụ CDN toàn cầu và SPA fallback |

### Tại sao dùng mô hình Hybrid (Phaser 3 + HTML/CSS Pixel Overlay)?
- **Chữ tiếng Việt sắc nét trên máy chiếu:** Văn bản câu hỏi tiếng Việt có dấu, dài và cần bố cục linh hoạt (Matching, Arrange Order, Scenario). Render bằng HTML/CSS giúp chữ không bị răng cưa hay mờ khi scale trên màn chiếu `1920×1080`, đồng thời dễ đảm bảo độ tương phản và kích thước chữ lớn.
- **Phaser 3 giữ trọn chất RPG:** World Map, di chuyển nhân vật, mở cổng làng, ghép mảnh bản đồ, thắp sáng 4 phòng, dựng công trình thành phố và thanh HP Boss đều chạy trên Canvas Phaser với particle và tween mượt mà.
- **Font chữ chuẩn:** Kết hợp `Pixelify Sans` / `VT323` (tiêu đề, số điểm, nhãn RPG) và `Be Vietnam Pro` / `Chakra Petch` (nội dung câu hỏi, đáp án — hỗ trợ đầy đủ dấu tiếng Việt và dễ đọc từ cuối lớp).

---

## 2. Thiết kế Routing & Triển khai Cloudflare Pages

### 2.1. Chiến lược Single-Page Application (SPA) + Code Splitting
Sử dụng **01 entrypoint `index.html`** kèm client-side router đọc `window.location.pathname` và nạp module động bằng `import()`:

| Đường dẫn | Module được nạp | Đối tượng sử dụng | Đặc điểm |
| :--- | :--- | :--- | :--- |
| `/` | Mặc định mở Game (`/game`) kèm nút mở nhanh cửa sổ `/host` trên Main Menu | Máy chiếu / Người dùng mới | Tiện lợi khi truy cập domain gốc |
| `/game` | `src/gameApp.js` (Phaser 3 + Overlay + AudioEngine + Host Drawer phím `H`) | Máy chiếu / Màn hình Extend | Toàn màn hình RPG 16:9 |
| `/host` | `src/host/hostApp.js` (Chỉ nạp Host Console, **không tải Phaser 3**) | Laptop của MC | Nhẹ, khởi động tức thì, không tốn GPU phụ |

> **Lợi ích code-splitting:** Trình duyệt mở `/host` không cần tải hay khởi tạo thư viện Phaser 3, giúp tab điều khiển của MC phản hồi ngay lập tức và không xung đột WebGL context với tab `/game`.

### 2.2. Cấu hình Cloudflare Pages SPA Fallback
Khi người dùng truy cập trực tiếp `https://<ten-mien>.pages.dev/host` hoặc `.../game` (hoặc nhấn `F5`), Cloudflare Pages cần trả về `index.html` thay vì lỗi `404`.
- Tạo file **`public/_redirects`** (Vite tự động copy vào `dist/_redirects` khi build):
  ```text
  /* /index.html 200
  ```
- Cấu hình trên Cloudflare Pages Dashboard:
  - **Framework preset:** `Vite` (hoặc `None`)
  - **Build command:** `npm run build`
  - **Build output directory:** `dist`
  - **Node.js version (Environment Variable nếu cần):** `NODE_VERSION = 20`

---

## 3. Phân tách môi trường Development và Production

Quản lý qua biến môi trường chuẩn của Vite (`import.meta.env`):

| Biến / Cấu hình | `.env.development` (Local Dev) | `.env.production` (Cloudflare Pages) |
| :--- | :--- | :--- |
| `VITE_APP_ENV` | `development` | `production` |
| `VITE_ENABLE_DEBUG_TOOLS` | `true` | `false` |
| `VITE_LOG_SYNC_EVENTS` | `true` | `false` |
| **Debug Panel / Shortcuts** | Hiển thị nút/phím tắt test nhanh (tạo nhanh 4 đội mẫu, nhảy tới bất kỳ Phase/Câu nào, ép hết giờ, test Boss HP) | **Ẩn hoàn toàn** để tránh MC bấm nhầm khi thuyết trình trên lớp |
| **Source Maps** | Bật | Tắt (giảm dung lượng `dist/`) |

---

## 4. Schema dữ liệu & Lưu trữ LocalStorage

### 4.1. Khóa lưu trữ & Versioning
- **LocalStorage Key:** `hcm202_quest_state_v1`
- **BroadcastChannel Name:** `hcm202-socialism-quest`
- Mỗi state chứa trường `schemaVersion: 1` và `revision: number` (tăng đơn điệu mỗi lần `GameStore` thay đổi). Nếu cấu trúc bản cập nhật mới khác `schemaVersion`, hệ thống tự reset an toàn về mặc định thay vì crash.

### 4.2. Cấu trúc `GameState` chuẩn
```js
{
  schemaVersion: 1,
  revision: 0,
  sessionId: "uuid-or-timestamp",
  status: "MENU", // "MENU" | "SETUP" | "WORLD_MAP" | "PHASE_INTRO" | "QUESTION" | "QUESTION_REVIEW" | "PHASE_COMPLETE" | "RESULT" | "TIE_BREAKER"
  currentPhase: 1, // 1..5
  currentQuestionIndex: 0, // 0..24
  unlockedPhase: 1, // 1..5
  phaseProgress: {
    1: { completedQuestions: [], gateOpened: false },
    2: { completedQuestions: [], mapFragments: 0 }, // 0..4
    3: { completedQuestions: [], litRooms: [false, false, false, false] },
    4: { completedQuestions: [], unlockedBuildings: [] }, // ["school", "hospital", "housing", "community"]
    5: { completedQuestions: [], bossHp: 100, bossMaxHp: 100 }
  },
  timer: {
    duration: 30,
    remaining: 30,
    running: false,
    paused: false,
    lastTickAt: null
  },
  round: {
    questionId: "Q1",
    revealedAnswer: false,
    lockedSubmissions: false,
    usedHints: false,
    eliminatedOptionIndex: null,
    activeItemsByTeam: {}, // { [teamId]: ["shield", "bonusCoin", ...] }
    teamInputs: {} // { [teamId]: { choice, isFast5s, rubricLevel, awardedPoints, lostLife } }
  },
  teams: [
    {
      id: "team-1",
      name: "Đội 1",
      color: "#ef4444",
      score: 0,
      lives: 3,
      maxLives: 3,
      correctCount: 0,
      strategyScore: 0, // Điểm ở các câu vận dụng / phản biện (Phase 4-5)
      items: {
        scroll: true,     // Knowledge Scroll
        shield: true,     // Protection Shield
        crystal: true,    // Time Crystal
        coin: true        // Bonus Coin
      }
    }
  ],
  settings: {
    bgmVolume: 0.4,
    sfxVolume: 0.7,
    muted: false,
    showHintByDefault: false
  }
}
```

### 4.3. Schema mỗi câu hỏi (`QuestionSchema`)
```js
{
  id: "Q1",
  phase: 1,
  orderInPhase: 1,
  type: "multiple_choice", // "multiple_choice" | "true_false" | "matching" | "arrange_order" | "fill_blank" | "scenario" | "decision" | "boss_open"
  difficulty: "normal",    // "normal" (100) | "hard" (150) | "matching" (200) | "arrange" (200) | "boss" (250)
  basePoints: 100,
  timeLimit: 25,           // giây
  loseLifeOnWrong: false,  // true ở Q5, Q10, Q15, Q20 và Q21..Q25
  isOpenEnded: false,      // true với câu dùng thang chấm lập luận
  prompt: "Nội dung câu hỏi...",
  options: ["A...", "B...", "C...", "D..."], // hoặc cấu trúc pairs/items cho matching/arrange
  correctAnswer: 0,        // index hoặc key chuẩn
  explanation: "Giải thích ngắn gọn bám sát tài liệu...",
  knowledgeScroll: {
    eliminateOptionIndex: 2, // dùng cho MC 4 lựa chọn
    clue: "Gợi ý ngắn hiển thị cho các đội..."
  },
  rubricGuide: null        // hướng dẫn chấm 100% / 75% / 50% / 0% cho câu mở/phản biện
}
```

---

## 5. Giao thức đồng bộ Realtime (`BroadcastChannel`)

### 5.1. Nguyên tắc đồng bộ
- **Single Source of Truth:** Mọi hành động thay đổi trạng thái (bắt đầu game, bật đồng hồ, kích hoạt vật phẩm, chấm điểm, chuyển câu, sang phase) đều tạo `STATE_SNAPSHOT` mới, ghi xuống `LocalStorage` và gửi qua `BroadcastChannel`.
- **Transient UI Events:** Các hiệu ứng tức thời (phát SFX, rung màn hình, đòn đánh Boss, hiệu ứng mở cổng) được phát kèm qua `UI_EVENT` để tránh lặp lại khi F5.
- **Khôi phục khi mở tab trễ:** Khi `/host` hoặc `/game` vừa mở lên, tab đó gửi `{ type: "SYNC_REQUEST" }` và đọc ngay bản mới nhất trong `LocalStorage` nếu có.

### 5.2. Bảng thông điệp chuẩn
| Hướng | Message Type | Payload chính | Tác dụng |
| :--- | :--- | :--- | :--- |
| Host ↔ Game | `SYNC_REQUEST` | `{ sender }` | Yêu cầu đồng bộ trạng thái hiện tại |
| Controller → Peer | `STATE_SNAPSHOT` | `{ state, revision }` | Cập nhật toàn bộ state nếu `revision` mới hơn |
| Host → Game | `HOST_COMMAND` | `{ action, payload }` | Yêu cầu thực thi lệnh (`START_GAME`, `START_TIMER`, `PAUSE_TIMER`, `RESUME_TIMER`, `LOCK_ROUND`, `USE_ITEM`, `SUBMIT_SCORES`, `REVEAL_ANSWER`, `NEXT_QUESTION`, `GO_TO_PHASE`, `END_GAME`, `RESET_GAME`, `START_TIEBREAKER`) |
| Game → UI/Scene | `UI_EVENT` | `{ event, data }` | Trigger hiệu ứng (`SFX_CORRECT`, `SFX_WRONG`, `BOSS_HIT`, `SCREEN_SHAKE`, `GATE_OPEN`, `BUILDING_UNLOCK`, `CONFETTI`) |

### 5.3. Điều kiện vận hành trên trình duyệt
- Vì `BroadcastChannel` và `LocalStorage` hoạt động theo **Same-Origin Policy trong cùng một trình duyệt/profile**, khi trình chiếu thực tế:
  - Mở **cửa sổ 1 (`/game`)** kéo sang màn hình máy chiếu (Extend).
  - Mở **cửa sổ 2 (`/host`)** trong **cùng trình duyệt & cùng profile** giữ trên màn laptop.
  - Không mở một cửa sổ ở Chrome thường và cửa sổ kia ở Incognito hoặc trình duyệt khác (ví dụ Edge vs Chrome).

---

## 6. Hệ thống âm thanh (`AudioEngine`)

- Cài đặt bằng **Web Audio API** (không cần tải file MP3/OGG nặng trong bản đầu, chạy offline 100%).
- **Xử lý Autoplay Policy của trình duyệt:** Trình duyệt chặn âm thanh trước khi có tương tác người dùng; `AudioEngine.unlock()` sẽ được gọi ngay ở cú click đầu tiên trên Main Menu (nút *Start Adventure* / *How to Play* / *Settings*).
- **Danh mục âm thanh tối thiểu:**
  - `BGM_MENU_MAP`: Nhịp chiptune phiêu lưu ấm áp.
  - `BGM_BOSS`: Nhịp dồn dập cho Phase 05.
  - `SFX`: `click`, `timer_tick` (5 giây cuối), `time_up`, `correct`, `wrong`, `item_use`, `boss_hit`, `phase_unlock`, `victory`.

---

## 7. Tiêu chuẩn hiển thị 16:9 & Tối ưu tải trang

- **Độ phân giải thiết kế:** Canvas Phaser dùng `Phaser.Scale.FIT`, `Phaser.Scale.CENTER_BOTH`, kích thước logic `1280×720`. Khung DOM Overlay bám chính xác tỷ lệ `16:9` trùng khít Canvas bằng CSS `aspect-ratio: 16 / 9`.
- **Cỡ chữ an toàn trên máy chiếu:**
  - Tiêu đề câu hỏi: tương đương `>= 26px` ở màn `1280×720` (phóng lên `~39px` trên Full HD).
  - Phương án trả lời: tương đương `>= 20px`, khoảng cách rõ ràng, độ tương phản nền tối – chữ sáng cao (`>= 7:1`).
- **Ngân sách tải trang trên Cloudflare Pages:**
  - Tổng toàn bộ asset hình ảnh `< 5 MB` (ưu tiên `WebP` hoặc `PNG` nén tối ưu; pixel art được scale bằng `image-rendering: pixelated` nên ảnh gốc có thể giữ kích thước vừa phải mà vẫn sắc nét).
  - Bật `pixelArt: true` và `antialias: false` trong cấu hình Phaser 3.

---

## 8. Quy trình Deploy & Kiểm thử trên Cloudflare Pages

1. Đẩy mã nguồn lên repository GitHub (`main` branch).
2. Trên **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**:
   - Chọn repo `hcm202-the-socialism-quest`.
   - Build command: `npm run build`
   - Output directory: `dist`
3. Sau khi deploy nhận URL `https://<project>.pages.dev`, kiểm tra bắt buộc 6 điểm:
   - Truy cập trực tiếp `/`, `/game`, `/host` và nhấn `F5` ở mỗi URL (xác nhận `_redirects` không trả 404).
   - Mở `/game` và `/host` ở 2 cửa sổ cùng trình duyệt → tạo 4 đội → thấy cập nhật realtime.
   - Bấm Start, bật đồng hồ, kích hoạt 1 vật phẩm, chấm điểm → kiểm tra âm thanh phát đúng sau tương tác và ảnh Pixel Art hiển thị sắc nét (`pixelated`).
   - F5 lại `/game` → tiến trình khôi phục đúng từ `LocalStorage`.
   - Kiểm tra nút `H` trên `/game` mở/đóng được Host Drawer dự phòng.
   - Kiểm tra không còn bảng Debug Tools ở môi trường production.
