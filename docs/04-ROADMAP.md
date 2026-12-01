# Kế hoạch triển khai theo từng giai đoạn — HCM202: The Socialism Quest

> **Nguyên tắc thực hiện:** Chia thành 5 giai đoạn tuần tự. Mỗi giai đoạn kết thúc phải có **sản phẩm chạy được** và **vượt qua toàn bộ checklist kiểm thử** trước khi chuyển sang giai đoạn tiếp theo. Không làm backend hoặc multiplayer qua Internet trong MVP.

---

## Tổng quan 5 giai đoạn

| Giai đoạn | Tên giai đoạn | Trọng tâm | Trạng thái |
| :--- | :--- | :--- | :--- |
| **Giai đoạn 1** | Phân tích, Kiến trúc & Kế hoạch | Bộ 6 tài liệu chuẩn (GDD, TDD, Kiến trúc, Roadmap, Asset List, 25 câu hỏi) | **Đang hoàn tất** |
| **Giai đoạn 2** | Core Engine & Host Sync (Vertical Slice) | Vite + Phaser 3 + Routing `/game` & `/host` + Drawer `H` + Store/Sync + 1 vòng câu hỏi chạy thông | Chờ duyệt GĐ1 |
| **Giai đoạn 3** | 5 Phases, 25 Challenges & Gameplay Rules | World Map, đủ 25 câu + Tie-breaker, Matching/Arrange/Rubric, 4 vật phẩm, luật mạng & mở khóa | Chưa bắt đầu |
| **Giai đoạn 4** | Pixel Art, Cơ chế đặc biệt, Boss & Âm thanh | Tạo bộ Pixel Art đồng bộ, hiệu ứng đặc trưng 5 Phase, Boss Battle, Result Screen, Web Audio 8-bit | Chưa bắt đầu |
| **Giai đoạn 5** | QA, Kiểm thử 16:9, README & Cloudflare Pages | Kiểm thử edge cases, viết README hướng dẫn deploy, kiểm tra production trên Cloudflare Pages | Chưa bắt đầu |

---

## Chi tiết từng giai đoạn & Tiêu chí nghiệm thu

### Giai đoạn 1 — Phân tích yêu cầu, Thiết kế kiến trúc & Lập kế hoạch
- **Đầu việc:**
  - Chốt GDD, TDD (bao gồm Cloudflare Pages SPA routing & env dev/prod), Kiến trúc thư mục/module, Roadmap, Danh sách Asset + Art Bible, Ngân hàng 25 câu hỏi + 3 câu phụ.
- **Sản phẩm bàn giao:**
  - Thư mục `docs/` chứa đủ 6 file `01-GDD.md` đến `06-QUESTIONS-BANK.md`.
- **Checklist nghiệm thu:**
  - [x] Khớp 100% thiết kế gameplay, điểm số, vật phẩm và 5 phase người dùng yêu cầu.
  - [x] Có phương án rõ ràng cho `/host`, `/game`, Drawer `H`, `BroadcastChannel`, `LocalStorage`, và Cloudflare Pages (`_redirects`, `dist`).
  - [ ] Người dùng rà soát & xác nhận nội dung 25 câu hỏi trong `06-QUESTIONS-BANK.md`.

---

### Giai đoạn 2 — Core Engine, Routing & Host Mode Sync (Vertical Slice)
- **Đầu việc:**
  - Khởi tạo project Vite + Phaser 3, cấu hình `public/_redirects`, `.env.development`, `.env.production`.
  - Xây dựng client router (`/` & `/game` nạp Phaser + Overlay; `/host` chỉ nạp Host Console).
  - Cài đặt `GameStore`, `SyncChannel` (`BroadcastChannel` + `LocalStorage`), `TeamManager`, `ScoreManager`.
  - Xây dựng **Main Menu** (nền placeholder pixel gọn gàng, Start Adventure, Continue, How to Play, Settings) + **SetupTeamsModal** (3–5 đội).
  - Xây dựng **QuestionOverlay** (MC + Timer) + **HostPanel** (cả `/host` và **Host Drawer phím `H`**) chạy thử với câu mẫu Phase 01.
