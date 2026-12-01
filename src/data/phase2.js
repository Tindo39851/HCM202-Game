import { QUESTION_TYPES } from '../config/constants.js';

/**
 * Dữ liệu 5 câu hỏi Phase 02 - The Journey (bám sát docs/06-QUESTIONS-BANK.md).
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
    prompt: 'Cơ sở lý luận được trình bày cho tính tất yếu của quá độ lên chủ nghĩa xã hội là gì?',
    options: [
      'Chủ nghĩa thực dụng phương Tây',
      'Học thuyết hình thái kinh tế - xã hội của Marx',
      'Thuyết chu kỳ kinh tế ngắn hạn',
      'Học thuyết trọng thương cổ điển'
    ],
    correctAnswer: 1,
    correctLabel: 'B. Học thuyết hình thái kinh tế - xã hội của Marx',
    explanation:
      'Theo lý luận nền tảng được trình bày trong bài, học thuyết hình thái kinh tế - xã hội của Marx chỉ ra sự phát triển tất yếu của lịch sử nhân loại hướng tới chủ nghĩa xã hội.',
    knowledgeScroll: {
      eliminateOptionIndex: 3,
      clue: 'Đây là học thuyết nền tảng của chủ nghĩa Mác về quy luật vận động của các hình thái xã hội.'
    }
  },
  {
    id: 'Q7',
    phase: 2,
    orderInPhase: 2,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 20,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Quá độ lên chủ nghĩa xã hội ở Việt Nam phù hợp với xu thế nào?',
    options: [
      'Xu thế khép kín tự cung tự cấp cục bộ',
      'Xu thế quay về chế độ phong kiến truyền thống',
      'Xu thế phát triển của thời đại',
      'Xu thế cạnh tranh quân sự đối đầu'
    ],
    correctAnswer: 2,
    correctLabel: 'C. Xu thế phát triển của thời đại',
    explanation:
      'Con đường đi lên chủ nghĩa xã hội vừa bắt nguồn từ điều kiện lịch sử dân tộc vừa phù hợp với xu thế phát triển chung của thời đại.',
    knowledgeScroll: {
      eliminateOptionIndex: 1,
      clue: 'Nhìn ở tầm vóc lịch sử thế giới: quá độ lên CNXH thuận theo dòng chảy chung của…'
    }
  },
  {
    id: 'Q8',
    phase: 2,
    orderInPhase: 3,
    type: QUESTION_TYPES.TRUE_FALSE,
    typeLabel: 'True / False',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 15,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Nguyện vọng của nhân dân là một cơ sở thực tiễn cho tính tất yếu quá độ lên CNXH được nêu trong bài.',
    options: ['Đúng', 'Sai'],
    correctAnswer: 0,
    correctLabel: 'Đúng',
    explanation:
      'Nhân dân mong muốn một xã hội độc lập, tự do, ấm no, công bằng; đó chính là một trong các cơ sở thực tiễn quan trọng của con đường đi lên CNXH.',
    knowledgeScroll: {
      eliminateOptionIndex: null,
      clue: 'Mục tiêu tối thượng của cách mạng là đáp ứng khát vọng chính đáng của nhân dân.'
    }
  },
  {
    id: 'Q9',
    phase: 2,
    orderInPhase: 4,
    type: QUESTION_TYPES.MATCHING,
    typeLabel: 'Matching — Ghép 4 mảnh bản đồ',
    difficulty: 'matching',
    basePoints: 200,
    timeLimit: 40,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Ghép 4 yếu tố tạo nên tính tất yếu của quá độ lên CNXH với nội dung tương ứng (thu thập 4 mảnh bản đồ).',
    matchingPairs: [
      { left: '1. Quy luật lịch sử', rightKey: 'c', rightText: 'Sự vận động khách quan của các hình thái kinh tế - xã hội' },
      { left: '2. Xu thế thời đại', rightKey: 'd', rightText: 'Phù hợp với trào lưu tiến bộ và phát triển chung của thế giới' },
      { left: '3. Nguyện vọng nhân dân', rightKey: 'a', rightText: 'Đáp ứng khát vọng độc lập, ấm no, tự do của đông đảo người dân' },
      { left: '4. Bảo vệ thành quả cách mạng', rightKey: 'b', rightText: 'Giữ vững nền độc lập và những thắng lợi cách mạng đã giành được' }
    ],
    shuffledRight: [
      { key: 'a', text: 'Đáp ứng khát vọng độc lập, ấm no, tự do của đông đảo người dân' },
      { key: 'b', text: 'Giữ vững nền độc lập và những thắng lợi cách mạng đã giành được' },
      { key: 'c', text: 'Sự vận động khách quan của các hình thái kinh tế - xã hội' },
      { key: 'd', text: 'Phù hợp với trào lưu tiến bộ và phát triển chung của thế giới' }
    ],
    correctAnswer: '1-c, 2-d, 3-a, 4-b',
    correctLabel: '1–c | 2–d | 3–a | 4–b',
    explanation:
      'Bốn mảnh ghép này hợp thành bức tranh đầy đủ về cả cơ sở lý luận lẫn cơ sở thực tiễn giải thích vì sao Việt Nam tất yếu quá độ lên CNXH.',
    knowledgeScroll: {
      eliminateOptionIndex: null,
      clue: 'Cặp chắc chắn: 1. Quy luật lịch sử → c. Sự vận động khách quan của các hình thái kinh tế - xã hội.'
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
    timeLimit: 30,
    loseLifeOnWrong: true,
    isOpenEnded: false,
    prompt: 'Vì sao cần bảo vệ thành quả cách mạng trong quá trình xây dựng chủ nghĩa xã hội?',
    options: [
      'Để giữ vững thành quả cách mạng và nền độc lập đã giành được',
      'Để hạn chế mọi hoạt động giao lưu văn hóa với bên ngoài',
      'Để duy trì mô hình kinh tế bao cấp vĩnh viễn',
      'Vì chỉ cần bảo vệ quốc phòng mà không cần phát triển kinh tế'
    ],
    correctAnswer: 0,
    correctLabel: 'A. Để giữ vững thành quả cách mạng và nền độc lập đã giành được',
    explanation:
      'Giữ vững thành quả cách mạng và nền độc lập dân tộc là điều kiện tiên quyết để tiếp tục xây dựng đất nước giàu mạnh theo định hướng XHCN.',
    knowledgeScroll: {
      eliminateOptionIndex: 3,
      clue: 'Nếu không bảo vệ thành quả cách mạng, nền độc lập vừa giành được sẽ bị đe dọa.'
    }
  }
];
