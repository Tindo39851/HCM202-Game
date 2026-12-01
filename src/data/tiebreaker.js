import { QUESTION_TYPES, TIEBREAKER_POINTS } from '../config/constants.js';

/**
 * Ngân hàng câu hỏi phụ Tie-breaker (từ PDF thuyết trình — giáo trình trang 54, 55, 57).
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
    prompt: 'Theo Hồ Chí Minh, chủ nghĩa xã hội là xã hội ở giai đoạn nào của chủ nghĩa cộng sản?',
    options: [
      'Giai đoạn cuối.',
      'Giai đoạn cao.',
      'Giai đoạn đầu.',
      'Giai đoạn trung gian.'
    ],
    correctAnswer: 2,
    correctLabel: 'C. Giai đoạn đầu.',
    explanation: 'Giáo trình HCM202, trang 54: Chủ nghĩa xã hội là giai đoạn đầu của chủ nghĩa cộng sản.'
  },
  {
    id: 'TB-2',
    order: 2,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Tie-Breaker 2/3 — Multiple Choice',
    basePoints: TIEBREAKER_POINTS,
    timeLimit: 20,
    loseLifeOnWrong: false,
    prompt: 'Điền vào chỗ trống: “Nhà nước là __________.”',
    options: [
      'Của dân, do dân và vì Đảng.',
      'Của Đảng, do dân và vì dân.',
      'Của dân, do Đảng và vì dân.',
      'Của dân, do dân và vì dân.'
    ],
    correctAnswer: 3,
    correctLabel: 'D. Của dân, do dân và vì dân.',
    explanation: 'Giáo trình HCM202, trang 55: Nhà nước xã hội chủ nghĩa là Nhà nước của dân, do dân và vì dân.'
  },
  {
    id: 'TB-3',
    order: 3,
    type: QUESTION_TYPES.MULTIPLE_CHOICE,
    typeLabel: 'Tie-Breaker 3/3 — Multiple Choice',
    basePoints: TIEBREAKER_POINTS,
    timeLimit: 20,
    loseLifeOnWrong: false,
    prompt: 'Nguyên tắc “không làm thì không hưởng” không áp dụng đối với những đối tượng nào?',
    options: [
      'Những người chưa có khả năng lao động hoặc không còn khả năng lao động.',
      'Những người có khả năng lao động nhưng không lao động.',
      'Những người làm ít.',
      'Những người làm nhiều.'
    ],
    correctAnswer: 0,
    correctLabel: 'A. Những người chưa có khả năng lao động hoặc không còn khả năng lao động.',
    explanation:
      'Giáo trình HCM202, trang 57: Nguyên tắc “không làm thì không hưởng” không áp dụng đối với trẻ em, người già yếu, người chưa hoặc không còn khả năng lao động.'
  }
];
