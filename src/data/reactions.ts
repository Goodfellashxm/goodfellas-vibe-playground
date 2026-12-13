import type { ReactionPreset } from '../types/site'

/** 顶部原子朋克控制台趣味按键（纯本地前端交互，无评论/数据提交，符合个人站点备案规范） */
export const reactionPresets: ReactionPreset[] = [
  { id: 'emc', emoji: '⚡', label: '优势在我', initialCount: 36 },
  { id: 'sg', emoji: '🪭', label: '丞相起峰', initialCount: 31 },
  { id: 'ra2', emoji: '🚩', label: '直接投降', initialCount: 41 },
  { id: 'math', emoji: '📐', label: '持观望态度', initialCount: 27 },
  { id: 'fish', emoji: '🐟', label: '干饭跑路', initialCount: 39 },
]
