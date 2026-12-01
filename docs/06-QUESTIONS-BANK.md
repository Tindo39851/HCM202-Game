# Ngân hàng 25 câu hỏi & Đáp án — HCM202: The Socialism Quest

> **LƯU Ý KIỂM DUYỆT NỘI DUNG:**
> 1. **Phase 01–03 (`Q1–Q15`) và Tie-breaker (`TB-1..TB-3`)** được lấy nguyên văn từ **PDF câu hỏi thuyết trình (Giáo trình Tư tưởng Hồ Chí Minh — HCM202, trang 53–57)** ở định dạng **Multiple Choice (4 phương án A/B/C/D)** và đồng bộ 100% với mã nguồn `src/data/phase1.js` … `phase3.js` và `src/data/tiebreaker.js`.
> 2. **Phase 04–05 (`Q16–Q25`)** giữ nguyên bộ câu hỏi vận dụng, tình huống, sắp xếp trình tự (`Arrange Order`) và thử thách Boss (`Rubric` / trình bày 30s/đội) trong `src/data/phase4.js` và `src/data/phase5.js`.
> 3. Tài liệu này là bản đối chiếu trực tiếp cho MC/Giảng viên sử dụng khi vận hành `/host` và màn chiếu `/game`.

---

## Quy tắc chung của bộ câu hỏi

| Loại thử thách | Điểm cơ bản | Thời gian chuẩn | Mất 1 ❤️ khi sai? | Ghi chú |
| :--- | :---: | :---: | :---: | :--- |
| **Multiple Choice (Thường / Trọng tâm)** | `+100` | `20–25s` | Không | Cộng `+50` nếu trả lời đúng trong 5s đầu (trừ khi dùng Scroll) |
| **Multiple Choice (Khó)** | `+150` | `25s` | Không | Áp dụng cho Q6, Q12 (`Q21` ở Phase 5 chấm Rubric `+250`) |
| **Multiple Choice (Mốc thưởng nâng cao)** | `+200` | `25s` | Không | Áp dụng cho Q4, Q9 (Mảnh bản đồ thứ 4), Q14 (Nguyên tắc phân phối) |
| **True / False** | `+100` / `+150` | `15s` | Không (trừ Phase 5) | Q18 (`+100`), Q23 (`+150`, thuộc Phase 5 nên sai mất 1 ❤️) |
| **Arrange Order** | `+200` | `35s` | Không | Q19 — Đúng toàn bộ 6 thẻ theo trình tự mới được điểm |
| **Boss / Scenario / Decision** | `+250` | `20–35s` | **Có** | Áp dụng ở Q5, Q10, Q15, Q20 và toàn bộ Phase 5 (Q21–Q25) |

---

## PHASE 01 – THE ORIGIN (Khởi nguồn CNXH)
- **Chủ đề:** Quan niệm Hồ Chí Minh về chủ nghĩa xã hội (Giáo trình HCM202, trang 53).
- **Cơ chế đặc biệt:** Trả lời đúng Q5 → Cổng làng phát sáng và mở khóa Phase 02.

### Câu 1 (Q1) — Multiple Choice
- **Thời gian:** 25 giây | **Điểm:** +100 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Trong các tác phẩm của mình, Hồ Chí Minh tiếp cận khái niệm “chủ nghĩa xã hội” như thế nào?
- **Các phương án:**
  - **A.** Đưa ra một định nghĩa cố định về chủ nghĩa xã hội.
  - **B.** Tiếp cận ở nhiều góc độ khác nhau bằng cách chỉ ra đặc trưng ở một lĩnh vực nào đó của chủ nghĩa xã hội.
  - **C.** Chỉ tiếp cận ở góc độ kinh tế.
  - **D.** Chỉ tiếp cận ở góc độ chính trị.
- **Đáp án đúng:** **B** (`B. Tiếp cận ở nhiều góc độ khác nhau bằng cách chỉ ra đặc trưng ở một lĩnh vực nào đó của chủ nghĩa xã hội.`)
- **Giải thích:** Giáo trình HCM202, trang 53: Hồ Chí Minh không đóng khung một định nghĩa cứng nhắc mà tiếp cận CNXH ở nhiều góc độ, chỉ ra đặc trưng cụ thể trên từng lĩnh vực.
- **Knowledge Scroll:** Loại bỏ phương án **D** (index `3`); gợi ý: *“Hồ Chí Minh nhìn nhận khái niệm này một cách linh hoạt, toàn diện từ nhiều khía cạnh.”*

### Câu 2 (Q2) — Multiple Choice (Trọng tâm)
- **Thời gian:** 20 giây | **Điểm:** +100 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Theo Hồ Chí Minh, chủ nghĩa xã hội trước hết nhằm mục tiêu gì?
- **Các phương án:**
  - **A.** Phát triển khoa học - kỹ thuật.
  - **B.** Phát triển sức sản xuất.
  - **C.** Làm cho nhân dân lao động thoát nạn bần cùng, làm cho mọi người có công ăn việc làm, được ấm no và sống một đời hạnh phúc.
  - **D.** Phát triển công cụ lao động, phương tiện lao động.
