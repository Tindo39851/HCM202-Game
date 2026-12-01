# HCM202: The Socialism Quest

Trò chơi giáo dục tương tác trên lớp học môn **Tư tưởng Hồ Chí Minh (HCM202)** theo phong cách **Historical Vietnamese Pixel Art RPG** (Phaser 3 + Vanilla JS + Vite 6), thiết kế chạy 100% ở phía trình duyệt (Static SPA, không cần backend hay database) và tối ưu để deploy miễn phí lên **Cloudflare Pages**.

---

## 1. Tính năng nổi bật

- **5 Phase × 5 câu = 25 câu hỏi + 3 câu Tie-breaker (`TB-1..TB-3`):**
  - **Phase 01–03 (`Q1–Q15`) & Tie-breaker (`TB-1..TB-3`):** Bám sát nguyên văn câu hỏi thuyết trình từ **Giáo trình Tư tưởng Hồ Chí Minh (HCM202, trang 53–57)** ở định dạng trắc nghiệm 4 phương án A/B/C/D kèm giải thích trích trang.
  - **Phase 04 (`Q16–Q20`):** Câu hỏi vận dụng thực tiễn & thử thách sắp xếp 6 thẻ (`Arrange Order`) mở khóa 4 công trình thành phố (*Trường học, Bệnh viện, Khu dân cư, Trung tâm cộng đồng*).
  - **Phase 05 (`Q21–Q25`):** Đấu **Boss** (*Quan liêu, Tham nhũng, Lãng phí, Chủ nghĩa cá nhân*) với cơ chế **Boss HP**, thang chấm lập luận **Rubric** (`100% / 75% / 50% / 0%`) và đồng hồ thuyết trình **30 giây** cho từng đội ở `Q25`.
- **Mô hình 2 màn hình Authoritative Host Controller:**
  - `/game` (hoặc `/`): Màn chiếu 16:9 (`1280×720` / `1920×1080`) cho cả lớp theo dõi câu hỏi, đồng hồ, hiệu ứng RPG và bảng điểm.
  - `/host`: Bảng điều khiển MC riêng cho giảng viên/người dẫn (không nạp bundle Phaser), đồng bộ tức thì với `/game` qua `BroadcastChannel` + `LocalStorage`.
  - **Phím `H` trên `/game`:** Mở nhanh **Host Drawer** dự phòng khi chỉ dùng một màn hình.
  - **An toàn thuyết trình:** Hỗ trợ *Continue Quest*, khôi phục đầy đủ sau khi F5, đổi tên đội giữ nguyên điểm, xác nhận Reset, và *Host Override* mở khóa Phase khi cần giữ nhịp giờ học.
- **25/25 Pixel Art Assets + Âm thanh 8-bit Offline:**
  - Toàn bộ 25 asset (`7` nền 16:9, `3` nhân vật/Boss, `9` icon HUD/vật phẩm, `6` prop đặc trưng) đồng bộ nét pixel Việt Nam, tổng dung lượng `504.7 KB` (`0.49 MB`, ngân sách `< 5 MB`).
  - `AudioEngine` tổng hợp nhạc nền 8-bit (4 bản BGM) và 9 hiệu ứng âm thanh bằng **Web Audio API**, chạy offline hoàn toàn không cần tải thêm file nhạc.

---

## 2. Yêu cầu môi trường & Lệnh chạy Local

- **Node.js** `>= 20` và **npm**.

```bash
# 1. Cài đặt dependencies
npm install

# 2. Chạy server development (có Dev Tools bật trên /host để test nhanh Q1–Q25)
npm run dev

# 3. Chạy toàn bộ unit & integration tests (Stage 2.1 + Stage 3 + Stage 4)
npm run test:core

# 4. Build bản production ra thư mục dist/
npm run build

# 5. Chạy thử bản build production (port 4173, đã tắt DEV TOOLS)
npm run preview
```

