var storage = require('../../utils/storage.js')
var draw = require('../../utils/draw.js')

Page({
  data: {
    count: 1,
    counts: [1, 2, 3],
    settings: { safeMode: false, doublesMode: false, disclaimerAccepted: false },
    showSettings: false,
    showDisclaimer: false,
    poolSize: 0,
  },

  onLoad: function () {
    var settings = storage.loadSettings()
    this.setData({
      count: storage.loadDrawCount(),
      settings: settings,
      poolSize: draw.buildPool(settings).length,
    })
  },

  selectCount: function (e) {
    var c = Number(e.currentTarget.dataset.c)
    this.setData({ count: c })
    storage.saveDrawCount(c)
  },

  onStart: function () {
    if (!this.data.settings.disclaimerAccepted) {
      this.setData({ showDisclaimer: true })
      return
    }
    this.goDraw()
  },

  acceptDisclaimer: function () {
    var settings = Object.assign({}, this.data.settings, {
      disclaimerAccepted: true,
    })
    storage.saveSettings(settings)
    this.setData({ settings: settings, showDisclaimer: false })
    this.goDraw()
  },

  cancelDisclaimer: function () {
    this.setData({ showDisclaimer: false })
  },

  goDraw: function () {
    wx.navigateTo({ url: '/pages/draw/draw?count=' + this.data.count })
  },

  goRotation: function () {
    wx.navigateTo({ url: '/pages/rotation/rotation' })
  },

  openSettings: function () {
    this.setData({ showSettings: true })
  },
  closeSettings: function () {
    this.setData({ showSettings: false })
  },
  noop: function () {},

  toggleSafe: function () {
    this.updateSetting('safeMode', !this.data.settings.safeMode)
  },
  toggleDoubles: function () {
    this.updateSetting('doublesMode', !this.data.settings.doublesMode)
  },
  updateSetting: function (key, val) {
    var settings = Object.assign({}, this.data.settings)
    settings[key] = val
    storage.saveSettings(settings)
    this.setData({ settings: settings, poolSize: draw.buildPool(settings).length })
  },
})