- **Đáp án đúng:** **C** (`C. Làm cho nhân dân lao động thoát nạn bần cùng, làm cho mọi người có công ăn việc làm, được ấm no và sống một đời hạnh phúc.`)
- **Giải thích:** Giáo trình HCM202, trang 53: Mục tiêu trước hết và thiết thực nhất của CNXH là giải phóng nhân dân lao động khỏi bần cùng, có việc làm, ấm no và hạnh phúc.
- **Knowledge Scroll:** Loại bỏ phương án **D** (index `3`); gợi ý: *“Mục tiêu trước hết hướng trực tiếp đến đời sống, việc làm và hạnh phúc của nhân dân lao động.”*

### Câu 3 (Q3) — Multiple Choice (Trọng tâm)
- **Thời gian:** 20 giây | **Điểm:** +100 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Trong chế độ xã hội chủ nghĩa và cộng sản chủ nghĩa, lợi ích cá nhân có mối quan hệ như thế nào với lợi ích tập thể?
- **Các phương án:**
  - **A.** Lợi ích cá nhân là nằm trong lợi ích của tập thể, là một bộ phận của lợi ích tập thể.
  - **B.** Lợi ích cá nhân tách biệt với lợi ích tập thể.
  - **C.** Lợi ích cá nhân đối lập với lợi ích tập thể.
  - **D.** Lợi ích cá nhân thay thế lợi ích tập thể.
- **Đáp án đúng:** **A** (`A. Lợi ích cá nhân là nằm trong lợi ích của tập thể, là một bộ phận của lợi ích tập thể.`)
- **Giải thích:** Giáo trình HCM202, trang 53: Trong chế độ XHCN và CSCN, lợi ích cá nhân thống nhất, nằm trong và là một bộ phận của lợi ích tập thể.
- **Knowledge Scroll:** Loại bỏ phương án **C** (index `2`); gợi ý: *“Lợi ích cá nhân không tách rời hay đối lập, mà gắn hữu cơ trong lợi ích chung.”*

### Câu 4 (Q4) — Multiple Choice
- **Thời gian:** 25 giây | **Điểm:** +200 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Chủ nghĩa xã hội và chủ nghĩa cộng sản giống nhau ở chỗ nào?
- **Các phương án:**
  - **A.** Hoàn toàn không còn vết tích xã hội cũ.
  - **B.** Sức sản xuất đã phát triển cao; nền tảng kinh tế thì tư liệu sản xuất đều là của chung; không có giai cấp áp bức bóc lột.
  - **C.** Vẫn còn chút ít vết tích xã hội cũ.
  - **D.** Còn tồn tại giai cấp áp bức bóc lột.
- **Đáp án đúng:** **B** (`B. Sức sản xuất đã phát triển cao; nền tảng kinh tế thì tư liệu sản xuất đều là của chung; không có giai cấp áp bức bóc lột.`)
- **Giải thích:** Giáo trình HCM202, trang 53: Điểm giống nhau cơ bản là sức sản xuất phát triển cao, tư liệu sản xuất thuộc sở hữu chung và không còn giai cấp áp bức bóc lột.
- **Knowledge Scroll:** Loại bỏ phương án **D** (index `3`); gợi ý: *“Điểm chung của hai giai đoạn nằm ở sức sản xuất cao, tư liệu sản xuất là của chung và xóa bỏ áp bức.”*

### Câu 5 (Q5) — Boss Question — Mở cổng làng (Multiple Choice)
- **Thời gian:** 25 giây | **Điểm:** +250 | **Mất mạng khi sai:** **Có** (trừ 1 ❤️ nếu sai và không có Shield)
- **Câu hỏi:** Chủ nghĩa xã hội và chủ nghĩa cộng sản khác nhau ở chỗ nào?
- **Các phương án:**
  - **A.** Chủ nghĩa xã hội vẫn còn chút ít vết tích xã hội cũ. Xã hội cộng sản thì hoàn toàn không còn vết tích xã hội cũ.
  - **B.** Chủ nghĩa xã hội hoàn toàn không còn vết tích xã hội cũ.
  - **C.** Xã hội cộng sản vẫn còn chút ít vết tích xã hội cũ.
  - **D.** Cả hai đều hoàn toàn không còn vết tích xã hội cũ.
- **Đáp án đúng:** **A** (`A. Chủ nghĩa xã hội vẫn còn chút ít vết tích xã hội cũ. Xã hội cộng sản thì hoàn toàn không còn vết tích xã hội cũ.`)
- **Giải thích:** Giáo trình HCM202, trang 53: Khác biệt cốt lõi là CNXH vẫn còn chút ít vết tích của xã hội cũ, còn xã hội cộng sản thì hoàn toàn không còn.
- **Knowledge Scroll:** Loại bỏ phương án **D** (index `3`); gợi ý: *“CNXH là giai đoạn đầu nên chưa thể xóa sạch ngay lập tức mọi vết tích xã hội cũ.”*

---

## PHASE 02 – THE JOURNEY (Con đường tất yếu)
- **Chủ đề:** Tiến lên chủ nghĩa xã hội là một tất yếu khách quan (Giáo trình HCM202, trang 54–55).
- **Cơ chế đặc biệt:** Thu thập đủ 4 mảnh bản đồ (`Q6` Quá trình lịch sử - tự nhiên, `Q7` Con đường tùy hoàn cảnh, `Q8` Kinh qua chế độ dân chủ mới, `Q9` Quy luật sản xuất vật chất) và vượt qua Boss `Q10` để mở khóa Phase 03.