> **Pipeline xử lý ảnh Pixel Art (tùy chọn khi thay asset trong `assets-raw/`):**
> ```bash
> node scripts/process-assets.mjs
> ```

---

## 3. Phân biệt cấu hình Dev và Production

| Biến môi trường | `.env.development` (`npm run dev`) | `.env.production` (`npm run build`) | Ý nghĩa |
|---|---|---|---|
| `VITE_APP_ENV` | `development` | `production` | Định danh môi trường chạy |
| `VITE_ENABLE_DEBUG_TOOLS` | `true` | `false` | Ẩn thanh `DEV TOOLS (Q1..Q25 / Ép hết giờ)` khỏi bản thuyết trình production |
| `VITE_LOG_SYNC_EVENTS` | `false` | `false` | Bật/tắt log sự kiện đồng bộ ở console |

---

## 4. Hướng dẫn vận hành thuyết trình trên lớp

1. **Chuẩn bị trước giờ chiếu:**
   - Mở trình duyệt ở chế độ toàn màn hình (hoặc `>= 1280×720`) trên **cùng một máy / cùng profile trình duyệt**.
   - Tab 1 (kéo ra máy chiếu): truy cập `<URL>/game`.
   - Tab 2 (giữ trên laptop MC): truy cập `<URL>/host`.
2. **Thiết lập đội chơi:**
   - Chọn `3–5` đội và đặt tên từng đội, hoặc dùng nút *Khởi tạo nhanh 4 đội mặc định*.
3. **Điều hành từng câu hỏi:**
   - Các đội thảo luận và **giơ bảng A/B/C/D** (hoặc trình bày miệng với câu Rubric).
   - MC bấm **▶ Bắt đầu đếm giờ** trên `/host`, tích chọn phương án cho từng đội (kèm `≤5s` hoặc vật phẩm `Scroll / Shield / Crystal / Coin` nếu đội kích hoạt).
   - Bấm **✔ Khóa giờ & Công bố đáp án** để chốt điểm, trừ mạng (nếu là câu Boss) và hiện giải thích trên màn chiếu.
   - Nếu nhỡ bấm F5 trình duyệt, trạng thái và điểm số tự động khôi phục từ `LocalStorage`.
4. **Dùng dự phòng 1 màn hình:** Nhấn phím **`H`** trên `/game` để trượt mở/đóng bảng MC ngay tại chỗ.

---

## 5. Hướng dẫn Deploy lên Cloudflare Pages

Dự án là **Static SPA**, đã cấu hình sẵn [public/_redirects](public/_redirects) (`/* /index.html 200`) để truy cập trực tiếp `/`, `/game`, `/host` hoặc bấm F5 không bị lỗi 404.

### Cách 1: Kết nối GitHub trên Cloudflare Dashboard *(Khuyến nghị — tự động deploy khi push `main`)*
1. Đăng nhập Cloudflare Dashboard → **Workers & Pages** → **Create** → tab **Pages** → **Connect to Git**.
2. Chọn repository **`Tindo39851/HCM202-Game`**, nhánh production **`main`**.
3. Điền cấu hình build:
   - **Framework preset:** `Vite` (hoặc `None`)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Nhấn **Save and Deploy**. Cloudflare sẽ build ra `dist/` (tự động dùng `.env.production` và copy `public/_redirects` vào `dist/_redirects`).

### Cách 2: Deploy trực tiếp bằng Wrangler CLI từ máy
```bash
npm run test:core
npm run build
npx wrangler pages deploy dist --project-name hcm202-socialism-quest
```

### Checklist kiểm tra sau khi Deploy
- Truy cập trực tiếp `<url-pages>/`, `<url-pages>/game`, `<url-pages>/host` và nhấn **F5** ở mỗi trang → đều tải bình thường, **không 404**.
- Mở `/host` kiểm tra thanh `DEV TOOLS` **không hiển thị** (xác nhận đang chạy bản production).
- Kiểm tra DevTools Console & Network: `0` lỗi JS, `0` HTTP 404 asset.
