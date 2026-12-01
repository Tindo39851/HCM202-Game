# Game Design Document (GDD) — HCM202: The Socialism Quest

> **Phiên bản:** 1.0 (Giai đoạn 1 — Tài liệu thiết kế chuẩn)  
> **Thể loại:** 2D RPG Pixel Art giáo dục tương tác trên lớp học  
> **Chủ đề:** Tư tưởng Hồ Chí Minh về chủ nghĩa xã hội (bám sát dàn ý 9 slide đã cung cấp trong cuộc trò chuyện)

---

## 1. Tổng quan sản phẩm

| Hạng mục | Thông số chuẩn |
| :--- | :--- |
| **Tên game** | HCM202: The Socialism Quest |
| **Phong cách đồ họa** | 2D Pixel Art (32-bit retro RPG, có bản đồ thế giới, các màn chơi, hiệu ứng chiến thắng/thất bại, nhân vật hướng dẫn, hệ thống tiến trình) |
| **Chế độ chơi** | Classroom — Chia lớp thành **3–5 đội** (mặc định **4 đội**) |
| **Cấu trúc nội dung** | **05 Phase** — **25 thử thách** chính + ngân hàng câu hỏi phụ (Tie-breaker) |
| **Thời lượng mục tiêu** | **12–15 phút** cho một lượt chơi hoàn chỉnh trên lớp |
| **Thiết bị vận hành** | **01 laptop** của nhóm thuyết trình/MC + **01 máy chiếu** (hoặc màn hình Extend). Sinh viên **không cần dùng điện thoại** |
| **Tỷ lệ khung hình** | **16:9** (chuẩn nội bộ `1280×720`, hiển thị sắc nét trên `1920×1080`) |
| **Ngôn ngữ** | Tiếng Việt |
| **Triển khai** | Chạy hoàn toàn trên trình duyệt (Static Web App trên **Cloudflare Pages**, không cần Backend/Database) |

### Mục tiêu trải nghiệm
Game không phải là một bài trắc nghiệm đổi màu giao diện, mà là một **vòng lặp RPG tương tác tập thể**:
**Khám phá khu vực → Nhận thử thách → Các đội thảo luận → MC khóa thời gian & đội giơ bảng → Host nhập kết quả → Hiệu ứng thưởng/phạt & cập nhật thế giới → Mở khóa khu vực mới.**

---

## 2. Vòng lặp gameplay & Phân bổ thời lượng trên lớp (12–15 phút)

### 2.1. Vòng lặp vận hành một lượt thử thách
1. **Nhận thử thách:** Màn chiếu (`/game`) hiển thị câu hỏi, minh họa và nhân vật hướng dẫn; đồng hồ bắt đầu đếm ngược khi MC bấm **Bắt đầu câu hỏi** trên `/host` (hoặc Host Drawer phím `H`).
2. **Thảo luận & dùng vật phẩm:** Các đội thảo luận theo nhóm. Nếu đội muốn dùng vật phẩm (`Knowledge Scroll`, `Protection Shield`, `Time Crystal`, `Bonus Coin`), đội giơ tín hiệu trước khi khóa giờ và MC kích hoạt vật phẩm cho đội đó.
3. **Khóa thời gian & giơ bảng:** Khi hết giờ hoặc các đội đã sẵn sàng, MC khóa đồng hồ; các đội giơ bảng đáp án `A/B/C/D` hoặc bảng viết nhỏ (hoặc cử đại diện trả lời với câu tình huống/Boss).
4. **Chấm điểm trên Host Mode:** Người điều khiển nhập lựa chọn / mức đánh giá của từng đội trên `/host`.
5. **Hiệu ứng & phản hồi:** Màn chiếu công bố đáp án đúng + giải thích ngắn, phát hiệu ứng âm thanh và hình ảnh (tăng điểm, khiên chặn, Boss mất HP, rung màn hình nếu sai, mở khóa tiến trình Phase).
6. **Chuyển tiếp:** Khi hoàn thành câu 5 của mỗi Phase, khu vực hiện tại hoàn tất cơ chế đặc biệt và mở khóa vùng tiếp theo trên World Map.