- **Sản phẩm chạy được:**
  - Mở `http://localhost:5173/game` trên tab 1 và `http://localhost:5173/host` trên tab 2; tạo 4 đội, chạy đồng hồ, chấm điểm và thấy cả hai màn hình cập nhật tức thì.
- **Checklist kiểm thử trước khi sang Giai đoạn 3:**
  - [ ] Truy cập `/`, `/game`, `/host` không lỗi console; `/host` không tải bundle Phaser.
  - [ ] Nhấn `H` trên `/game` mở/đóng được Host Drawer dự phòng.
  - [ ] Thao tác Start / Pause / Lock / Reveal / Score trên `/host` phản ánh ngay sang `/game`.
  - [ ] Nhấn `F5` trên cả `/game` và `/host` khôi phục đúng điểm và trạng thái từ `LocalStorage`.
  - [ ] `npm run build` tạo ra `dist/` và `dist/_redirects` không lỗi.

---

### Giai đoạn 3 — Đủ 5 Phase, 25 Thử thách & Luật chơi đầy đủ
- **Đầu việc:**
  - Xây dựng **WorldMapScene** với 5 khu vực (ổ khóa vùng chưa mở, vùng hiện tại phát sáng, nhân vật di chuyển khi mở khóa vùng mới).
  - Nạp đầy đủ `src/data/phase1.js` … `phase5.js` (25 câu) và `tiebreaker.js` (3 câu phụ).
  - Cài đặt toàn bộ các dạng câu hỏi: `Multiple Choice`, `True/False`, `Matching` (Q4, Q9, Q14), `Arrange Order` (Q19), `Fill-in-blank` (Q5), `Scenario / Decision / Boss Open` (Q20–Q25) kèm thang chấm lập luận trên `/host` và đồng hồ 30s riêng cho Q25.
  - Cài đặt **4 vật phẩm hỗ trợ** (`Knowledge Scroll`, `Protection Shield`, `Time Crystal`, `Bonus Coin`) với quy tắc mỗi loại dùng 1 lần/đội và vô hiệu hóa `+50` bonus tốc độ khi dùng `Knowledge Scroll`.
  - Cài đặt quy tắc trừ mạng ở các câu quy định (Q5, Q10, Q15, Q20, Q21–Q25) và đảm bảo đội 0 ❤️ không bị loại.
- **Sản phẩm chạy được:**
  - Phiên bản hoàn chỉnh toàn bộ logic gameplay: chơi xuyên suốt từ Câu 1 đến Câu 25, mở khóa đủ 5 Phase và xem tổng kết.
- **Checklist kiểm thử trước khi sang Giai đoạn 4:**
  - [ ] Test toàn bộ 25 câu và các dạng chơi (MC, T/F, Matching, Arrange Order, Fill-blank, Open/Rubric).
  - [ ] Test đủ 4 vật phẩm: Scroll ẩn đúng phương án/hiện manh mối & chặn bonus 5s; Shield chặn mất mạng; Crystal cộng +10s; Coin x2 điểm khi đúng.
  - [ ] Test trường hợp đội về `0 ❤️` vẫn chơi tiếp được; hết giờ đồng hồ tự dừng; đồng điểm cuối game gọi được Tie-breaker.
  - [ ] Verify cộng điểm thủ công từng câu khớp 100% bảng điểm GDD.

---

