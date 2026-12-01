# Danh sách Asset & Pixel Art Style Guide — HCM202: The Socialism Quest

> **Mục tiêu:** Mọi hình ảnh trong game được tạo thống nhất bằng AI Image Generator theo cùng một bộ **Art Bible**, tối ưu dung lượng để tải nhanh trên **Cloudflare Pages**, và tổ chức tách biệt trong `public/assets/` để dễ thay thế.

---

## 1. Pixel Art Style Guide (Art Bible)

### 1.1. Quy chuẩn phong cách
- **Phong cách chung:** 32-bit Retro RPG Pixel Art (cảm hứng từ SNES / GBA RPG cổ điển: *Chrono Trigger*, *Sea of Stars*, *Octopath-style pixel*).
- **Góc nhìn:**
  - *World Map:* Top-down / Isometric nhẹ (2.5D pixel map) rõ đường đi nối 5 khu vực.
  - *Background các màn chơi:* Side-view / Three-quarter RPG backdrop có khoảng trống tối ở giữa/dưới để chừa không gian cho khung câu hỏi.
  - *Nhân vật & Boss:* Front-facing hoặc 3/4 RPG battle sprite, nền trong suốt (transparent PNG).
  - *Icon & Vật phẩm:* 16-bit RPG inventory icon sắc nét, viền tối đậm (`#1b1429`) để nổi bật trên nền tối.
- **Quy tắc hiển thị:** Trong CSS và Phaser luôn bật `pixelArt: true` / `image-rendering: pixelated` để ảnh giữ nguyên cạnh pixel sắc nét khi phóng lên màn chiếu `1920×1080`. Không trộn ảnh vector phẳng, ảnh chụp thực tế hay 3D vào cùng khung hình.

### 1.2. Bảng màu chủ đạo (Color Palette)
- **Nền khung RPG & Bóng tối:** `#12101e` (Deep Obsidian), `#1e1b33` (Night Slate), `#2d284d` (Shadow Indigo)
- **Viền khung & Điểm nhấn trang trọng:** `#f5c451` (Warm Gold), `#d9902b` (Antique Amber), `#f8f1dc` (Parchment Cream)
- **Nhấn bản sắc & Nhiệt huyết:** `#d9383a` (Crimson Banner), `#ef6c35` (Sunrise Ember)
- **Thiên nhiên & Hy vọng:** `#3ba86b` (Emerald Meadow), `#4cc9f0` (Sky Crystal)

### 1.3. Ngân sách dung lượng & Tối ưu
- **Tổng ngân sách toàn bộ `public/assets/`:** `< 5 MB` (khuyến nghị `~2.5–3.5 MB`).
- **Background 16:9:** Xuất ở kích thước pixel gốc **`640×360`** (tỷ lệ 16:9 chuẩn, phóng x2 thành `1280×720` và x3 thành `1920×1080` cực kỳ sắc nét và nhẹ; dung lượng mỗi ảnh `80–180 KB` dạng WebP/PNG).
- **Sprites & Icons:** Nền trong suốt `PNG` kích thước gọn (`64×64` cho icon, `128×128` cho nhân vật, `256×256` cho Boss).

---

## 2. Danh sách Asset chi tiết