### 2.2. Phân bổ thời lượng khuyến nghị (tổng ~13–14 phút)
| Giai đoạn | Thời lượng dự kiến | Ghi chú vận hành |
| :--- | :--- | :--- |
| Mở đầu, chia đội & phổ biến nhanh luật | 1.5 phút | Thiết lập 3–5 đội trên Main Menu / Host |
| Phase 01 – The Origin (Q1–Q5) | 2.0 phút | Khởi động nhịp nhanh, làm quen luật chơi |
| Phase 02 – The Journey (Q6–Q10) | 2.5 phút | Thu thập đủ 4 mảnh bản đồ |
| Phase 03 – Four Pillars (Q11–Q15) | 2.5 phút | Thắp sáng 4 căn phòng đặc trưng |
| Phase 04 – Build the Future (Q16–Q20) | 2.5 phút | Mở khóa công trình thành phố + tình huống sinh viên |
| Phase 05 – The Final Challenge (Q21–Q25) | 3.0 phút | Boss Battle + câu hỏi phản biện & Q25 (tối đa 30s/đội) |
| Tổng kết, trao danh hiệu (+ Tie-breaker nếu hòa) | 1.0 phút | Vinh danh đội vô địch trên Result Screen |

---

## 3. Luật chơi, Điểm số, Mạng & Vật phẩm

### 3.1. Luật chơi cốt lõi
- Mỗi đội khởi đầu với **3 mạng (❤️)** và **0 điểm**.
- Mỗi Phase gồm **5 thử thách** (tổng 25 thử thách).
- **Quy ước mất mạng (❤️) khi trả lời sai:**
  - Để giữ nhịp học tập tích cực và tránh đội mất sạch mạng ngay đầu game, cơ chế mất mạng áp dụng cho **các thử thách quy định**: **câu Boss cuối mỗi Phase (Q5, Q10, Q15, Q20)** và **toàn bộ Phase 05 – Boss Battle (Q21–Q25)**.
  - Các câu còn lại khi trả lời sai chỉ **không được cộng điểm** (không trừ điểm, không mất mạng).
- **Không loại đội khi hết mạng:** Nếu một đội về `0 ❤️`, đội vẫn tiếp tục tham gia trả lời, ghi điểm và có cơ hội lội ngược dòng đến hết Phase 05. Mạng là chỉ số phụ để tạo kịch tính và xét danh hiệu cuối game.
- **Mở khóa khu vực:** Sau mỗi Phase, game hiển thị tổng kết Phase và mở khóa khu vực tiếp theo trên World Map.

### 3.2. Hệ thống tính điểm
| Hành động | Điểm thưởng | Ghi chú |
| :--- | :--- | :--- |
| Trả lời đúng **Câu hỏi thường** (MC / True-False cơ bản) | **+100** | — |
| Trả lời đúng **Câu hỏi khó** (Lý luận / vận dụng MC nâng cao) | **+150** | — |
| Hoàn thành **Ghép nối (Matching)** chính xác | **+200** | Đúng toàn bộ các cặp |
| Hoàn thành **Sắp xếp (Arrange Order)** đúng toàn bộ | **+200** | Đúng toàn bộ trình tự |
| Hoàn thành **Tình huống / Boss cuối Phase** (Q5, Q10, Q15, Q20) & câu mở Phase 5 | **+250** | Q21, Q24, Q25 chấm theo thang lập luận |
| **Bonus tốc độ** (trả lời đúng trong **5 giây đầu**) | **+50 bonus** | **Không áp dụng** nếu đội có dùng `Knowledge Scroll` trong câu đó |
| Dùng **Bonus Coin** và trả lời đúng | **x2 tổng điểm câu** | Nhân đôi điểm cơ bản (và bonus tốc độ nếu đạt) của câu hiện tại |
| Trả lời sai | **0** | Không trừ điểm; mất 1 ❤️ nếu là câu quy định mất mạng và không có Shield |

