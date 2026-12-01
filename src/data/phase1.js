import { QUESTION_TYPES } from '../config/constants.js';

/**
 * Dữ liệu 5 câu hỏi Phase 01 - The Origin (từ PDF thuyết trình — Phần A, giáo trình trang 53).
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
    prompt: 'Trong các tác phẩm của mình, Hồ Chí Minh tiếp cận khái niệm “chủ nghĩa xã hội” như thế nào?',
    options: [
      'Đưa ra một định nghĩa cố định về chủ nghĩa xã hội.',
      'Tiếp cận ở nhiều góc độ khác nhau bằng cách chỉ ra đặc trưng ở một lĩnh vực nào đó của chủ nghĩa xã hội.',
      'Chỉ tiếp cận ở góc độ kinh tế.',
      'Chỉ tiếp cận ở góc độ chính trị.'
    ],
    correctAnswer: 1,
    correctLabel: 'B. Tiếp cận ở nhiều góc độ khác nhau bằng cách chỉ ra đặc trưng ở một lĩnh vực nào đó của chủ nghĩa xã hội.',
    explanation:
      'Giáo trình HCM202, trang 53: Hồ Chí Minh không đóng khung một định nghĩa cứng nhắc mà tiếp cận CNXH ở nhiều góc độ, chỉ ra đặc trưng cụ thể trên từng lĩnh vực.',
    knowledgeScroll: {
      eliminateOptionIndex: 3,
      clue: 'Hồ Chí Minh nhìn nhận khái niệm này một cách linh hoạt, toàn diện từ nhiều khía cạnh.'
    }
  },
  {
    id: 'Q2',
    phase: 1,
    orderInPhase: 2,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice (Trọng tâm)',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 20,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Theo Hồ Chí Minh, chủ nghĩa xã hội trước hết nhằm mục tiêu gì?',
    options: [
      'Phát triển khoa học - kỹ thuật.',
      'Phát triển sức sản xuất.',
      'Làm cho nhân dân lao động thoát nạn bần cùng, làm cho mọi người có công ăn việc làm, được ấm no và sống một đời hạnh phúc.',
      'Phát triển công cụ lao động, phương tiện lao động.'
    ],
    correctAnswer: 2,
    correctLabel:
      'C. Làm cho nhân dân lao động thoát nạn bần cùng, làm cho mọi người có công ăn việc làm, được ấm no và sống một đời hạnh phúc.',
    explanation:
      'Giáo trình HCM202, trang 53: Mục tiêu trước hết và thiết thực nhất của CNXH là giải phóng nhân dân lao động khỏi bần cùng, có việc làm, ấm no và hạnh phúc.',
    knowledgeScroll: {
      eliminateOptionIndex: 3,
      clue: 'Mục tiêu trước hết hướng trực tiếp đến đời sống, việc làm và hạnh phúc của nhân dân lao động.'
    }
  },
  {
    id: 'Q3',
    phase: 1,
    orderInPhase: 3,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice (Trọng tâm)',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 20,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Trong chế độ xã hội chủ nghĩa và cộng sản chủ nghĩa, lợi ích cá nhân có mối quan hệ như thế nào với lợi ích tập thể?',
    options: [
      'Lợi ích cá nhân là nằm trong lợi ích của tập thể, là một bộ phận của lợi ích tập thể.',
      'Lợi ích cá nhân tách biệt với lợi ích tập thể.',
      'Lợi ích cá nhân đối lập với lợi ích tập thể.',
      'Lợi ích cá nhân thay thế lợi ích tập thể.'
    ],
    correctAnswer: 0,
    correctLabel: 'A. Lợi ích cá nhân là nằm trong lợi ích của tập thể, là một bộ phận của lợi ích tập thể.',
    explanation:
      'Giáo trình HCM202, trang 53: Trong chế độ XHCN và CSCN, lợi ích cá nhân thống nhất, nằm trong và là một bộ phận của lợi ích tập thể.',
    knowledgeScroll: {
      eliminateOptionIndex: 2,
      clue: 'Lợi ích cá nhân không tách rời hay đối lập, mà gắn hữu cơ trong lợi ích chung.'
    }
  },
  {
    id: 'Q4',
    phase: 1,
    orderInPhase: 4,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice',
    difficulty: 'normal',
    basePoints: 200,
    timeLimit: 25,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Chủ nghĩa xã hội và chủ nghĩa cộng sản giống nhau ở chỗ nào?',
    options: [
      'Hoàn toàn không còn vết tích xã hội cũ.',
      'Sức sản xuất đã phát triển cao; nền tảng kinh tế thì tư liệu sản xuất đều là của chung; không có giai cấp áp bức bóc lột.',
      'Vẫn còn chút ít vết tích xã hội cũ.',
      'Còn tồn tại giai cấp áp bức bóc lột.'
    ],
    correctAnswer: 1,
    correctLabel:
      'B. Sức sản xuất đã phát triển cao; nền tảng kinh tế thì tư liệu sản xuất đều là của chung; không có giai cấp áp bức bóc lột.',
    explanation:
      'Giáo trình HCM202, trang 53: Điểm giống nhau cơ bản là sức sản xuất phát triển cao, tư liệu sản xuất thuộc sở hữu chung và không còn giai cấp áp bức bóc lột.',
    knowledgeScroll: {
      eliminateOptionIndex: 3,
      clue: 'Điểm chung của hai giai đoạn nằm ở sức sản xuất cao, tư liệu sản xuất là của chung và xóa bỏ áp bức.'
    }
  },
  {
    id: 'Q5',
    phase: 1,
    orderInPhase: 5,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Boss Question — Mở cổng làng',
    difficulty: 'boss',
    basePoints: 250,
    timeLimit: 25,
    loseLifeOnWrong: true,
    isOpenEnded: false,
    prompt: 'Chủ nghĩa xã hội và chủ nghĩa cộng sản khác nhau ở chỗ nào?',
    options: [
      'Chủ nghĩa xã hội vẫn còn chút ít vết tích xã hội cũ. Xã hội cộng sản thì hoàn toàn không còn vết tích xã hội cũ.',
      'Chủ nghĩa xã hội hoàn toàn không còn vết tích xã hội cũ.',
      'Xã hội cộng sản vẫn còn chút ít vết tích xã hội cũ.',
      'Cả hai đều hoàn toàn không còn vết tích xã hội cũ.'
    ],
    correctAnswer: 0,
    correctLabel:
      'A. Chủ nghĩa xã hội vẫn còn chút ít vết tích xã hội cũ. Xã hội cộng sản thì hoàn toàn không còn vết tích xã hội cũ.',
    explanation:
      'Giáo trình HCM202, trang 53: Khác biệt cốt lõi là CNXH vẫn còn chút ít vết tích của xã hội cũ, còn xã hội cộng sản thì hoàn toàn không còn.',
    knowledgeScroll: {
      eliminateOptionIndex: 3,
      clue: 'CNXH là giai đoạn đầu nên chưa thể xóa sạch ngay lập tức mọi vết tích xã hội cũ.'
    }
  }
];