### 2.1. Backgrounds (7 ảnh — tỷ lệ 16:9, `640×360`, `.webp` hoặc `.png`)
| Mã | Đường dẫn lưu file | Mô tả nội dung | Nơi sử dụng | Ưu tiên |
| :--- | :--- | :--- | :--- | :--- |
| `BG-01` | `public/assets/backgrounds/bg-menu-village.webp` | Ngôi làng pixel art ấm áp lúc bình minh, cổng gỗ, cờ đỏ sao vàng tung bay xa xa, đồi xanh | Main Menu & Setup | Bắt buộc |
| `BG-02` | `public/assets/backgrounds/bg-world-map.webp` | Bản đồ thế giới 5 vùng nối nhau bằng con đường đá: Làng cổ → Đèo hành trình → Đền 4 cột → Thành phố tương lai → Đỉnh núi pháo đài | World Map | Bắt buộc |
| `BG-03` | `public/assets/backgrounds/bg-phase1-origin.webp` | Quảng trường ngôi làng khởi nguồn, cây đa cổ thụ, ánh sáng ấm áp | Phase 01 (Q1–Q5) | Bắt buộc |
| `BG-04` | `public/assets/backgrounds/bg-phase2-journey.webp` | Con đường núi vượt đèo và cầu đá lịch sử hướng về ánh bình minh | Phase 02 (Q6–Q10) | Bắt buộc |
| `BG-05` | `public/assets/backgrounds/bg-phase3-pillars.webp` | Đại sảnh kiến trúc cổ điển gồm 4 gian vòm tượng trưng 4 trụ cột | Phase 03 (Q11–Q15) | Bắt buộc |
| `BG-06` | `public/assets/backgrounds/bg-phase4-city.webp` | Nền quy hoạch thành phố tương lai có các ô đất chờ xây công trình | Phase 04 (Q16–Q20) | Bắt buộc |
| `BG-07` | `public/assets/backgrounds/bg-phase5-boss.webp` | Đỉnh đài đá tối kịch tính với ánh sáng rạng đông phía chân trời | Phase 05 Boss Battle | Bắt buộc |

### 2.2. Characters & Boss (3 sprites — nền trong suốt `.png`)
| Mã | Đường dẫn lưu file | Kích thước | Mô tả nội dung | Nơi sử dụng | Ưu tiên |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `CHR-01` | `public/assets/characters/npc-guide.png` | `128×128` | Nhân vật hướng dẫn (Hiền giả / Học giả trẻ cầm sách tri thức, nét thân thiện RPG) | Khung câu hỏi, Main Menu, Intro Phase | Bắt buộc |
| `CHR-02` | `public/assets/characters/hero-explorer.png` | `96×96` | Nhân vật đại diện đoàn thám hiểm đeo ba lô, cầm ngọn đuốc dẫn đường | Di chuyển trên World Map | Bắt buộc |
| `CHR-03` | `public/assets/characters/boss-barriers.png` | `256×256` | Boss RPG đại diện các rào cản (*Quan liêu, Tham nhũng, Lãng phí, Chủ nghĩa cá nhân*): khối bóng tối mặc giáp nặng vây quanh bởi giấy tờ hỗn loạn và đồng tiền tham lam | Phase 05 (`BossScene`) | Bắt buộc |

### 2.3. Icons & Vật phẩm hỗ trợ (9 icons — `64×64`, nền trong suốt `.png`)
| Mã | Đường dẫn lưu file | Mô tả nội dung | Nơi sử dụng | Ưu tiên |
| :--- | :--- | :--- | :--- | :--- |
| `ICN-01` | `public/assets/icons/item-scroll.png` | Cuộn giấy tri thức cổ phát sáng vàng (`Knowledge Scroll`) | HUD & Host Panel | Bắt buộc |
| `ICN-02` | `public/assets/icons/item-shield.png` | Khiên bảo vệ viền vàng ngọc (`Protection Shield`) | HUD & Host Panel | Bắt buộc |
| `ICN-03` | `public/assets/icons/item-crystal.png` | Đồng hồ cát / tinh thể thời gian xanh lam (`Time Crystal`) | HUD & Host Panel | Bắt buộc |
| `ICN-04` | `public/assets/icons/item-coin.png` | Đồng xu vàng lấp lánh biểu tượng x2 (`Bonus Coin`) | HUD & Host Panel | Bắt buộc |
| `ICN-05` | `public/assets/icons/heart-full.png` | Trái tim đỏ pixel (mạng còn) | Bảng điểm các đội | Bắt buộc |
| `ICN-06` | `public/assets/icons/heart-empty.png` | Trái tim xám rỗng (mạng đã mất) | Bảng điểm các đội | Bắt buộc |
| `ICN-07` | `public/assets/icons/map-lock.png` | Ổ khóa đồng cổ điển | World Map vùng chưa mở | Bắt buộc |
| `ICN-08` | `public/assets/icons/trophy-gold.png` | Cúp vàng RPG pixel | Result Screen | Bắt buộc |
| `ICN-09` | `public/assets/icons/map-fragment.png` | Mảnh bản đồ cổ phát sáng | Phase 02 HUD | Bắt buộc |