#### Thang chấm theo lập luận (cho câu mở / phản biện: Q21, Q24, Q25 và các tình huống thảo luận)
Không chấm máy móc như trắc nghiệm một đáp án; Host (MC/giảng viên) chọn mức đánh giá dựa trên tiêu chí hiển thị trên `/host`:
- **Xuất sắc (100% điểm câu):** Lập luận chặt chẽ, nêu đúng trọng tâm tư tưởng/nội dung bài và liên hệ thực tiễn rõ ràng.
- **Tốt (75% điểm câu):** Đúng hướng, nêu được ý chính nhưng lập luận hoặc ví dụ chưa thật sâu.
- **Đạt (50% điểm câu):** Nắm được tinh thần chung nhưng còn chung chung hoặc thiếu ý quan trọng.
- **Chưa đạt (0%):** Lạc hướng, mâu thuẫn với nội dung bài hoặc không trả lời được.

### 3.3. Vật phẩm hỗ trợ (Power-ups)
Mỗi đội sở hữu bộ **4 vật phẩm** trong suốt hành trình; **mỗi loại chỉ được sử dụng tối đa 01 lần trong toàn bộ game**:

| Vật phẩm | Tên hiển thị | Tác dụng trong câu hiện tại | Quy tắc kỹ thuật |
| :--- | :--- | :--- | :--- |
| Cuộn giấy tri thức | **Knowledge Scroll** | Hiện manh mối gợi ý (hoặc loại bỏ 01 phương án sai với câu 4 lựa chọn) | Đội sử dụng sẽ **không được nhận +50 bonus tốc độ** ở câu này |
| Khiên bảo vệ | **Protection Shield** | Bảo vệ đội khỏi mất 1 ❤️ nếu trả lời sai ở câu quy định mất mạng | Hiệu lực cho câu hiện tại; tự động tiêu hao khi kết thúc chấm câu |
| Tinh thể thời gian | **Time Crystal** | Gia hạn thêm **+10 giây** vào đồng hồ đếm ngược hiện tại | Dùng khi đồng hồ đang chạy (cộng chung cho lượt thử thách hiện tại) |
| Đồng xu thưởng | **Bonus Coin** | Nhân đôi (**x2**) số điểm nhận được nếu trả lời đúng ở câu này | Không có tác dụng nếu đội trả lời sai |

### 3.4. Điều kiện thắng/thua & Phân định hòa điểm
- **Xếp hạng cuối cùng:** Dựa trên **Tổng điểm cao nhất** sau Phase 05.
- **Danh hiệu hoàn thành hành trình:** Mọi đội hoàn thành đủ 5 Phase đều nhận chứng nhận hoàn thành hành trình.
- **Hòa điểm ở vị trí dẫn đầu (Tie-breaker):** Nếu có từ 2 đội trở lên bằng điểm cao nhất sau Q25, Host kích hoạt **Câu hỏi phụ (Tie-breaker)** trên màn hình để phân định đội Vô địch.

---

## 4. Thiết kế chi tiết 5 Phase & Cơ chế đặc biệt

### Phase 01 – The Origin (Khởi nguồn CNXH)
- **Nội dung:** Quan niệm Hồ Chí Minh về chủ nghĩa xã hội.
- **Mục tiêu:** Hiểu CNXH là gì và mục tiêu cao nhất hướng đến con người.
- **Phạm vi câu hỏi:** Câu 1 → Câu 5 (100 + 100 + 100 + 200 + 250 = **750 điểm cơ bản tối đa**, trong đó thiết kế theo phân bổ 5 câu có Q4 Matching, Q5 Boss điền khuyết).
- **Cơ chế đặc biệt:** Bối cảnh ngôi làng cổ khởi nguồn có cánh cổng đá phong ấn. Khi vượt qua **Câu 5**, cánh cổng làng phát sáng rực rỡ và mở ra con đường dẫn đến Phase 02.

### Phase 02 – The Journey (Con đường tất yếu)
- **Nội dung:** Tính tất yếu khách quan của quá độ lên CNXH ở Việt Nam.
- **Mục tiêu:** Nhận diện các cơ sở lý luận và thực tiễn.
- **Phạm vi câu hỏi:** Câu 6 → Câu 10.
- **Cơ chế đặc biệt:** **Thu thập 4 mảnh bản đồ**. Sau các mốc vượt câu hỏi trong Phase 02, 4 mảnh bản đồ lần lượt sáng lên và ghép lại ở Q9–Q10; chỉ khi đủ 4 mảnh, cánh cửa sang Phase 03 mới mở.

