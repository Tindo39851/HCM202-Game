import { QUESTION_TYPES } from '../config/constants.js';

/**
 * Dữ liệu 5 câu hỏi Phase 05 - The Final Challenge (Boss Phase, bám sát docs/06-QUESTIONS-BANK.md).
 */
export const phase5Questions = [
  {
    id: 'Q21',
    phase: 5,
    orderInPhase: 1,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Boss Hit #1 — Phản biện (Rubric)',
    difficulty: 'boss',
    basePoints: 250,
    timeLimit: 30,
    loseLifeOnWrong: true,
    isOpenEnded: true,
    scoringMode: 'rubric',
    prompt: 'Việc tồn tại nền kinh tế nhiều thành phần ở Việt Nam hiện nay đặt ra yêu cầu gì khi bàn về đặc trưng công hữu?',
    options: [
      'Phân biệt đặc trưng mục tiêu lý luận lâu dài với thực tiễn nền kinh tế nhiều thành phần trong thời kỳ quá độ',
      'Khẳng định lý luận và thực tiễn hoàn toàn mâu thuẫn nên bỏ qua mục tiêu xã hội chủ nghĩa',
      'Xóa bỏ ngay lập tức mọi thành phần kinh tế ngoài nhà nước không cần lộ trình',
      'Cho rằng thành phần nào phát triển tự phát cũng tự động tạo công bằng xã hội'
    ],
    correctAnswer: 0,
    correctLabel: 'Hướng A: Phân biệt đặc trưng lý luận lâu dài với thực tiễn nền kinh tế nhiều thành phần trong thời kỳ quá độ',
    explanation:
      'Cần phân biệt rõ đặc trưng lý luận của CNXH hoàn chỉnh với bước đi thực tiễn phát triển kinh tế nhiều thành phần trong thời kỳ quá độ để giải phóng sức sản xuất, nâng cao đời sống nhân dân.',
    rubricCriteria: [
      { ratio: 1, points: 250, label: 'Xuất sắc (100%)', desc: 'Chỉ rõ sự cần thiết phân biệt lý luận mục tiêu với thực tiễn thời kỳ quá độ và vai trò nâng cao đời sống/sức sản xuất.' },
      { ratio: 0.75, points: 190, label: 'Tốt (75%)', desc: 'Chọn đúng hướng A, giải thích được ý phân biệt lý luận – thực tiễn ở mức cơ bản.' },
      { ratio: 0.5, points: 125, label: 'Đạt (50%)', desc: 'Nêu được ý không máy móc xóa bỏ kinh tế nhiều thành phần nhưng giải thích chưa rõ.' },
      { ratio: 0, points: 0, label: 'Chưa đạt (0%)', desc: 'Chọn sai hướng hoặc lập luận mâu thuẫn.' }
    ],
    knowledgeScroll: {
      eliminateOptionIndex: 2,
      clue: 'Thời kỳ quá độ là bước chuyển tiếp — không thể đồng nhất máy móc mục tiêu cuối cùng với biện pháp trước mắt.'
    }
  },
  {
    id: 'Q22',
    phase: 5,
    orderInPhase: 2,
    type: QUESTION_TYPES.SCENARIO,
    typeLabel: 'Boss Hit #2 — Scenario Challenge',
    difficulty: 'boss',
    basePoints: 250,
    timeLimit: 30,
    loseLifeOnWrong: true,
    isOpenEnded: false,
    prompt: 'Trong bối cảnh toàn cầu hóa và trao đổi văn hóa mạnh mẽ, làm thế nào để hội nhập quốc tế mà vẫn bảo vệ được bản sắc văn hóa dân tộc?',
    options: [
      'Tiếp thu có chọn lọc tinh hoa văn hóa nhân loại, đồng thời giữ gìn và phát huy giá trị văn hóa dân tộc',
      'Đóng cửa hoàn toàn với giao lưu quốc tế để giữ nguyên trạng văn hóa cũ',
      'Sao chép toàn bộ lối sống ngoại lai để coi là hiện đại hóa',
      'Xem nhẹ tiếng Việt và các giá trị truyền thống trong giáo dục thế hệ trẻ'
    ],
    correctAnswer: 0,
    correctLabel: 'A. Tiếp thu có chọn lọc tinh hoa văn hóa nhân loại, đồng thời giữ gìn và phát huy giá trị văn hóa dân tộc',
    explanation:
      'Hội nhập không có nghĩa là hòa tan; cần chủ động tiếp thu có chọn lọc những giá trị tiến bộ bên ngoài trên nền tảng phát huy bản sắc văn hóa dân tộc.',
    knowledgeScroll: {
      eliminateOptionIndex: 1,
      clue: 'Từ khóa quan trọng là “hòa nhập nhưng không hòa tan” — tiếp thu có chọn lọc.'
    }
  },
  {
    id: 'Q23',
    phase: 5,
    orderInPhase: 3,
    type: QUESTION_TYPES.TRUE_FALSE,
    typeLabel: 'Boss Hit #3 — True / False',
    difficulty: 'hard',
    basePoints: 150,
    timeLimit: 15,
    loseLifeOnWrong: true,
    isOpenEnded: false,
    prompt: 'Hội nhập quốc tế đồng nghĩa với việc từ bỏ bản sắc văn hóa dân tộc.',
    options: ['Đúng', 'Sai'],
    correctAnswer: 1,
    correctLabel: 'Sai',
    explanation:
      'Hội nhập quốc tế là mở rộng hợp tác và tiếp thu tinh hoa nhân loại, trái ngược hoàn toàn với việc đánh mất hay từ bỏ bản sắc văn hóa dân tộc.',
    knowledgeScroll: {
      eliminateOptionIndex: null,
      clue: 'Nhớ lại nguyên tắc vừa nêu ở tình huống Câu 22.'
    }
  },
  {
    id: 'Q24',
    phase: 5,
    orderInPhase: 4,
    type: QUESTION_TYPES.DECISION,
    typeLabel: 'Boss Hit #4 — Decision Making (Rubric)',
    difficulty: 'boss',
    basePoints: 250,
    timeLimit: 35,
    loseLifeOnWrong: true,
    isOpenEnded: true,
    scoringMode: 'rubric',
    prompt: 'Khi lợi ích cá nhân chính đáng và lợi ích tập thể phát sinh mâu thuẫn trong công việc hoặc cộng đồng, cần xử lý theo hướng nào?',
    options: [
      'Hài hòa lợi ích chính đáng, trao đổi minh bạch và giải quyết trên cơ sở công bằng',
      'Luôn hy sinh vô điều kiện mọi quyền lợi chính đáng của cá nhân mà không đối thoại',
      'Đặt lợi ích cá nhân lên trên tất cả, bất chấp tổn hại cho tập thể',
      'Tránh né giải quyết để mặc mâu thuẫn kéo dài âm ỉ'
    ],
    correctAnswer: 0,
    correctLabel: 'Hướng A: Hài hòa lợi ích chính đáng, trao đổi minh bạch và giải quyết trên cơ sở công bằng',
    explanation:
      'Không cực đoan theo hướng triệt tiêu cá nhân hay vị kỷ cá nhân; cần đối thoại công khai, tôn trọng lợi ích chính đáng và tìm điểm hài hòa trên nguyên tắc công bằng.',
    rubricCriteria: [
      { ratio: 1, points: 250, label: 'Xuất sắc (100%)', desc: 'Nêu rõ nguyên tắc hài hòa lợi ích chính đáng của cá nhân với tập thể, có đối thoại/giải quyết công bằng.' },
      { ratio: 0.75, points: 190, label: 'Tốt (75%)', desc: 'Chọn đúng hướng hài hòa và công bằng, nêu được lý do không nên cực đoan.' },
      { ratio: 0.5, points: 125, label: 'Đạt (50%)', desc: 'Chỉ nêu chung chung “vì tập thể” hoặc “tôn trọng cá nhân” thiếu cơ chế giải quyết.' },
      { ratio: 0, points: 0, label: 'Chưa đạt (0%)', desc: 'Chọn hướng vị kỷ (C) hoặc né tránh (D).' }
    ],
    knowledgeScroll: {
      eliminateOptionIndex: 2,
      clue: 'Chủ nghĩa xã hội không phủ nhận lợi ích cá nhân chính đáng, mà đặt nó hài hòa với lợi ích chung.'
    }
  },
  {
    id: 'Q25',
    phase: 5,
    orderInPhase: 5,
    type: QUESTION_TYPES.BOSS_OPEN,
    typeLabel: 'Final Boss — Trình bày 30s/đội (Rubric)',
    difficulty: 'boss',
    basePoints: 250,
    timeLimit: 30,
    presentationTimeLimit: 30,
    loseLifeOnWrong: true,
    isOpenEnded: true,
    scoringMode: 'rubric',
    prompt: 'Hãy nêu một hành động cụ thể mà sinh viên có thể thực hiện ngay trong học tập hoặc đời sống để đóng góp vào quá trình xây dựng xã hội phát triển và đẩy lùi các rào cản (quan liêu, tham nhũng, lãng phí, chủ nghĩa cá nhân).',
    options: [],
    correctAnswer: null,
    correctLabel: 'Câu trả lời cụ thể, khả thi với sinh viên, có lập luận rõ tác động tích cực và gắn trách nhiệm xã hội.',
    samplePoints:
      'Ví dụ hợp lệ: Trung thực trong học tập/thi cử (chống bệnh hình thức); tiết kiệm tài nguyên chung (chống lãng phí); minh bạch trong hoạt động đoàn thể/tình nguyện (chống chủ nghĩa cá nhân, vô cảm); góp ý xây dựng đúng quy trình.',
    explanation:
      'Sức mạnh xây dựng xã hội XHCN và đẩy lùi các rào cản tiêu cực bắt đầu từ những hành động cụ thể, trung thực, tiết kiệm và có trách nhiệm của mỗi sinh viên.',
    rubricCriteria: [
      { ratio: 1, points: 250, label: 'Xuất sắc (100%)', desc: 'Hành động cụ thể, khả thi với sinh viên, lập luận rõ tác động tích cực và gắn chống rào cản cụ thể.' },
      { ratio: 0.75, points: 190, label: 'Tốt (75%)', desc: 'Hành động cụ thể, đúng tinh thần trách nhiệm sinh viên nhưng lập luận liên hệ xã hội còn ngắn.' },
      { ratio: 0.5, points: 125, label: 'Đạt (50%)', desc: 'Ý tưởng đúng nhưng còn chung chung (vd chỉ nói “học giỏi, sống tốt” chưa chỉ ra việc làm cụ thể).' },
      { ratio: 0, points: 0, label: 'Chưa đạt (0%)', desc: 'Không đưa ra được câu trả lời trong thời gian quy định hoặc lạc đề.' }
    ],
    knowledgeScroll: {
      eliminateOptionIndex: null,
      clue: 'Hãy chọn một việc làm nhỏ nhưng cụ thể gắn với đời sống sinh viên (học tập trung thực, tiết kiệm, minh bạch, hoặc hoạt động cộng đồng).'
    }
  }
];
