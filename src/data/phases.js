/**
 * Metadata 5 Phase bám sát docs/01-GDD.md.
 */
export const PHASES = [
  {
    id: 1,
    code: 'PHASE 01',
    title: 'THE ORIGIN',
    subtitle: 'Khởi nguồn CNXH',
    topic: 'Quan niệm Hồ Chí Minh về chủ nghĩa xã hội',
    goal: 'Hiểu CNXH là gì và mục tiêu cao nhất hướng đến con người.',
    specialMechanism: 'Trả lời đúng Câu 5 để thắp sáng và mở cánh cổng làng sang khu vực tiếp theo.',
    unlockConditionText: 'Có ít nhất 1 đội trả lời đúng Câu 5 (Mở cổng làng).',
    mapPos: { x: 200, y: 470 },
    implementedInSlice: true
  },
  {
    id: 2,
    code: 'PHASE 02',
    title: 'THE JOURNEY',
    subtitle: 'Con đường tất yếu',
    topic: 'Tính tất yếu khách quan của quá độ lên CNXH ở Việt Nam',
    goal: 'Nhận diện các cơ sở lý luận và thực tiễn.',
    specialMechanism: 'Thu thập đủ 4 mảnh bản đồ (Q6–Q9) và vượt Boss Q10 để mở cánh cửa sang Phase 03.',
    unlockConditionText: 'Thu thập đủ 4/4 mảnh bản đồ và có ít nhất 1 đội vượt Câu 10.',
    mapPos: { x: 420, y: 310 },
    implementedInSlice: true
  },
  {
    id: 3,
    code: 'PHASE 03',
    title: 'FOUR PILLARS',
    subtitle: 'Bốn trụ cột xã hội',
    topic: 'Bốn đặc trưng cơ bản của CNXH',
    goal: 'Phân biệt và ghi nhớ bốn đặc trưng.',
    specialMechanism: 'Thắp sáng đủ 4 căn phòng đại diện cho bốn đặc trưng và vượt Câu 15.',
    unlockConditionText: 'Thắp sáng đủ 4/4 căn phòng trụ cột và có ít nhất 1 đội vượt Câu 15.',
    mapPos: { x: 640, y: 440 },
    implementedInSlice: true
  },
  {
    id: 4,
    code: 'PHASE 04',
    title: 'BUILD THE FUTURE',
    subtitle: 'Xây dựng tương lai',
    topic: 'Biểu hiện xây dựng CNXH ở Việt Nam hiện nay và trách nhiệm sinh viên',
    goal: 'Vận dụng kiến thức vào thực tế.',
    specialMechanism: 'Mở khóa 4 công trình thành phố (Trường học, Bệnh viện, Khu dân cư, Trung tâm cộng đồng).',
    unlockConditionText: 'Mở khóa đủ 4/4 công trình minh họa thành phố (Q16–Q20).',
    mapPos: { x: 860, y: 290 },
    implementedInSlice: true
  },
  {
    id: 5,
    code: 'PHASE 05',
    title: 'THE FINAL CHALLENGE',
    subtitle: 'Thử thách cuối cùng',
    topic: 'Vận dụng, phản biện và liên hệ thực tiễn',
    goal: 'Phân tích, lập luận và đối đầu Boss rào cản.',
    specialMechanism: 'Boss Battle (Quan liêu, Tham nhũng, Lãng phí, Chủ nghĩa cá nhân) với thanh HP 100%.',
    unlockConditionText: 'Hoàn thành cả 5 thử thách Boss (Q21–Q25) để bước vào lễ tổng kết.',
    mapPos: { x: 1080, y: 420 },
    implementedInSlice: true
  }
];