### 2.4. Props cơ chế đặc biệt từng Phase (`.png`, nền trong suốt)
| Mã | Đường dẫn lưu file | Kích thước | Mô tả nội dung | Nơi sử dụng | Ưu tiên |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PRP-01` | `public/assets/props/village-gate.png` | `192×192` | Cổng làng đá cổ (trạng thái đóng / phát sáng mở khóa) | Phase 01 | Bắt buộc |
| `PRP-02` | `public/assets/props/map-pieces.png` | `256×128` (4 mảnh `64×64` hoặc tách 4 file) | 4 mảnh bản đồ ghép lại thành bản đồ hoàn chỉnh | Phase 02 | Bắt buộc |
| `PRP-03` | `public/assets/props/city-school.png` | `128×128` | Công trình Trường học pixel ấm áp | Phase 04 | Bắt buộc |
| `PRP-04` | `public/assets/props/city-hospital.png` | `128×128` | Công trình Bệnh viện pixel | Phase 04 | Bắt buộc |
| `PRP-05` | `public/assets/props/city-housing.png` | `128×128` | Khu dân cư xanh sạch đẹp | Phase 04 | Bắt buộc |
| `PRP-06` | `public/assets/props/city-community.png` | `128×128` | Nhà văn hóa / không gian cộng đồng | Phase 04 | Bắt buộc |

> *Lưu ý Phase 03:* 4 căn phòng trụ cột có thể dựng trực tiếp bằng lớp ánh sáng/hào quang trên nền `bg-phase3-pillars.webp` kết hợp icon trụ cột vẽ pixel để đồng bộ hoàn hảo với kiến trúc nền.

### 2.5. Âm thanh (`AudioEngine` Web Audio + thư mục thay thế tùy chọn)
Mặc định dùng **Web Audio API 8-bit Synthesizer** (0KB, không cần tải file ngoài, chạy offline hoàn toàn):
- **BGM (4 bản):** `bgm-menu-map`, `bgm-question`, `bgm-boss`, `bgm-victory`.
- **SFX (9 hiệu ứng):** `click`, `timer-tick`, `time-up`, `correct`, `wrong`, `item-use`, `boss-hit`, `phase-unlock`, `confetti`.
- Thư mục `public/assets/audio/` vẫn được chuẩn bị sẵn nếu về sau muốn thay bất kỳ bản nhạc/SFX nào bằng file `.ogg`/`.mp3`.

---

## 3. Master Prompt Template cho AI Image Generator

Khi tạo toàn bộ asset ở Giai đoạn 4, giữ nguyên **Style Lock** dưới đây cho mọi prompt để đảm bảo 100% đồng nhất nét pixel, ánh sáng và bảng màu:

- **Style Lock (Prefix/Suffix chung):**
  > `32-bit retro SNES RPG pixel art style, crisp clean pixel grid, cohesive warm gold and deep indigo palette, rich atmospheric shading, no anti-aliasing, no blur, no modern 3D, no text or watermarks`
- **Cho Sprite / Icon nền trong suốt:**
  > `isolated single game asset on solid flat pure magenta/white background for clean cutout, strong dark #1b1429 pixel outline, centered`
- **Cho Background 16:9:**
  > `16:9 widescreen RPG scene background, clear lower-center darker composition area for UI dialogue box readability, scenic pixel art`

### Ví dụ nhanh cách ghép prompt
- **BG-01 (Menu Village):** *"Peaceful Vietnamese-inspired retro RPG starter village at sunrise, stone gate, wooden houses, green hills, distant crimson banner, `[Style Lock]`, `[Background 16:9]`"*
- **CHR-03 (Boss):** *"Menacing RPG pixel art boss monster representing bureaucracy and greed, shadowy armored golem surrounded by swirling red-ink scrolls and dark golden chains, `[Style Lock]`, `[Sprite cutout]`"*
- **ICN-01 (Knowledge Scroll):** *"16-bit RPG inventory icon of a glowing golden ancient knowledge scroll tied with red ribbon, `[Style Lock]`, `[Sprite cutout]`"*
