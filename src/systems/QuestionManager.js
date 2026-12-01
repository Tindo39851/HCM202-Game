import { QUESTION_TYPES } from '../config/constants.js';
import { phase1Questions } from '../data/phase1.js';
import { phase2Questions } from '../data/phase2.js';
import { phase3Questions } from '../data/phase3.js';
import { phase4Questions } from '../data/phase4.js';
import { phase5Questions } from '../data/phase5.js';
import { tiebreakerQuestions } from '../data/tiebreaker.js';

const ALL_QUESTIONS = [
  ...phase1Questions,
  ...phase2Questions,
  ...phase3Questions,
  ...phase4Questions,
  ...phase5Questions
];

/**
 * Lấy toàn bộ 25 câu hỏi trong 5 Phase.
 */
export function getAllQuestions() {
  return ALL_QUESTIONS;
}

/**
 * Lấy câu hỏi theo chỉ số toàn cục (0-based).
 */
export function getQuestionByIndex(index) {
  if (index < 0 || index >= ALL_QUESTIONS.length) return null;
  return ALL_QUESTIONS[index];
}

/**
 * Lấy câu hỏi theo ID (vd: "Q1", "Q19", "Q25").
 */
export function getQuestionById(questionId) {
  return ALL_QUESTIONS.find((q) => q.id === questionId) || null;
}

/**
 * Lấy danh sách câu hỏi của một Phase cụ thể.
 */
export function getQuestionsByPhase(phaseId) {
  return ALL_QUESTIONS.filter((q) => q.phase === phaseId);
}

/**
 * Lấy danh sách câu hỏi phụ Tie-breaker (TB-1..TB-3).
 */
export function getTiebreakerQuestions() {
  return tiebreakerQuestions;
}

export function getTiebreakerByIndex(index) {
  if (index < 0 || index >= tiebreakerQuestions.length) return null;
  return tiebreakerQuestions[index];
}

/**
 * Kiểm tra lựa chọn của đội có đúng đáp án chuẩn hay không.
 */
export function isChoiceCorrect(question, choice) {
  if (!question || choice === null || choice === undefined) return false;
  if (question.type === QUESTION_TYPES.MATCHING || question.type === QUESTION_TYPES.ARRANGE_ORDER) {
    return choice === 'correct';
  }
  if (question.type === QUESTION_TYPES.FILL_BLANK || question.type === QUESTION_TYPES.BOSS_OPEN) {
    if (choice === 'correct') return true;
    if (choice === 'wrong') return false;
  }
  if (question.correctAnswer === null || question.correctAnswer === undefined) {
    return false;
  }
  return Number(choice) === Number(question.correctAnswer);
}