### Giai đoạn 4 — Bộ Pixel Art đồng bộ, Cơ chế đặc biệt, Boss Battle & Âm thanh
- **Đầu việc:**
  - Tạo toàn bộ Pixel Art assets bằng AI Image Generator bám sát Style Guide trong `05-ASSET-LIST.md`, đặt đúng vào `public/assets/`, tối ưu dung lượng `< 5 MB`.
  - Tích hợp ảnh nền, nhân vật hướng dẫn (NPC Guide), nhân vật thám hiểm, 4 icon vật phẩm và hiệu ứng Phaser.
  - Hoàn thiện **cơ chế hình ảnh đặc trưng từng Phase** trong `PhaseScene`:
    - Phase 1: Cổng làng phát sáng & mở ra khi vượt Q5.
    - Phase 2: Thu thập đủ 4 mảnh bản đồ mới mở cửa.
    - Phase 3: Thắp sáng dần 4 căn phòng trụ cột.
    - Phase 4: Thành phố mở khóa lần lượt Trường học, Bệnh viện, Khu dân cư, Trung tâm cộng đồng.
  - Hoàn thiện **BossScene** (Phase 5): Boss đại diện *Quan liêu, Tham nhũng, Lãng phí, Chủ nghĩa cá nhân*, thanh HP giảm theo từng câu vượt qua, hiệu ứng đòn đánh & rung màn hình.
  - Hoàn thiện **ResultScene & ResultOverlay**: Podium, bảng tổng sắp, trao 4 danh hiệu (*Knowledge Master*, *Strategic Thinker*, *Social Builder*, *Perfect Journey*), pháo hoa pixel.
  - Hoàn thiện **AudioEngine** (8-bit Web Audio BGM cho Menu/Map/Question/Boss/Victory + 9 SFX) và điều chỉnh âm lượng trong Settings.
- **Sản phẩm chạy được:**
  - Game hoàn chỉnh cả phần nhìn, phần nghe và nhịp RPG trên máy chiếu 16:9.
- **Checklist kiểm thử trước khi sang Giai đoạn 5:**
  - [ ] Toàn bộ ảnh hiển thị sắc nét (`pixelArt: true`, `image-rendering: pixelated`), không 404 asset, tổng dung lượng `public/assets/` đạt chuẩn.
  - [ ] Cơ chế đặc biệt của cả 5 Phase kích hoạt đúng thời điểm và chuyển cảnh mượt.
  - [ ] Âm thanh phát ổn định sau cú click đầu tiên, nút Mute và thanh âm lượng hoạt động đúng.

---

### Giai đoạn 5 — Kiểm thử toàn diện, Tài liệu vận hành & Deploy Cloudflare Pages
- **Đầu việc:**
  - Kiểm thử hiển thị tỷ lệ **16:9** tại các độ phân giải `1280×720`, `1366×768`, `1920×1080` và kiểm tra cỡ chữ trên màn chiếu.
  - Kiểm thử toàn bộ edge cases: bấm nhanh liên tục trên `/host`, mở `/host` sau khi `/game` đã vào Phase 3, F5 đột ngột giữa Boss Battle, Reset New Game xóa sạch tiến trình cũ.
  - Viết `README.md` chi tiết: hướng dẫn cài đặt local, phân biệt dev/prod, đẩy GitHub và deploy **Cloudflare Pages**, kèm hướng dẫn vận hành 2 màn hình `/game` + `/host` trên lớp.
  - Chạy `npm run build` & `npm run preview` xác nhận bản production (debug tools bị tắt).
  - Thực hiện deploy lên Cloudflare Pages (hoặc bàn giao sẵn sàng 100% để người dùng kết nối GitHub -> Cloudflare Pages) và kiểm tra thực tế URL production.
- **Checklist nghiệm thu cuối cùng:**
  - [ ] Truy cập trực tiếp `/`, `/game`, `/host` và F5 trên URL Cloudflare Pages đều hoạt động không lỗi 404.
  - [ ] Đồng bộ `/host` ↔ `/game` hoạt động mượt trên bản production.
  - [ ] Đạt thời lượng chơi thử tổng thể ~12–15 phút, nội dung 25 câu chính xác 100%.
