import { QUESTION_TYPES } from '../config/constants.js';

/**
 * Dữ liệu 5 câu hỏi Phase 03 - Four Pillars (bám sát docs/06-QUESTIONS-BANK.md).
 */
export const phase3Questions = [
  {
    id: 'Q11',
    phase: 3,
    orderInPhase: 1,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 20,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Về chính trị, xã hội XHCN mà nhân dân ta xây dựng là chế độ gì?',
    options: [
      'Chế độ do một nhóm lợi ích nhỏ nắm quyền',
      'Chế độ do nhân dân làm chủ',
      'Chế độ quân chủ lập hiến',
      'Chế độ kỹ trị khép kín'
    ],
    correctAnswer: 1,
    correctLabel: 'B. Chế độ do nhân dân làm chủ',
    explanation:
      'Đặc trưng chính trị hàng đầu của CNXH là xây dựng một chế độ dân chủ thực sự, do nhân dân làm chủ.',
    knowledgeScroll: {
      eliminateOptionIndex: 2,
      clue: 'Quyền lực nhà nước và quyền quyết định thuộc về chính nhân dân.'
    }
  },
  {
    id: 'Q12',
    phase: 3,
    orderInPhase: 2,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice (Khó)',
    difficulty: 'hard',
    basePoints: 150,
    timeLimit: 25,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Đặc trưng kinh tế của CNXH được trình bày trong bài nhấn mạnh điều gì?',
    options: [
      'Chỉ duy trì sản xuất nông nghiệp thủ công truyền thống',
      'Lực lượng sản xuất phát triển hiện đại và công hữu về tư liệu sản xuất chủ yếu',
      'Tư nhân hóa toàn bộ mọi tư liệu sản xuất thiết yếu',
      'Phát triển kinh tế tách rời mục tiêu phục vụ nhân dân'
    ],
    correctAnswer: 1,
    correctLabel: 'B. Lực lượng sản xuất phát triển hiện đại và công hữu về tư liệu sản xuất chủ yếu',
    explanation:
      'Đặc trưng kinh tế kết hợp giữa nền kinh tế phát triển cao dựa trên lực lượng sản xuất hiện đại và chế độ công hữu về các tư liệu sản xuất chủ yếu.',
    knowledgeScroll: {
      eliminateOptionIndex: 0,
      clue: 'Có hai vế then chốt: “lực lượng sản xuất hiện đại” và “chế độ công hữu”.'
    }
  },
  {
    id: 'Q13',
    phase: 3,
    orderInPhase: 3,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 25,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Đặc trưng văn hóa – xã hội của chủ nghĩa xã hội hướng đến điều gì?',
    options: [
      'Văn hóa, đạo đức phát triển và quan hệ xã hội công bằng, hợp lý',
      'Đồng nhất toàn bộ văn hóa dân tộc với thị hiếu bên ngoài',
      'Đề cao tăng trưởng vật chất, bỏ qua đạo đức xã hội',
      'Duy trì phân tầng đặc quyền cố định giữa các nhóm dân cư'
    ],
    correctAnswer: 0,
    correctLabel: 'A. Văn hóa, đạo đức phát triển và quan hệ xã hội công bằng, hợp lý',
    explanation:
      'Xã hội XHCN hướng tới nền văn hóa và đạo đức phát triển cao, bảo đảm các quan hệ xã hội công bằng, hợp lý và tôn trọng con người.',
    knowledgeScroll: {
      eliminateOptionIndex: 3,
      clue: 'Nhấn mạnh hai trục: “văn hóa – đạo đức” và “công bằng, hợp lý”.'
    }
  },
  {
    id: 'Q14',
    phase: 3,
    orderInPhase: 4,
    type: QUESTION_TYPES.MATCHING,
    typeLabel: 'Matching — Bốn trụ cột CNXH',
    difficulty: 'matching',
    basePoints: 200,
    timeLimit: 35,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Ghép 4 đặc trưng cơ bản của CNXH với 4 lĩnh vực tương ứng.',
    matchingPairs: [
      { left: '1. Chính trị', rightKey: 'c', rightText: 'Chế độ dân chủ do nhân dân làm chủ' },
      { left: '2. Kinh tế', rightKey: 'a', rightText: 'Lực lượng sản xuất phát triển hiện đại, công hữu tư liệu sản xuất chủ yếu' },
      { left: '3. Văn hóa – Xã hội', rightKey: 'd', rightText: 'Văn hóa, đạo đức phát triển, quan hệ xã hội công bằng, hợp lý' },
      { left: '4. Chủ thể xây dựng', rightKey: 'b', rightText: 'Nhân dân tự giác, đoàn kết xây dựng dưới sự lãnh đạo của Đảng' }
    ],
    shuffledRight: [
      { key: 'a', text: 'Lực lượng sản xuất phát triển hiện đại, công hữu tư liệu sản xuất chủ yếu' },
      { key: 'b', text: 'Nhân dân tự giác, đoàn kết xây dựng dưới sự lãnh đạo của Đảng' },
      { key: 'c', text: 'Chế độ dân chủ do nhân dân làm chủ' },
      { key: 'd', text: 'Văn hóa, đạo đức phát triển, quan hệ xã hội công bằng, hợp lý' }
    ],
    correctAnswer: '1-c, 2-a, 3-d, 4-b',
    correctLabel: '1–c | 2–a | 3–d | 4–b',
    explanation:
      'Bốn trụ cột Chính trị – Kinh tế – Văn hóa/Xã hội – Chủ thể xây dựng gắn bó chặt chẽ, tạo thành cấu trúc hoàn chỉnh của xã hội XHCN.',
    knowledgeScroll: {
      eliminateOptionIndex: null,
      clue: 'Cặp chắc chắn: 2. Kinh tế → a. Lực lượng sản xuất hiện đại & công hữu tư liệu sản xuất chủ yếu.'
    }
  },
  {
    id: 'Q15',
    phase: 3,
    orderInPhase: 5,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Boss Question — Thắp sáng trụ cột thứ 4',
    difficulty: 'boss',
    basePoints: 250,
    timeLimit: 20,
    loseLifeOnWrong: true,
    isOpenEnded: false,
    prompt: 'Ai là chủ thể xây dựng chủ nghĩa xã hội dưới sự lãnh đạo của Đảng?',
    options: [
      'Nhân dân',
      'Riêng đội ngũ chuyên gia nước ngoài',
      'Chỉ cơ quan hành chính cấp trung ương',
      'Các tập đoàn tư nhân đơn lẻ'
    ],
    correctAnswer: 0,
    correctLabel: 'A. Nhân dân',
    explanation:
      'Chủ nghĩa xã hội là công trình tập thể của chính nhân dân lao động tự xây dựng nên dưới sự lãnh đạo của Đảng.',
    knowledgeScroll: {
      eliminateOptionIndex: 1,
      clue: 'Chủ nghĩa xã hội không do ai ban phát, mà do chính người dân tạo dựng.'
    }
  }
];