### Câu 6 (Q6) — Multiple Choice (Khó)
- **Thời gian:** 25 giây | **Điểm:** +150 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Học thuyết về hình thái kinh tế - xã hội của C.Mác khẳng định sự phát triển của xã hội loài người là quá trình gì?
- **Các phương án:**
  - **A.** Quá trình chủ quan.
  - **B.** Quá trình lịch sử - tự nhiên.
  - **C.** Quá trình ngẫu nhiên.
  - **D.** Quá trình tự phát.
- **Đáp án đúng:** **B** (`B. Quá trình lịch sử - tự nhiên.`)
- **Giải thích:** Giáo trình HCM202, trang 54: Học thuyết hình thái kinh tế - xã hội của C.Mác khẳng định sự phát triển của xã hội loài người là một quá trình lịch sử - tự nhiên.
- **Knowledge Scroll:** Loại bỏ phương án **C** (index `2`); gợi ý: *“Sự vận động của xã hội loài người tuân theo quy luật khách quan mang tính lịch sử - tự nhiên.”*

### Câu 7 (Q7) — Multiple Choice (Trọng tâm)
- **Thời gian:** 20 giây | **Điểm:** +100 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Ngay từ năm 1953, Hồ Chí Minh đã nhận thấy các dân tộc phát triển theo con đường như thế nào?
- **Các phương án:**
  - **A.** Tùy hoàn cảnh, mà các dân tộc phát triển theo con đường khác nhau.
  - **B.** Các dân tộc phát triển theo một con đường giống nhau.
  - **C.** Tất cả các dân tộc đều đi thẳng đến chủ nghĩa xã hội.
  - **D.** Tất cả các dân tộc đều phải kinh qua chế độ dân chủ mới.
- **Đáp án đúng:** **A** (`A. Tùy hoàn cảnh, mà các dân tộc phát triển theo con đường khác nhau.`)
- **Giải thích:** Giáo trình HCM202, trang 54: Ngay từ năm 1953, Hồ Chí Minh chỉ rõ tùy điều kiện lịch sử - cụ thể mà các dân tộc tiến lên CNXH theo những con đường khác nhau.
- **Knowledge Scroll:** Loại bỏ phương án **B** (index `1`); gợi ý: *“Không có một khuôn mẫu duy nhất áp đặt cho mọi dân tộc; con đường đi phụ thuộc vào hoàn cảnh cụ thể.”*

### Câu 8 (Q8) — Multiple Choice
- **Thời gian:** 20 giây | **Điểm:** +100 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Theo Hồ Chí Minh, những nước nào phải kinh qua chế độ dân chủ mới, rồi tiến lên chủ nghĩa xã hội?
- **Các phương án:**
  - **A.** Liên Xô.
  - **B.** Liên Xô và Trung Quốc.
  - **C.** Các nước Đông Âu, Trung Quốc, Việt Nam ta.
  - **D.** Liên Xô và các nước Đông Âu.
- **Đáp án đúng:** **C** (`C. Các nước Đông Âu, Trung Quốc, Việt Nam ta.`)
- **Giải thích:** Giáo trình HCM202, trang 54: Các nước Đông Âu, Trung Quốc và Việt Nam ta phải kinh qua chế độ dân chủ mới, rồi tiến lên chủ nghĩa xã hội.
- **Knowledge Scroll:** Loại bỏ phương án **A** (index `0`); gợi ý: *“Phương án đúng có nhắc trực tiếp tới Việt Nam ta cùng Đông Âu và Trung Quốc.”*

### Câu 9 (Q9) — Multiple Choice — Mảnh bản đồ thứ 4
- **Thời gian:** 25 giây | **Điểm:** +200 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Theo Hồ Chí Minh, tiến lên chủ nghĩa xã hội là một quá trình tất yếu, tuân theo những quy luật khách quan, trước hết là những quy luật nào?
- **Các phương án:**
  - **A.** Những quy luật trong các quan hệ xã hội.
  - **B.** Những quy luật trong sản xuất vật chất.
  - **C.** Những quy luật trong phát triển văn hóa.
  - **D.** Những quy luật trong phát triển đạo đức.
- **Đáp án đúng:** **B** (`B. Những quy luật trong sản xuất vật chất.`)
- **Giải thích:** Giáo trình HCM202, trang 55: Tiến lên CNXH tuân theo những quy luật khách quan, trước hết là những quy luật trong sản xuất vật chất.
- **Knowledge Scroll:** Loại bỏ phương án **D** (index `3`); gợi ý: *“Nền tảng kinh tế và phương thức sản xuất vật chất giữ vai trò quyết định trước hết.”*

### Câu 10 (Q10) — Boss Question — Mở cửa bản đồ (Multiple Choice)
- **Thời gian:** 25 giây | **Điểm:** +250 | **Mất mạng khi sai:** **Có** (trừ 1 ❤️ nếu sai và không có Shield)
- **Câu hỏi:** Điền vào chỗ trống: “Chỉ có chủ nghĩa xã hội mới là nguồn gốc của __________, xóa bỏ những bức tường dài ngăn cản con người yêu đoàn kết, yêu thương nhau.”
- **Các phương án:**
  - **A.** Tự do, bình đẳng, bác ái.
  - **B.** Quyền lợi, quyền lực, quyền hạn.
  - **C.** Nhân lực, tài lực, trí lực.
  - **D.** Kinh tế, chính trị, văn hóa.
