var storage = require('../../utils/storage.js')
var draw = require('../../utils/draw.js')

Page({
  data: {
    count: 1,
    settings: {},
    cards: [],
    revealed: [],
    active: 0,
    multi: false,
    allRevealed: false,
  },

  onLoad: function (options) {
    var count = Number(options && options.count) || 1
    if (count < 1) count = 1
    if (count > 3) count = 3
    var settings = storage.loadSettings()
    this.setData({ count: count, settings: settings })
    this.deal()
  },

  // 发牌（首抽 / 再抽）
  deal: function () {
    var cards = draw.drawCards(this.data.settings, this.data.count)
    var revealed = cards.map(function () {
      return false
    })
    this.setData({
      cards: cards,
      revealed: revealed,
      active: 0,
      multi: cards.length > 1,
      allRevealed: false,
    })
  },

  onSwiperChange: function (e) {
    this.setData({ active: e.detail.current })
  },

  onReveal: function (e) {
    var i = Number(e.currentTarget.dataset.index)
    if (this.data.revealed[i]) return
    var key = 'revealed[' + i + ']'
    var patch = {}
    patch[key] = true
    this.setData(patch)
    this.refreshAllRevealed()
  },

  revealAll: function () {
    var revealed = this.data.cards.map(function () {
      return true
    })
    this.setData({ revealed: revealed, allRevealed: true })
  },

  refreshAllRevealed: function () {
    var all = this.data.revealed.every(function (v) {
      return v
    })
    if (all !== this.data.allRevealed) this.setData({ allRevealed: all })
  },

  reroll: function (e) {
    var i = Number(e.currentTarget.dataset.index)
    var currentIds = this.data.cards.map(function (c) {
      return c.id
    })
    var next = draw.rerollOne(this.data.settings, currentIds)
    if (!next) {
      wx.showToast({ title: '牌库已抽空', icon: 'none' })
      return
    }
    var ck = 'cards[' + i + ']'
    var rk = 'revealed[' + i + ']'
    var patch = {}
    patch[ck] = next
    patch[rk] = false
    this.setData(patch)
    this.refreshAllRevealed()
  },

  drawAgain: function () {
    this.deal()
  },

  goHome: function () {
    wx.navigateBack({ delta: 1 })
  },
})
