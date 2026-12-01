import { QUESTION_TYPES } from '../config/constants.js';

/**
 * Dữ liệu 5 câu hỏi Phase 03 - Four Pillars (từ PDF thuyết trình — Phần C, giáo trình trang 55–57).
 */
export const phase3Questions = [
  {
    id: 'Q11',
    phase: 3,
    orderInPhase: 1,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice (Trọng tâm)',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 20,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Chế độ dân chủ trong xã hội xã hội chủ nghĩa được thể hiện trước hết như thế nào?',
    options: [
      'Xã hội do giai cấp công nhân làm chủ.',
      'Xã hội do giai cấp nông dân làm chủ.',
      'Xã hội do nhân dân làm chủ, nhân dân là chủ dưới sự lãnh đạo của Đảng Cộng sản trên nền tảng liên minh công - nông.',
      'Xã hội do giai cấp thống trị làm chủ.'
    ],
    correctAnswer: 2,
    correctLabel:
      'C. Xã hội do nhân dân làm chủ, nhân dân là chủ dưới sự lãnh đạo của Đảng Cộng sản trên nền tảng liên minh công - nông.',
    explanation:
      'Giáo trình HCM202, trang 55: Đặc trưng chính trị cốt lõi là xã hội do nhân dân làm chủ, nhân dân là chủ dưới sự lãnh đạo của Đảng Cộng sản trên nền tảng liên minh công - nông.',
    knowledgeScroll: {
      eliminateOptionIndex: 3,
      clue: 'Nêu đầy đủ cả quyền làm chủ của nhân dân, vai trò lãnh đạo của Đảng và liên minh công - nông.'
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
    prompt: 'Về kinh tế, xã hội xã hội chủ nghĩa có đặc trưng cơ bản nào?',
    options: [
      'Xã hội có nền kinh tế phát triển cao dựa trên chế độ tư hữu về tư liệu sản xuất.',
      'Xã hội có nền kinh tế phát triển cao dựa trên lực lượng sản xuất hiện đại và chế độ công hữu về tư liệu sản xuất chủ yếu.',
      'Xã hội có nền kinh tế dựa trên lực lượng sản xuất lạc hậu.',
      'Xã hội có nền kinh tế dựa trên chế độ sở hữu tư nhân.'
    ],
    correctAnswer: 1,
    correctLabel:
      'B. Xã hội có nền kinh tế phát triển cao dựa trên lực lượng sản xuất hiện đại và chế độ công hữu về tư liệu sản xuất chủ yếu.',
    explanation:
      'Giáo trình HCM202, trang 56: Đặc trưng kinh tế kết hợp lực lượng sản xuất hiện đại với chế độ công hữu về tư liệu sản xuất chủ yếu.',
    knowledgeScroll: {
      eliminateOptionIndex: 2,
      clue: 'Kết hợp hai yếu tố then chốt: lực lượng sản xuất hiện đại và chế độ công hữu.'
    }
  },
  {
    id: 'Q13',
    phase: 3,
    orderInPhase: 3,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice (Trọng tâm)',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 25,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Về văn hóa, đạo đức và các quan hệ xã hội, xã hội xã hội chủ nghĩa có đặc trưng cơ bản nào?',
    options: [
      'Xã hội xã hội chủ nghĩa có trình độ phát triển cao về văn hoá và đạo đức, bảo đảm sự công bằng, hợp lý trong các quan hệ xã hội.',
      'Chỉ bảo đảm sự phát triển cao về văn hóa.',
      'Chỉ bảo đảm sự phát triển cao về đạo đức.',
      'Chỉ bảo đảm sự phát triển của nền kinh tế.'
    ],
    correctAnswer: 0,
    correctLabel:
      'A. Xã hội xã hội chủ nghĩa có trình độ phát triển cao về văn hoá và đạo đức, bảo đảm sự công bằng, hợp lý trong các quan hệ xã hội.',
    explanation:
      'Giáo trình HCM202, trang 56: Xã hội XHCN phát triển cao về cả văn hóa và đạo đức, bảo đảm công bằng, hợp lý trong các quan hệ xã hội.',
    knowledgeScroll: {
      eliminateOptionIndex: 3,
      clue: 'Không chỉ riêng một mặt mà bao gồm đồng thời văn hóa, đạo đức và công bằng, hợp lý trong quan hệ xã hội.'
    }
  },
  {
    id: 'Q14',
    phase: 3,
    orderInPhase: 4,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice — Nguyên tắc phân phối',
    difficulty: 'normal',
    basePoints: 200,
    timeLimit: 25,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Trong xã hội xã hội chủ nghĩa, ai cũng được hưởng thành quả lao động của mình trên nguyên tắc nào?',
    options: [
      'Làm nhiều hay làm ít đều hưởng như nhau.',
      'Làm nhiều thì hưởng ít, làm ít thì hưởng nhiều.',
      'Làm nhiều thì hưởng nhiều, làm ít thì hưởng ít, không làm thì không hưởng.',
      'Không làm vẫn được hưởng như người lao động.'
    ],
    correctAnswer: 2,
    correctLabel: 'C. Làm nhiều thì hưởng nhiều, làm ít thì hưởng ít, không làm thì không hưởng.',
    explanation:
      'Giáo trình HCM202, trang 57: Nguyên tắc phân phối công bằng theo lao động là làm nhiều hưởng nhiều, làm ít hưởng ít, không làm thì không hưởng (trừ người chưa/không còn khả năng lao động).',
    knowledgeScroll: {
      eliminateOptionIndex: 1,
      clue: 'Thành quả hưởng thụ tương xứng trực tiếp với mức độ đóng góp lao động.'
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
    prompt: 'Về chủ thể xây dựng chủ nghĩa xã hội, Hồ Chí Minh xác định như thế nào?',
    options: [
      'Chủ nghĩa xã hội là công trình của giai cấp công nhân.',
      'Chủ nghĩa xã hội là công trình của giai cấp nông dân.',
      'Chủ nghĩa xã hội là công trình của đội ngũ cán bộ.',
      'Chủ nghĩa xã hội là công trình tập thể của nhân dân dưới sự lãnh đạo của Đảng Cộng sản.'
    ],
    correctAnswer: 3,
    correctLabel: 'D. Chủ nghĩa xã hội là công trình tập thể của nhân dân dưới sự lãnh đạo của Đảng Cộng sản.',
    explanation:
      'Giáo trình HCM202, trang 57: Chủ nghĩa xã hội là công trình tập thể của nhân dân tự xây dựng nên dưới sự lãnh đạo của Đảng Cộng sản.',
    knowledgeScroll: {
      eliminateOptionIndex: 2,
      clue: 'Chủ thể xây dựng là toàn thể nhân dân dưới sự lãnh đạo của Đảng Cộng sản.'
    }
  }
];