- **Đáp án đúng:** **A** (`A. Tự do, bình đẳng, bác ái.`)
- **Giải thích:** Giáo trình HCM202, trang 55: “Chỉ có chủ nghĩa xã hội mới là nguồn gốc của tự do, bình đẳng, bác ái, xóa bỏ những bức tường dài ngăn cản con người yêu đoàn kết, yêu thương nhau.”
- **Knowledge Scroll:** Loại bỏ phương án **C** (index `2`); gợi ý: *“Ba giá trị nhân văn cốt lõi gắn với đoàn kết và yêu thương con người.”*

---

## PHASE 03 – FOUR PILLARS (Bốn trụ cột xã hội)
- **Chủ đề:** Một số đặc trưng cơ bản của xã hội xã hội chủ nghĩa (Giáo trình HCM202, trang 55–57).
- **Cơ chế đặc biệt:** Thắp sáng đủ 4 căn phòng trụ cột (`Q11` Phòng Chính trị, `Q12` Phòng Kinh tế, `Q13–Q14` Phòng Văn hóa – XH, `Q15` Boss Phòng Chủ thể) và vượt qua Boss `Q15` để hoàn thành Phase 03.

### Câu 11 (Q11) — Multiple Choice (Trọng tâm)
- **Thời gian:** 20 giây | **Điểm:** +100 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Chế độ dân chủ trong xã hội xã hội chủ nghĩa được thể hiện trước hết như thế nào?
- **Các phương án:**
  - **A.** Xã hội do giai cấp công nhân làm chủ.
  - **B.** Xã hội do giai cấp nông dân làm chủ.
  - **C.** Xã hội do nhân dân làm chủ, nhân dân là chủ dưới sự lãnh đạo của Đảng Cộng sản trên nền tảng liên minh công - nông.
  - **D.** Xã hội do giai cấp thống trị làm chủ.
- **Đáp án đúng:** **C** (`C. Xã hội do nhân dân làm chủ, nhân dân là chủ dưới sự lãnh đạo của Đảng Cộng sản trên nền tảng liên minh công - nông.`)
- **Giải thích:** Giáo trình HCM202, trang 55: Đặc trưng chính trị cốt lõi là xã hội do nhân dân làm chủ, nhân dân là chủ dưới sự lãnh đạo của Đảng Cộng sản trên nền tảng liên minh công - nông.
- **Knowledge Scroll:** Loại bỏ phương án **D** (index `3`); gợi ý: *“Nêu đầy đủ cả quyền làm chủ của nhân dân, vai trò lãnh đạo của Đảng và liên minh công - nông.”*

### Câu 12 (Q12) — Multiple Choice (Khó)
- **Thời gian:** 25 giây | **Điểm:** +150 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Về kinh tế, xã hội xã hội chủ nghĩa có đặc trưng cơ bản nào?
- **Các phương án:**
  - **A.** Xã hội có nền kinh tế phát triển cao dựa trên chế độ tư hữu về tư liệu sản xuất.
  - **B.** Xã hội có nền kinh tế phát triển cao dựa trên lực lượng sản xuất hiện đại và chế độ công hữu về tư liệu sản xuất chủ yếu.
  - **C.** Xã hội có nền kinh tế dựa trên lực lượng sản xuất lạc hậu.
  - **D.** Xã hội có nền kinh tế dựa trên chế độ sở hữu tư nhân.
- **Đáp án đúng:** **B** (`B. Xã hội có nền kinh tế phát triển cao dựa trên lực lượng sản xuất hiện đại và chế độ công hữu về tư liệu sản xuất chủ yếu.`)
- **Giải thích:** Giáo trình HCM202, trang 56: Đặc trưng kinh tế kết hợp lực lượng sản xuất hiện đại với chế độ công hữu về tư liệu sản xuất chủ yếu.
- **Knowledge Scroll:** Loại bỏ phương án **C** (index `2`); gợi ý: *“Kết hợp hai yếu tố then chốt: lực lượng sản xuất hiện đại và chế độ công hữu.”*

### Câu 13 (Q13) — Multiple Choice (Trọng tâm)
- **Thời gian:** 25 giây | **Điểm:** +100 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Về văn hóa, đạo đức và các quan hệ xã hội, xã hội xã hội chủ nghĩa có đặc trưng cơ bản nào?
- **Các phương án:**
  - **A.** Xã hội xã hội chủ nghĩa có trình độ phát triển cao về văn hoá và đạo đức, bảo đảm sự công bằng, hợp lý trong các quan hệ xã hội.
  - **B.** Chỉ bảo đảm sự phát triển cao về văn hóa.
  - **C.** Chỉ bảo đảm sự phát triển cao về đạo đức.
  - **D.** Chỉ bảo đảm sự phát triển của nền kinh tế.