### Phase 03 – Four Pillars (Bốn trụ cột xã hội)
- **Nội dung:** Bốn đặc trưng cơ bản của CNXH.
- **Mục tiêu:** Phân biệt và ghi nhớ bốn đặc trưng (Chính trị, Kinh tế, Văn hóa – Xã hội, Chủ thể xây dựng).
- **Phạm vi câu hỏi:** Câu 11 → Câu 15.
- **Cơ chế đặc biệt:** **Bốn căn phòng trụ cột**. Mỗi câu trả lời đúng tương ứng sẽ thắp sáng từng căn phòng; khi cả bốn căn phòng cùng tỏa sáng ở Q15, Phase 03 hoàn thành.

### Phase 04 – Build the Future (Xây dựng tương lai)
- **Nội dung:** Biểu hiện xây dựng CNXH ở Việt Nam hiện nay và trách nhiệm sinh viên.
- **Mục tiêu:** Vận dụng kiến thức vào thực tế đời sống và vai trò sinh viên.
- **Phạm vi câu hỏi:** Câu 16 → Câu 20.
- **Cơ chế đặc biệt:** **Kiến thiết thành phố**. Màn chơi hiển thị khu đô thị còn thiếu các công trình (Trường học, Bệnh viện, Khu dân cư, Không gian sinh hoạt cộng đồng). Mỗi thử thách hoàn thành sẽ mở khóa và dựng lên một công trình trên bản đồ thành phố.
  > **Lưu ý sư phạm:** Hiệu ứng xây công trình là hình ảnh minh họa trực quan cho quá trình phát triển xã hội, **không** diễn giải đơn giản rằng một lựa chọn đơn lẻ tự động giải quyết toàn bộ vấn đề xã hội.

### Phase 05 – The Final Challenge (Thử thách cuối cùng — Boss Phase)
- **Nội dung:** Các vấn đề vận dụng, phản biện và liên hệ thực tiễn.
- **Mục tiêu:** Phân tích, lập luận và đưa ra quyết định thực tiễn.
- **Phạm vi câu hỏi:** Câu 21 → Câu 25.
- **Cơ chế đặc biệt (Boss Battle):**
  - Xuất hiện Boss Pixel Art đại diện cho các rào cản: **Quan liêu, Tham nhũng, Lãng phí, Chủ nghĩa cá nhân** với **thanh HP 100%** (mỗi câu có ít nhất 1 đội vượt qua thành công sẽ giáng đòn đánh làm Boss mất 20% HP).
  - Mỗi câu trả lời sai khiến đội mất 1 ❤️ (trừ khi có `Protection Shield`).
  - **Q21 & Q24** là câu vận dụng/phản biện, chấm theo thang lập luận chứ không chấm cứng nhắc một lựa chọn.
  - **Q25 (Final Boss):** Từng đội trình bày một hành động cụ thể của sinh viên trong **tối đa 30 giây** (có đồng hồ đếm 30s riêng cho mỗi lượt đội); MC/giảng viên chấm theo tiêu chí. Khi hoàn thành Q25, Boss về `0% HP`, phát hoạt ảnh chiến thắng và mở Result Screen.

---

## 5. Thiết kế 5 màn hình chính (UI / UX RPG)

Không sử dụng giao diện trắc nghiệm phẳng kiểu Kahoot; toàn bộ giao diện mang phong cách **RPG Pixel Art 16/32-bit** với khung viền cổ điển, bảng trạng thái nhân vật/đội, bản đồ và hiệu ứng chiến đấu.

### 5.1. Main Menu
- Background Pixel Art ngôi làng khởi nguồn sống động.
- Logo **HCM202: The Socialism Quest**.
- Các nút chính: **Start Adventure** (mở màn hình thiết lập 3–5 đội), **Continue Quest** (hiện nếu có tiến trình dở dang trong `LocalStorage`), **How to Play** (hướng dẫn nhanh luật chơi & vật phẩm), **Settings** (âm lượng BGM/SFX, chế độ hiển thị, nút mở nhanh `/host` và phím tắt `H`).

### 5.2. World Map
- Bản đồ thế giới kết nối 5 khu vực tương ứng 5 Phase:
  1. *The Origin*
  2. *The Journey*
  3. *Four Pillars*
  4. *Build the Future*
  5. *The Final Challenge*
