import { QUESTION_TYPES, TIEBREAKER_POINTS } from '../config/constants.js';

/**
 * Ngân hàng câu hỏi phụ Tie-breaker (bám sát docs/06-QUESTIONS-BANK.md).
 * Không trừ mạng, không dùng vật phẩm, +100đ quyết định cho đội trả lời đúng.
 */
export const tiebreakerQuestions = [
  {
    id: 'TB-1',
    order: 1,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Tie-Breaker 1/3 — Multiple Choice',
    basePoints: TIEBREAKER_POINTS,
    timeLimit: 20,
    loseLifeOnWrong: false,
    prompt: 'Trong 4 cụm yếu tố sau, cụm nào nêu đúng đủ 4 lĩnh vực đặc trưng của CNXH ở Phase 03?',
    options: [
      'Chính trị – Kinh tế – Văn hóa, xã hội – Chủ thể xây dựng',
      'Quốc phòng – Ngoại giao – Thương mại – Du lịch',
      'Nông nghiệp – Công nghiệp – Tài chính – Công nghệ',
      'Cá nhân – Gia đình – Doanh nghiệp – Thị trường'
    ],
    correctAnswer: 0,
    correctLabel: 'A. Chính trị – Kinh tế – Văn hóa, xã hội – Chủ thể xây dựng',
    explanation: 'Bốn trụ cột đặc trưng của CNXH gồm: Chính trị, Kinh tế, Văn hóa – xã hội và Chủ thể xây dựng.'
  },
  {
    id: 'TB-2',
    order: 2,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Tie-Breaker 2/3 — Multiple Choice',
    basePoints: TIEBREAKER_POINTS,
    timeLimit: 20,
    loseLifeOnWrong: false,
    prompt: 'Yếu tố nào KHÔNG phải là một trong bốn rào cản của Boss ở Phase 05?',
    options: [
      'Quan liêu',
      'Lãng phí',
      'Tinh thần trách nhiệm cộng đồng',
      'Chủ nghĩa cá nhân'
    ],
    correctAnswer: 2,
    correctLabel: 'C. Tinh thần trách nhiệm cộng đồng',
    explanation: 'Bốn rào cản của Boss Phase 05 là: Quan liêu, Tham nhũng, Lãng phí và Chủ nghĩa cá nhân.'
  },
  {
    id: 'TB-3',
    order: 3,
    type: QUESTION_TYPES.BOSS_OPEN,
    typeLabel: 'Tie-Breaker 3/3 — Tình huống nhanh',
    basePoints: TIEBREAKER_POINTS,
    timeLimit: 15,
    loseLifeOnWrong: false,
    prompt: 'Nếu dùng một câu ngắn để tóm tắt mục tiêu cao nhất của CNXH theo tư tưởng Hồ Chí Minh, đó là gì?',
    options: [],
    correctAnswer: null,
    correctLabel: 'Không ngừng nâng cao đời sống vật chất và tinh thần của nhân dân (ai cũng có cơm ăn, áo mặc, ai cũng được học hành; dân giàu, nước mạnh).',
    explanation: 'Mục tiêu cao nhất của CNXH theo tư tưởng Hồ Chí Minh luôn hướng tới con người và hạnh phúc nhân dân.'
  }
];