- **Đáp án đúng:** **A** (`A. Xã hội xã hội chủ nghĩa có trình độ phát triển cao về văn hoá và đạo đức, bảo đảm sự công bằng, hợp lý trong các quan hệ xã hội.`)
- **Giải thích:** Giáo trình HCM202, trang 56: Xã hội XHCN phát triển cao về cả văn hóa và đạo đức, bảo đảm công bằng, hợp lý trong các quan hệ xã hội.
- **Knowledge Scroll:** Loại bỏ phương án **D** (index `3`); gợi ý: *“Không chỉ riêng một mặt mà bao gồm đồng thời văn hóa, đạo đức và công bằng, hợp lý trong quan hệ xã hội.”*

### Câu 14 (Q14) — Multiple Choice — Nguyên tắc phân phối
- **Thời gian:** 25 giây | **Điểm:** +200 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Trong xã hội xã hội chủ nghĩa, ai cũng được hưởng thành quả lao động của mình trên nguyên tắc nào?
- **Các phương án:**
  - **A.** Làm nhiều hay làm ít đều hưởng như nhau.
  - **B.** Làm nhiều thì hưởng ít, làm ít thì hưởng nhiều.
  - **C.** Làm nhiều thì hưởng nhiều, làm ít thì hưởng ít, không làm thì không hưởng.
  - **D.** Không làm vẫn được hưởng như người lao động.
- **Đáp án đúng:** **C** (`C. Làm nhiều thì hưởng nhiều, làm ít thì hưởng ít, không làm thì không hưởng.`)
- **Giải thích:** Giáo trình HCM202, trang 57: Nguyên tắc phân phối công bằng theo lao động là làm nhiều hưởng nhiều, làm ít hưởng ít, không làm thì không hưởng (trừ người chưa/không còn khả năng lao động).
- **Knowledge Scroll:** Loại bỏ phương án **B** (index `1`); gợi ý: *“Thành quả hưởng thụ tương xứng trực tiếp với mức độ đóng góp lao động.”*

### Câu 15 (Q15) — Boss Question — Thắp sáng trụ cột thứ 4 (Multiple Choice)
- **Thời gian:** 20 giây | **Điểm:** +250 | **Mất mạng khi sai:** **Có** (trừ 1 ❤️ nếu sai và không có Shield)
- **Câu hỏi:** Về chủ thể xây dựng chủ nghĩa xã hội, Hồ Chí Minh xác định như thế nào?
- **Các phương án:**
  - **A.** Chủ nghĩa xã hội là công trình của giai cấp công nhân.
  - **B.** Chủ nghĩa xã hội là công trình của giai cấp nông dân.
  - **C.** Chủ nghĩa xã hội là công trình của đội ngũ cán bộ.
  - **D.** Chủ nghĩa xã hội là công trình tập thể của nhân dân dưới sự lãnh đạo của Đảng Cộng sản.
- **Đáp án đúng:** **D** (`D. Chủ nghĩa xã hội là công trình tập thể của nhân dân dưới sự lãnh đạo của Đảng Cộng sản.`)
- **Giải thích:** Giáo trình HCM202, trang 57: Chủ nghĩa xã hội là công trình tập thể của nhân dân tự xây dựng nên dưới sự lãnh đạo của Đảng Cộng sản.
- **Knowledge Scroll:** Loại bỏ phương án **C** (index `2`); gợi ý: *“Chủ thể xây dựng là toàn thể nhân dân dưới sự lãnh đạo của Đảng Cộng sản.”*

---

## PHASE 04 – BUILD THE FUTURE (Xây dựng tương lai)
**Chủ đề:** Biểu hiện xây dựng CNXH ở Việt Nam hiện nay và trách nhiệm sinh viên.  
**Cơ chế đặc biệt:** Trả lời thử thách để mở khóa dần các công trình thành phố (*Trường học, Bệnh viện, Khu dân cư, Trung tâm cộng đồng*).

### Câu 16 (Q16) — Multiple Choice (Thường)
- **Thời gian:** 25 giây | **Điểm:** +100 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Chính sách nào sau đây thể hiện rõ sự quan tâm đến an sinh xã hội trong xây dựng CNXH hiện nay?
- **Các phương án:**
  - **A.** Cắt giảm toàn bộ dịch vụ y tế công cộng
  - **B.** Hỗ trợ nhà ở, giảm nghèo, bảo hiểm y tế
  - **C.** Thu phí giáo dục phổ thông ở mức cao đồng loạt
  - **D.** Bỏ mặc các vùng khó khăn tự xoay xở
- **Đáp án đúng:** **B**
- **Giải thích:** Các chính sách an sinh xã hội như hỗ trợ nhà ở, giảm nghèo bền vững và mở rộng bảo hiểm y tế thể hiện mục tiêu chăm lo đời sống nhân dân.
- **Knowledge Scroll:** Loại bỏ phương án **A**; gợi ý: *“Chọn nhóm chính sách trực tiếp bảo vệ sức khỏe, chỗ ở và người có hoàn cảnh khó khăn.”*

### Câu 17 (Q17) — Multiple Choice (Thường)
- **Thời gian:** 25 giây | **Điểm:** +100 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Nội dung nào sau đây thể hiện quyền làm chủ của nhân dân trong đời sống cơ sở hiện nay?
- **Các phương án:**
  - **A.** Cơ quan tự quyết, không cần công khai với dân
  - **B.** Dân biết, dân bàn, dân làm, dân kiểm tra, dân giám sát, dân thụ hưởng
  - **C.** Chỉ thông báo kết quả sau khi đã thực hiện xong
  - **D.** Giao toàn bộ quyết định cộng đồng cho một cá nhân
