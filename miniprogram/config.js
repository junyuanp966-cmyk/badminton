// 可调常量与映射表（对应 Web 版 src/lib/config.ts）

const DEFAULT_SETTINGS = {
  safeMode: false, // 默认关闭安全模式（放开高风险卡）
  doublesMode: false,
  disclaimerAccepted: false,
}

const DEFAULT_DRAW_COUNT = 1

const RARITY_META = {
  common: {
    label: '普通',
    weight: 50,
    color: '#B9C2D6',
    glow: 'rgba(185,194,214,0.55)',
    ring: 'rgba(185,194,214,0.9)',
  },
  rare: {
    label: '精良',
    weight: 30,
    color: '#3B82F6',
    glow: 'rgba(59,130,246,0.6)',
    ring: 'rgba(59,130,246,0.95)',
  },
  epic: {
    label: '史诗',
    weight: 14,
    color: '#A855F7',
    glow: 'rgba(168,85,247,0.65)',
    ring: 'rgba(168,85,247,0.95)',
  },
  legendary: {
    label: '传说',
    weight: 5,
    color: '#F4C75B',
    glow: 'rgba(244,199,91,0.7)',
    ring: 'rgba(244,199,91,1)',
  },
  hextech: {
    label: '海克斯',
    weight: 1,
    color: '#2DD4DF',
    glow: 'rgba(45,212,223,0.75)',
    ring: 'rgba(124,92,255,1)',
  },
}

const INTENSITY_META = {
  light: { label: '轻', color: '#4ade80' },
  medium: { label: '中', color: '#fbbf24' },
  heavy: { label: '重', color: '#f87171' },
}

const CATEGORY_META = {
  movement: { label: '移动限制', emoji: '🦶' },
  stroke: { label: '击球限制', emoji: '🏸' },
  position: { label: '站位限制', emoji: '📍' },
  status: { label: '状态负重', emoji: '🎽' },
  fun: { label: '心态趣味', emoji: '🎭' },
}

module.exports = {
  DEFAULT_SETTINGS,
  DEFAULT_DRAW_COUNT,
  RARITY_META,
  INTENSITY_META,
  CATEGORY_META,
}
