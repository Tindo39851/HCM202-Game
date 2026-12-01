import { QUESTION_TYPES } from '../config/constants.js';

/**
 * Dữ liệu 5 câu hỏi Phase 02 - The Journey (từ PDF thuyết trình — Phần B, giáo trình trang 54–55).
 */
export const phase2Questions = [
  {
    id: 'Q6',
    phase: 2,
    orderInPhase: 1,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice (Khó)',
    difficulty: 'hard',
    basePoints: 150,
    timeLimit: 25,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Học thuyết về hình thái kinh tế - xã hội của C.Mác khẳng định sự phát triển của xã hội loài người là quá trình gì?',
    options: [
      'Quá trình chủ quan.',
      'Quá trình lịch sử - tự nhiên.',
      'Quá trình ngẫu nhiên.',
      'Quá trình tự phát.'
    ],
    correctAnswer: 1,
    correctLabel: 'B. Quá trình lịch sử - tự nhiên.',
    explanation:
      'Giáo trình HCM202, trang 54: Học thuyết hình thái kinh tế - xã hội của C.Mác khẳng định sự phát triển của xã hội loài người là một quá trình lịch sử - tự nhiên.',
    knowledgeScroll: {
      eliminateOptionIndex: 2,
      clue: 'Sự vận động của xã hội loài người tuân theo quy luật khách quan mang tính lịch sử - tự nhiên.'
    }
  },
  {
    id: 'Q7',
    phase: 2,
    orderInPhase: 2,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice (Trọng tâm)',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 20,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Ngay từ năm 1953, Hồ Chí Minh đã nhận thấy các dân tộc phát triển theo con đường như thế nào?',
    options: [
      'Tùy hoàn cảnh, mà các dân tộc phát triển theo con đường khác nhau.',
      'Các dân tộc phát triển theo một con đường giống nhau.',
      'Tất cả các dân tộc đều đi thẳng đến chủ nghĩa xã hội.',
      'Tất cả các dân tộc đều phải kinh qua chế độ dân chủ mới.'
    ],
    correctAnswer: 0,
    correctLabel: 'A. Tùy hoàn cảnh, mà các dân tộc phát triển theo con đường khác nhau.',
    explanation:
      'Giáo trình HCM202, trang 54: Ngay từ năm 1953, Hồ Chí Minh chỉ rõ tùy điều kiện lịch sử - cụ thể mà các dân tộc tiến lên CNXH theo những con đường khác nhau.',
    knowledgeScroll: {
      eliminateOptionIndex: 1,
      clue: 'Không có một khuôn mẫu duy nhất áp đặt cho mọi dân tộc; con đường đi phụ thuộc vào hoàn cảnh cụ thể.'
    }
  },
  {
    id: 'Q8',
    phase: 2,
    orderInPhase: 3,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 20,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Theo Hồ Chí Minh, những nước nào phải kinh qua chế độ dân chủ mới, rồi tiến lên chủ nghĩa xã hội?',
    options: [
      'Liên Xô.',
      'Liên Xô và Trung Quốc.',
      'Các nước Đông Âu, Trung Quốc, Việt Nam ta.',
      'Liên Xô và các nước Đông Âu.'
    ],
    correctAnswer: 2,
    correctLabel: 'C. Các nước Đông Âu, Trung Quốc, Việt Nam ta.',
    explanation:
      'Giáo trình HCM202, trang 54: Các nước Đông Âu, Trung Quốc và Việt Nam ta phải kinh qua chế độ dân chủ mới, rồi tiến lên chủ nghĩa xã hội.',
    knowledgeScroll: {
      eliminateOptionIndex: 0,
      clue: 'Phương án đúng có nhắc trực tiếp tới Việt Nam ta cùng Đông Âu và Trung Quốc.'
    }
  },
  {
    id: 'Q9',
    phase: 2,
    orderInPhase: 4,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice — Mảnh bản đồ thứ 4',
    difficulty: 'normal',
    basePoints: 200,
    timeLimit: 25,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Theo Hồ Chí Minh, tiến lên chủ nghĩa xã hội là một quá trình tất yếu, tuân theo những quy luật khách quan, trước hết là những quy luật nào?',
    options: [
      'Những quy luật trong các quan hệ xã hội.',
      'Những quy luật trong sản xuất vật chất.',
      'Những quy luật trong phát triển văn hóa.',
      'Những quy luật trong phát triển đạo đức.'
    ],
    correctAnswer: 1,
    correctLabel: 'B. Những quy luật trong sản xuất vật chất.',
    explanation:
      'Giáo trình HCM202, trang 55: Tiến lên CNXH tuân theo những quy luật khách quan, trước hết là những quy luật trong sản xuất vật chất.',
    knowledgeScroll: {
      eliminateOptionIndex: 3,
      clue: 'Nền tảng kinh tế và phương thức sản xuất vật chất giữ vai trò quyết định trước hết.'
    }
  },
  {
    id: 'Q10',
    phase: 2,
    orderInPhase: 5,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Boss Question — Mở cửa bản đồ',
    difficulty: 'boss',
    basePoints: 250,
    timeLimit: 25,
    loseLifeOnWrong: true,
    isOpenEnded: false,
    prompt: 'Điền vào chỗ trống: “Chỉ có chủ nghĩa xã hội mới là nguồn gốc của __________, xóa bỏ những bức tường dài ngăn cản con người yêu đoàn kết, yêu thương nhau.”',
    options: [
      'Tự do, bình đẳng, bác ái.',
      'Quyền lợi, quyền lực, quyền hạn.',
      'Nhân lực, tài lực, trí lực.',
      'Kinh tế, chính trị, văn hóa.'
    ],
    correctAnswer: 0,
    correctLabel: 'A. Tự do, bình đẳng, bác ái.',
    explanation:
      'Giáo trình HCM202, trang 55: “Chỉ có chủ nghĩa xã hội mới là nguồn gốc của tự do, bình đẳng, bác ái, xóa bỏ những bức tường dài ngăn cản con người yêu đoàn kết, yêu thương nhau.”',
    knowledgeScroll: {
      eliminateOptionIndex: 2,
      clue: 'Ba giá trị nhân văn cốt lõi gắn với đoàn kết và yêu thương con người.'
    }
  }
];