- **Đáp án đúng:** **B**
- **Giải thích:** Phương châm “Dân biết, dân bàn, dân làm, dân kiểm tra, dân giám sát, dân thụ hưởng” cụ thể hóa quyền làm chủ của nhân dân ở cơ sở.
- **Knowledge Scroll:** Loại bỏ phương án **C**; gợi ý: *“Phương châm nổi tiếng gồm 6 vế bắt đầu đều bằng chữ ‘Dân…’.”*

### Câu 18 (Q18) — True / False
- **Thời gian:** 15 giây | **Điểm:** +100 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Phát triển kinh tế cần gắn với tiến bộ xã hội và bảo đảm đời sống của nhân dân.
- **Phương án:** `Đúng` / `Sai`
- **Đáp án đúng:** **Đúng**
- **Giải thích:** Kinh tế là nền tảng nhưng phải gắn chặt với tiến bộ, công bằng xã hội và nâng cao chất lượng sống của người dân, không chạy theo tăng trưởng đơn thuần.
- **Knowledge Scroll:** Gợi ý: *“Kinh tế phát triển để phục vụ ai? Hãy nhớ mục tiêu cao nhất ở Phase 01.”*

### Câu 19 (Q19) — Arrange Order
- **Thời gian:** 35 giây | **Điểm:** +200 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Sắp xếp 6 hoạt động trong phương châm dân chủ ở cơ sở theo đúng thứ tự từ đầu đến cuối.
- **6 thẻ hiển thị xáo trộn:**
  - `Dân kiểm tra`
  - `Dân làm`
  - `Dân thụ hưởng`
  - `Dân biết`
  - `Dân giám sát`
  - `Dân bàn`
- **Thứ tự đúng:** **`1. Dân biết` → `2. Dân bàn` → `3. Dân làm` → `4. Dân kiểm tra` → `5. Dân giám sát` → `6. Dân thụ hưởng`**
- **Giải thích:** Quy trình bắt đầu từ tiếp cận thông tin (*biết*), thảo luận (*bàn*), tham gia thực hiện (*làm*), theo dõi đánh giá (*kiểm tra, giám sát*) và cuối cùng là hưởng thành quả (*thụ hưởng*).
- **Knowledge Scroll:** Gợi ý: *“Thẻ đầu tiên là ‘Dân biết’ và thẻ kết thúc thành quả là ‘Dân thụ hưởng’.”*

### Câu 20 (Q20) — Scenario Challenge (Mở khóa công trình cuối thành phố)
- **Thời gian:** 30 giây | **Điểm:** +250 | **Mất mạng khi sai:** **Có** (trừ 1 ❤️ nếu sai và không có Shield)
- **Tình huống:** Trong giai đoạn xây dựng xã hội phát triển hiện nay, sinh viên có thể góp phần thiết thực bằng cách nào?
- **Các phương án (hoặc thảo luận đối chiếu):**
  - **A.** Học tập, rèn luyện, sống có trách nhiệm và tham gia hoạt động cộng đồng
  - **B.** Chỉ tập trung quyền lợi cá nhân, thờ ơ với các vấn đề tập thể và cộng đồng
  - **C.** Chờ đợi xã hội hoàn thiện sẵn rồi mới bắt đầu đóng góp
  - **D.** Tham gia mạng xã hội để lan truyền thông tin chưa kiểm chứng
- **Đáp án đúng:** **A**
- **Giải thích:** Trách nhiệm thiết thực của sinh viên bắt đầu từ việc học tập nghiêm túc, rèn luyện đạo đức – kỹ năng, sống có trách nhiệm và tích cực đóng góp cho cộng đồng.
- **Knowledge Scroll:** Loại bỏ phương án **C**; gợi ý: *“Đóng góp của sinh viên gắn với hai chữ ‘rèn luyện’ và ‘trách nhiệm cộng đồng’.”*

---

## PHASE 05 – THE FINAL CHALLENGE (Thử thách cuối cùng — Boss Phase)
**Chủ đề:** Vận dụng, phản biện và liên hệ thực tiễn.  
**Cơ chế đặc biệt:** Đối đầu Boss đại diện các rào cản (*Quan liêu, Tham nhũng, Lãng phí, Chủ nghĩa cá nhân*). Toàn bộ câu ở Phase 05 đều mất 1 ❤️ nếu sai (trừ khi có Shield). Câu 21, 24, 25 chấm theo **thang lập luận** trên Host Mode.

### Câu 21 (Q21) — Multiple Choice / Phản biện vận dụng (Boss Hit #1)
- **Thời gian:** 30 giây | **Điểm:** +250 (Khuyến nghị Host chấm theo thang lập luận) | **Mất mạng khi sai:** **Có**
- **Câu hỏi:** Việc tồn tại nền kinh tế nhiều thành phần ở Việt Nam hiện nay đặt ra yêu cầu gì khi bàn về đặc trưng công hữu?
- **Các phương án định hướng thảo luận:**
  - **A.** Phân biệt đặc trưng mục tiêu lý luận lâu dài với thực tiễn nền kinh tế nhiều thành phần trong thời kỳ quá độ
  - **B.** Khẳng định lý luận và thực tiễn hoàn toàn mâu thuẫn nên bỏ qua mục tiêu xã hội chủ nghĩa
  - **C.** Xóa bỏ ngay lập tức mọi thành phần kinh tế ngoài nhà nước không cần lộ trình
  - **D.** Cho rằng thành phần nào phát triển tự phát cũng tự động tạo công bằng xã hội
