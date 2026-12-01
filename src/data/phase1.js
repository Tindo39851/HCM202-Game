import { QUESTION_TYPES } from '../config/constants.js';

/**
 * Dữ liệu 5 câu hỏi Phase 01 - The Origin (bám sát docs/06-QUESTIONS-BANK.md).
 */
export const phase1Questions = [
  {
    id: 'Q1',
    phase: 1,
    orderInPhase: 1,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 25,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Theo tư tưởng Hồ Chí Minh, mục tiêu cao nhất của chủ nghĩa xã hội là gì?',
    options: [
      'Nâng cao đời sống vật chất và tinh thần của nhân dân',
      'Tập trung mở rộng quy mô sản xuất công nghiệp nặng bằng mọi giá',
      'Chỉ ưu tiên phát triển thương mại đối ngoại với các nước lớn',
      'Xây dựng bộ máy hành chính tập trung thật cồng kềnh'
    ],
    correctAnswer: 0,
    correctLabel: 'A. Nâng cao đời sống vật chất và tinh thần của nhân dân',
    explanation:
      'Theo quan niệm Hồ Chí Minh, chủ nghĩa xã hội hướng tới con người, với mục tiêu cao nhất là không ngừng nâng cao đời sống vật chất và tinh thần cho nhân dân.',
    knowledgeScroll: {
      eliminateOptionIndex: 3,
      clue: 'Mục tiêu của CNXH trong tư tưởng Hồ Chí Minh luôn lấy con người và đời sống nhân dân làm trung tâm.'
    }
  },
  {
    id: 'Q2',
    phase: 1,
    orderInPhase: 2,
    type: QUESTION_TYPES.TRUE_FALSE,
    typeLabel: 'True / False',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 15,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Trong xã hội xã hội chủ nghĩa theo tư tưởng Hồ Chí Minh, nhân dân là người làm chủ.',
    options: ['Đúng', 'Sai'],
    correctAnswer: 0,
    correctLabel: 'Đúng',
    explanation:
      'Quyền làm chủ của nhân dân là bản chất cốt lõi của xã hội xã hội chủ nghĩa theo tư tưởng Hồ Chí Minh.',
    knowledgeScroll: {
      eliminateOptionIndex: null,
      clue: 'Hãy nhớ lại vai trò trung tâm của nhân dân trong xã hội mới.'
    }
  },
  {
    id: 'Q3',
    phase: 1,
    orderInPhase: 3,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 20,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Cụm từ nào thể hiện khát vọng về một xã hội phát triển theo tư tưởng Hồ Chí Minh?',
    options: [
      'Tăng trưởng nhanh, thu hẹp quyền dân chủ',
      'Dân giàu, nước mạnh',
      'Ưu tiên lợi ích cá nhân, tách rời cộng đồng',
      'Độc lập tách rời đời sống nhân dân'
    ],
    correctAnswer: 1,
    correctLabel: 'B. Dân giàu, nước mạnh',
    explanation:
      '“Dân giàu, nước mạnh” thể hiện khát vọng xuyên suốt về một đất nước độc lập đi liền với cuộc sống ấm no, hạnh phúc của nhân dân.',
    knowledgeScroll: {
      eliminateOptionIndex: 0,
      clue: 'Khát vọng này gắn trực tiếp sự thịnh vượng của “Dân” với sức mạnh của “Nước”.'
    }
  },
  {
    id: 'Q4',
    phase: 1,
    orderInPhase: 4,
    type: QUESTION_TYPES.MATCHING,
    typeLabel: 'Matching',
    difficulty: 'matching',
    basePoints: 200,
    timeLimit: 35,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Ghép các yếu tố trong mong muốn giản dị của Hồ Chí Minh về cuộc sống nhân dân với mục tiêu tương ứng.',
    matchingPairs: [
      { left: '1. Cơm ăn', rightKey: 'b', rightText: 'Đời sống (bảo đảm ăn no, sinh hoạt ổn định)' },
      { left: '2. Áo mặc', rightKey: 'c', rightText: 'Nhu cầu cơ bản (bảo đảm mặc ấm, thiết yếu hằng ngày)' },
      { left: '3. Học hành', rightKey: 'a', rightText: 'Giáo dục (nâng cao dân trí, phát triển tri thức)' }
    ],
    shuffledRight: [
      { key: 'a', text: 'Giáo dục (nâng cao dân trí, phát triển tri thức)' },
      { key: 'b', text: 'Đời sống (bảo đảm ăn no, sinh hoạt ổn định)' },
      { key: 'c', text: 'Nhu cầu cơ bản (bảo đảm mặc ấm, thiết yếu hằng ngày)' }
    ],
    correctAnswer: '1-b, 2-c, 3-a',
    correctLabel: '1–b (Cơm ăn → Đời sống) | 2–c (Áo mặc → Nhu cầu cơ bản) | 3–a (Học hành → Giáo dục)',
    explanation:
      'Quan niệm của Hồ Chí Minh về CNXH rất gần gũi, thiết thực: xuất phát từ những nhu cầu sống thiết yếu nhất của người dân như cơm ăn, áo mặc và quyền được học hành.',
    knowledgeScroll: {
      eliminateOptionIndex: null,
      clue: 'Cặp chắc chắn: 3. Học hành → a. Giáo dục (nâng cao dân trí, phát triển tri thức).'
    }
  },
  {
    id: 'Q5',
    phase: 1,
    orderInPhase: 5,
    type: QUESTION_TYPES.FILL_BLANK,
    typeLabel: 'Boss Question — Mở cổng làng',
    difficulty: 'boss',
    basePoints: 250,
    timeLimit: 25,
    loseLifeOnWrong: true,
    isOpenEnded: false,
    prompt: 'Điền cụm từ còn thiếu để hoàn thiện câu nói quen thuộc thể hiện mục tiêu xã hội XHCN: “Ai cũng có cơm ăn, áo mặc, ai cũng được…”',
    options: [
      'Học hành',
      'Nghỉ hưu sớm',
      'Đi du lịch nước ngoài',
      'Sở hữu đất đai riêng'
    ],
    correctAnswer: 0,
    correctLabel: 'A. Học hành',
    explanation:
      'Giáo dục (“ai cũng được học hành”) cùng với ấm no (“cơm ăn, áo mặc”) là mục tiêu thiết thực hàng đầu để người dân phát triển toàn diện và làm chủ xã hội.',
    knowledgeScroll: {
      eliminateOptionIndex: 2,
      clue: 'Cụm từ gồm 2 tiếng, gắn với việc nâng cao tri thức và mở mang dân trí.'
    }
  }
];
