// hexcard 自定义组件：3D 翻牌 + 海克斯卡面 + 中央徽标 + 稀有度光效
var cfg = require('../../config.js')
var emb = require('../../utils/emblems.js')

Component({
  properties: {
    card: { type: Object, value: null },
    revealed: { type: Boolean, value: false },
  },
  data: {
    d: null, // 展示用派生数据
  },
  lifetimes: {
    attached: function () {
      this.compute()
    },
  },
  observers: {
    card: function () {
      this.compute()
    },
  },
  methods: {
    compute: function () {
      var card = this.data.card
      if (!card || !card.id) return
      var rarity = cfg.RARITY_META[card.rarity] || cfg.RARITY_META.common
      var intensity =
        cfg.INTENSITY_META[card.intensity] || cfg.INTENSITY_META.light
      var cat = cfg.CATEGORY_META[card.category] || { label: '', emoji: '' }
      var isHextech = card.rarity === 'hextech'
      this.setData({
        d: {
          name: card.name,
          flavor: card.flavor,
          effect: card.effect,
          ruling: card.ruling,
          safety: card.safety,
          doublesText: card.doublesOk ? '单/双打皆可' : '仅单打',
          rarityLabel: rarity.label,
          rarityColor: rarity.color,
          rarityGlow: rarity.glow,
          ring: rarity.ring,
          ribbonBg: isHextech
            ? 'linear-gradient(135deg,#2DD4DF,#7C5CFF)'
            : rarity.color,
          catLabel: cat.label,
          catEmoji: cat.emoji,
          intensityLabel: intensity.label,
          intensityColor: intensity.color,
          intensityBg: intensity.color + '1a',
          emblem: emb.emblemDataUri(card, rarity.color),
          hexFrame: emb.hexFrameDataUri(rarity.color),
        },
      })
    },
    onTap: function () {
      if (!this.data.revealed) {
        this.triggerEvent('reveal')
      }
    },
  },
})