- **Hướng trả lời chuẩn:** **A** — Cần phân biệt rõ *đặc trưng lý luận* của CNXH hoàn chỉnh với *bước đi thực tiễn* phát triển kinh tế nhiều thành phần trong thời kỳ quá độ để giải phóng sức sản xuất, nâng cao đời sống nhân dân.
- **Thang chấm lập luận (Rubric trên `/host`):**
  - **100% (+250):** Chỉ ra được sự cần thiết phải phân biệt lý luận mục tiêu với thực tiễn thời kỳ quá độ và giải thích được vai trò nâng cao đời sống/sức sản xuất.
  - **75% (+190):** Chọn đúng hướng A, giải thích được ý phân biệt lý luận – thực tiễn ở mức cơ bản.
  - **50% (+125):** Nêu được ý không máy móc xóa bỏ kinh tế nhiều thành phần nhưng giải thích chưa rõ.
  - **0% (0):** Chọn sai hướng hoặc lập luận mâu thuẫn.
- **Knowledge Scroll:** Loại bỏ phương án **C**; gợi ý: *“Thời kỳ quá độ là bước chuyển tiếp — không thể đồng nhất máy móc mục tiêu cuối cùng với biện pháp trước mắt.”*

### Câu 22 (Q22) — Scenario Challenge (Boss Hit #2)
- **Thời gian:** 30 giây | **Điểm:** +250 | **Mất mạng khi sai:** **Có**
- **Tình huống:** Trong bối cảnh toàn cầu hóa và trao đổi văn hóa mạnh mẽ, làm thế nào để hội nhập quốc tế mà vẫn bảo vệ được bản sắc văn hóa dân tộc?
- **Các phương án:**
  - **A.** Tiếp thu có chọn lọc tinh hoa văn hóa nhân loại, đồng thời giữ gìn và phát huy giá trị văn hóa dân tộc
  - **B.** Đóng cửa hoàn toàn với giao lưu quốc tế để giữ nguyên trạng văn hóa cũ
  - **C.** Sao chép toàn bộ lối sống ngoại lai để coi là hiện đại hóa
  - **D.** Xem nhẹ tiếng Việt và các giá trị truyền thống trong giáo dục thế hệ trẻ
- **Đáp án đúng:** **A**
- **Giải thích:** Hội nhập không có nghĩa là hòa tan; cần chủ động tiếp thu có chọn lọc những giá trị tiến bộ bên ngoài trên nền tảng phát huy bản sắc văn hóa dân tộc.
- **Knowledge Scroll:** Loại bỏ phương án **B**; gợi ý: *“Từ khóa quan trọng là ‘hòa nhập nhưng không hòa tan’ — tiếp thu có chọn lọc.”*

### Câu 23 (Q23) — True / False (Boss Hit #3)
- **Thời gian:** 15 giây | **Điểm:** +150 | **Mất mạng khi sai:** **Có**
- **Câu hỏi:** Hội nhập quốc tế đồng nghĩa với việc từ bỏ bản sắc văn hóa dân tộc.
- **Phương án:** `Đúng` / `Sai`
- **Đáp án đúng:** **Sai**
- **Giải thích:** Hội nhập quốc tế là mở rộng hợp tác và tiếp thu tinh hoa nhân loại, trái ngược hoàn toàn với việc đánh mất hay từ bỏ bản sắc văn hóa dân tộc.
- **Knowledge Scroll:** Gợi ý: *“Nhớ lại nguyên tắc vừa nêu ở tình huống Câu 22.”*

### Câu 24 (Q24) — Decision Making / Phản biện (Boss Hit #4)
- **Thời gian:** 35 giây | **Điểm:** +250 (Chấm theo thang lập luận) | **Mất mạng khi sai:** **Có**
- **Tình huống:** Khi lợi ích cá nhân chính đáng và lợi ích tập thể phát sinh mâu thuẫn trong công việc hoặc cộng đồng, cần xử lý theo hướng nào?
- **Các phương án định hướng thảo luận:**
  - **A.** Hài hòa lợi ích chính đáng, trao đổi minh bạch và giải quyết trên cơ sở công bằng
  - **B.** Luôn hy sinh vô điều kiện mọi quyền lợi chính đáng của cá nhân mà không đối thoại
  - **C.** Đặt lợi ích cá nhân lên trên tất cả, bất chấp tổn hại cho tập thể
  - **D.** Tránh né giải quyết để mặc mâu thuẫn kéo dài âm ỉ
- **Hướng trả lời chuẩn:** **A** — Không cực đoan theo hướng triệt tiêu cá nhân hay vị kỷ cá nhân; cần đối thoại công khai, tôn trọng lợi ích chính đáng và tìm điểm hài hòa trên nguyên tắc công bằng.
- **Thang chấm lập luận (Rubric trên `/host`):**
  - **100% (+250):** Nêu rõ nguyên tắc hài hòa lợi ích chính đáng của cá nhân với tập thể, có đối thoại/giải quyết công bằng.
  - **75% (+190):** Chọn đúng hướng hài hòa và công bằng, nêu được lý do không nên cực đoan.
  - **50% (+125):** Chỉ nêu chung chung “vì tập thể” hoặc “tôn trọng cá nhân” thiếu cơ chế giải quyết.
  - **0% (0):** Chọn hướng vị kỷ (C) hoặc né tránh (D).