- Khu vực đã hoàn thành hiện dấu tích hoàn tất; khu vực hiện tại phát sáng nổi bật; khu vực chưa mở khóa hiển thị biểu tượng ổ khóa.
- Nhân vật đại diện đoàn thám hiểm di chuyển dọc đường đi trên bản đồ khi mở khóa khu vực mới.

### 5.3. Question Challenge
Bố cục chuẩn 16:9 dễ đọc từ cuối giảng đường:
- **Trên cùng:** Tên Phase, số câu (`Câu 03 / 25`), thanh tiến trình Phase & thanh tiến trình đặc biệt (cổng/mảnh bản đồ/căn phòng/công trình).
- **Cột trái:** Bảng điểm, số mạng (❤️) và trạng thái vật phẩm đã dùng/còn lại của từng đội.
- **Trung tâm:** Khung đối thoại RPG chứa nội dung câu hỏi, nhân vật hướng dẫn (NPC Guide) và hình minh họa ngữ cảnh.
- **Phía dưới:** Khu vực phương án `A/B/C/D`, thẻ `Đúng/Sai`, bảng ghép nối `Matching`, thanh sắp xếp `Arrange Order` hoặc gợi ý `Scenario`.
- **Góc phải:** Đồng hồ đếm ngược lớn, chỉ báo vật phẩm đang kích hoạt trong câu (`Time Crystal`, `Knowledge Scroll`, v.v.).

### 5.4. Boss Battle (Phase 05)
- Bối cảnh chiến trường kịch tính với Boss và thanh **Boss HP** nổi bật ở phía trên trung tâm.
- Hiệu ứng đòn đánh ánh sáng và giảm HP khi đội vượt thử thách; rung màn hình nhẹ và cảnh báo khi đội mất mạng.

### 5.5. Result Screen
- Bục vinh quang (Podium) tôn vinh đội Vô địch cùng hiệu ứng pháo hoa pixel.
- Bảng tổng kết cho từng đội: **Tổng điểm**, **Số câu đúng**, **Số ❤️ còn lại**, **Số Phase hoàn thành**.
- **Hệ thống 4 danh hiệu (Titles):**
  - **Knowledge Master:** Đội có tổng điểm cao nhất (hoặc tỷ lệ trả lời đúng cao nhất).
  - **Strategic Thinker:** Đội có điểm cao nhất ở các câu vận dụng / phản biện (Phase 05 & Scenario).
  - **Social Builder:** Đội dùng vật phẩm hỗ trợ hiệu quả hoặc bứt phá tốt ở Phase 03–04.
  - **Perfect Journey:** Đội giữ nguyên vẹn toàn bộ mạng (hoặc hoàn thành đầy đủ cả 5 Phase với phong độ ổn định nhất).
- Nếu đồng điểm hạng nhất: hiển thị nút/thông báo chuyển sang **Tie-breaker Challenge**.

---

## 6. Cơ chế Host Mode (Điều khiển trên lớp)

Để nhóm thuyết trình vận hành mượt với 1 laptop + 1 máy chiếu:
1. **Chế độ Dual-Window (Khuyên dùng khi Extend màn hình):**
   - Máy chiếu mở `/game` (giao diện game sạch sẽ, không lộ đáp án hay nút điều khiển MC).
   - Laptop của MC mở `/host` (giao diện Console quản trò tối ưu thao tác nhanh, thấy trước **đáp án đúng**, **manh mối Knowledge Scroll**, **tiêu chí chấm câu mở**, nút điều khiển **Bắt đầu / Tạm dừng / Khóa giờ / Công bố đáp án / Câu tiếp theo / Chuyển Phase / Kết thúc game**, và bảng nhập đáp án từng đội + kích hoạt vật phẩm + tick `≤5s`).
   - Hai cửa sổ đồng bộ realtime qua `BroadcastChannel` + `LocalStorage` trong cùng trình duyệt.
2. **Chế độ Host Drawer (Dự phòng khi Duplicate 1 màn hình):**
   - Nhấn phím `H` ngay trên màn hình `/game` để trượt mở bảng Host Drawer gọn nhẹ ở cạnh dưới/phải, đủ thao tác điều khiển nhanh mà không phá vỡ bố cục RPG.
