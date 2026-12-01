import { QUESTION_TYPES } from '../config/constants.js';

/**
 * Dữ liệu 5 câu hỏi Phase 04 - Build the Future (bám sát docs/06-QUESTIONS-BANK.md).
 */
export const phase4Questions = [
  {
    id: 'Q16',
    phase: 4,
    orderInPhase: 1,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 25,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Chính sách nào sau đây thể hiện rõ sự quan tâm đến an sinh xã hội trong xây dựng CNXH hiện nay?',
    options: [
      'Cắt giảm toàn bộ dịch vụ y tế công cộng',
      'Hỗ trợ nhà ở, giảm nghèo, bảo hiểm y tế',
      'Thu phí giáo dục phổ thông ở mức cao đồng loạt',
      'Bỏ mặc các vùng khó khăn tự xoay xở'
    ],
    correctAnswer: 1,
    correctLabel: 'B. Hỗ trợ nhà ở, giảm nghèo, bảo hiểm y tế',
    explanation:
      'Các chính sách an sinh xã hội như hỗ trợ nhà ở, giảm nghèo bền vững và mở rộng bảo hiểm y tế thể hiện mục tiêu chăm lo đời sống nhân dân.',
    knowledgeScroll: {
      eliminateOptionIndex: 0,
      clue: 'Chọn nhóm chính sách trực tiếp bảo vệ sức khỏe, chỗ ở và người có hoàn cảnh khó khăn.'
    }
  },
  {
    id: 'Q17',
    phase: 4,
    orderInPhase: 2,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Multiple Choice',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 25,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Nội dung nào sau đây thể hiện quyền làm chủ của nhân dân trong đời sống cơ sở hiện nay?',
    options: [
      'Cơ quan tự quyết, không cần công khai với dân',
      'Dân biết, dân bàn, dân làm, dân kiểm tra, dân giám sát, dân thụ hưởng',
      'Chỉ thông báo kết quả sau khi đã thực hiện xong',
      'Giao toàn bộ quyết định cộng đồng cho một cá nhân'
    ],
    correctAnswer: 1,
    correctLabel: 'B. Dân biết, dân bàn, dân làm, dân kiểm tra, dân giám sát, dân thụ hưởng',
    explanation:
      'Phương châm “Dân biết, dân bàn, dân làm, dân kiểm tra, dân giám sát, dân thụ hưởng” cụ thể hóa quyền làm chủ của nhân dân ở cơ sở.',
    knowledgeScroll: {
      eliminateOptionIndex: 2,
      clue: 'Phương châm nổi tiếng gồm 6 vế bắt đầu đều bằng chữ “Dân…”.'
    }
  },
  {
    id: 'Q18',
    phase: 4,
    orderInPhase: 3,
    type: QUESTION_TYPES.TRUE_FALSE,
    typeLabel: 'True / False',
    difficulty: 'normal',
    basePoints: 100,
    timeLimit: 15,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Phát triển kinh tế cần gắn với tiến bộ xã hội và bảo đảm đời sống của nhân dân.',
    options: ['Đúng', 'Sai'],
    correctAnswer: 0,
    correctLabel: 'Đúng',
    explanation:
      'Kinh tế là nền tảng nhưng phải gắn chặt với tiến bộ, công bằng xã hội và nâng cao chất lượng sống của người dân, không chạy theo tăng trưởng đơn thuần.',
    knowledgeScroll: {
      eliminateOptionIndex: null,
      clue: 'Kinh tế phát triển để phục vụ ai? Hãy nhớ mục tiêu cao nhất ở Phase 01.'
    }
  },
  {
    id: 'Q19',
    phase: 4,
    orderInPhase: 4,
    type: QUESTION_TYPES.ARRANGE_ORDER,
    typeLabel: 'Arrange Order — Sắp xếp trình tự',
    difficulty: 'arrange',
    basePoints: 200,
    timeLimit: 35,
    loseLifeOnWrong: false,
    isOpenEnded: false,
    prompt: 'Sắp xếp 6 hoạt động trong phương châm dân chủ ở cơ sở theo đúng thứ tự từ đầu đến cuối.',
    arrangeItems: [
      'Dân kiểm tra',
      'Dân làm',
      'Dân thụ hưởng',
      'Dân biết',
      'Dân giám sát',
      'Dân bàn'
    ],
    correctOrder: [
      'Dân biết',
      'Dân bàn',
      'Dân làm',
      'Dân kiểm tra',
      'Dân giám sát',
      'Dân thụ hưởng'
    ],
    correctAnswer: '1. Dân biết → 2. Dân bàn → 3. Dân làm → 4. Dân kiểm tra → 5. Dân giám sát → 6. Dân thụ hưởng',
    correctLabel: '1. Dân biết → 2. Dân bàn → 3. Dân làm → 4. Dân kiểm tra → 5. Dân giám sát → 6. Dân thụ hưởng',
    explanation:
      'Quy trình bắt đầu từ tiếp cận thông tin (biết), thảo luận (bàn), tham gia thực hiện (làm), theo dõi đánh giá (kiểm tra, giám sát) và cuối cùng là hưởng thành quả (thụ hưởng).',
    knowledgeScroll: {
      eliminateOptionIndex: null,
      clue: 'Thẻ đầu tiên là “Dân biết” và thẻ kết thúc thành quả là “Dân thụ hưởng”.'
    }
  },
  {
    id: 'Q20',
    phase: 4,
    orderInPhase: 5,
    type: QUESTION_TYPES.SCENARIO,
    typeLabel: 'Scenario Challenge — Công trình cuối',
    difficulty: 'boss',
    basePoints: 250,
    timeLimit: 30,
    loseLifeOnWrong: true,
    isOpenEnded: false,
    prompt: 'Trong giai đoạn xây dựng xã hội phát triển hiện nay, sinh viên có thể góp phần thiết thực bằng cách nào?',
    options: [
      'Học tập, rèn luyện, sống có trách nhiệm và tham gia hoạt động cộng đồng',
      'Chỉ tập trung quyền lợi cá nhân, thờ ơ với các vấn đề tập thể và cộng đồng',
      'Chờ đợi xã hội hoàn thiện sẵn rồi mới bắt đầu đóng góp',
      'Tham gia mạng xã hội để lan truyền thông tin chưa kiểm chứng'
    ],
    correctAnswer: 0,
    correctLabel: 'A. Học tập, rèn luyện, sống có trách nhiệm và tham gia hoạt động cộng đồng',
    explanation:
      'Trách nhiệm thiết thực của sinh viên bắt đầu từ việc học tập nghiêm túc, rèn luyện đạo đức – kỹ năng, sống có trách nhiệm và tích cực đóng góp cho cộng đồng.',
    knowledgeScroll: {
      eliminateOptionIndex: 2,
      clue: 'Đóng góp của sinh viên gắn với hai chữ “rèn luyện” và “trách nhiệm cộng đồng”.'
    }
  }
];