- **Knowledge Scroll:** Loại bỏ phương án **C**; gợi ý: *“Chủ nghĩa xã hội không phủ nhận lợi ích cá nhân chính đáng, mà đặt nó hài hòa với lợi ích chung.”*

### Câu 25 (Q25) — Final Boss Challenge (Trình bày trực tiếp tối đa 30s/đội)
- **Thời gian:** 30 giây chuẩn bị + tối đa 30 giây trình bày mỗi đội | **Điểm:** +250 (Chấm theo thang lập luận) | **Mất mạng khi sai:** **Có**
- **Thử thách:** Hãy nêu **một hành động cụ thể** mà sinh viên có thể thực hiện ngay trong học tập hoặc đời sống để đóng góp vào quá trình xây dựng xã hội phát triển và đẩy lùi các rào cản (*quan liêu, tham nhũng, lãng phí, chủ nghĩa cá nhân*).
- **Hướng trả lời & Tiêu chí đánh giá (MC / Giảng viên chấm trên `/host`):**
  - *Ví dụ hợp lệ:* Thực hành trung thực trong học tập/thi cử (chống gian lận – bệnh hình thức); tiết kiệm điện nước/tài nguyên chung (chống lãng phí); tham gia minh bạch hoạt động đoàn thể/tình nguyện cộng đồng (chống chủ nghĩa cá nhân, vô cảm); phản ánh góp ý xây dựng đúng quy trình.
  - **100% (+250):** Hành động **cụ thể, khả thi với sinh viên**, lập luận rõ tác động tích cực và gắn được với trách nhiệm xã hội / chống một rào cản cụ thể.
  - **75% (+190):** Hành động cụ thể, đúng tinh thần trách nhiệm sinh viên nhưng lập luận liên hệ xã hội còn ngắn.
  - **50% (+125):** Ý tưởng đúng nhưng còn chung chung (ví dụ chỉ nói “học giỏi, sống tốt” chưa chỉ ra việc làm cụ thể).
  - **0% (0):** Không đưa ra được câu trả lời trong thời gian quy định hoặc lạc đề.
- **Knowledge Scroll:** Gợi ý trên màn hình: *“Hãy chọn một việc làm nhỏ nhưng cụ thể gắn với đời sống sinh viên (học tập trung thực, tiết kiệm, minh bạch, hoặc hoạt động cộng đồng).”*

---

## NGÂN HÀNG CÂU HỎI PHỤ (TIE-BREAKER)
*Chỉ kích hoạt khi có từ 2 đội trở lên bằng điểm cao nhất sau Câu 25. Không trừ ❤️, không dùng vật phẩm, +100 điểm quyết định cho đội trả lời đúng.*

### Câu phụ 1 (TB-1) — Multiple Choice
- **Thời gian:** 20 giây | **Điểm:** +100 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Theo Hồ Chí Minh, chủ nghĩa xã hội là xã hội ở giai đoạn nào của chủ nghĩa cộng sản?
- **Các phương án:**
  - **A.** Giai đoạn cuối.
  - **B.** Giai đoạn cao.
  - **C.** Giai đoạn đầu.
  - **D.** Giai đoạn trung gian.
- **Đáp án đúng:** **C** (`C. Giai đoạn đầu.`)
- **Giải thích:** Giáo trình HCM202, trang 54: Chủ nghĩa xã hội là giai đoạn đầu của chủ nghĩa cộng sản.

### Câu phụ 2 (TB-2) — Multiple Choice
- **Thời gian:** 20 giây | **Điểm:** +100 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Điền vào chỗ trống: “Nhà nước là __________.”
- **Các phương án:**
  - **A.** Của dân, do dân và vì Đảng.
  - **B.** Của Đảng, do dân và vì dân.
  - **C.** Của dân, do Đảng và vì dân.
  - **D.** Của dân, do dân và vì dân.
- **Đáp án đúng:** **D** (`D. Của dân, do dân và vì dân.`)
- **Giải thích:** Giáo trình HCM202, trang 55: Nhà nước xã hội chủ nghĩa là Nhà nước của dân, do dân và vì dân.

### Câu phụ 3 (TB-3) — Multiple Choice
- **Thời gian:** 20 giây | **Điểm:** +100 | **Mất mạng khi sai:** Không
- **Câu hỏi:** Nguyên tắc “không làm thì không hưởng” không áp dụng đối với những đối tượng nào?
- **Các phương án:**
  - **A.** Những người chưa có khả năng lao động hoặc không còn khả năng lao động.
  - **B.** Những người có khả năng lao động nhưng không lao động.
  - **C.** Những người làm ít.
  - **D.** Những người làm nhiều.
- **Đáp án đúng:** **A** (`A. Những người chưa có khả năng lao động hoặc không còn khả năng lao động.`)
- **Giải thích:** Giáo trình HCM202, trang 57: Nguyên tắc “không làm thì không hưởng” không áp dụng đối với trẻ em, người già yếu, người chưa hoặc không còn khả năng lao động.
