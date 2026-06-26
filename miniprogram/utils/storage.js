// 本地持久化（对应 Web 版 storage.ts），用 wx 同步存储

var cfg = require('../config.js')
var SETTINGS_KEY = 'shuttlehex:settings'
var COUNT_KEY = 'shuttlehex:count'
var ROTATION_KEY = 'shuttlehex:rotation'

function loadSettings() {
  try {
    var raw = wx.getStorageSync(SETTINGS_KEY)
    if (!raw) return Object.assign({}, cfg.DEFAULT_SETTINGS)
    return Object.assign({}, cfg.DEFAULT_SETTINGS, raw)
  } catch (e) {
    return Object.assign({}, cfg.DEFAULT_SETTINGS)
  }
}

function saveSettings(settings) {
  try {
    wx.setStorageSync(SETTINGS_KEY, settings)
  } catch (e) {}
}

function loadDrawCount() {
  try {
    var raw = Number(wx.getStorageSync(COUNT_KEY))
    if (raw === 1 || raw === 2 || raw === 3) return raw
  } catch (e) {}
  return cfg.DEFAULT_DRAW_COUNT
}

function saveDrawCount(count) {
  try {
    wx.setStorageSync(COUNT_KEY, count)
  } catch (e) {}
}

// 多人转：整页状态暂存（退出再回来不丢）
function loadRotation() {
  try {
    return wx.getStorageSync(ROTATION_KEY) || null
  } catch (e) {
    return null
  }
}

function saveRotation(state) {
  try {
    wx.setStorageSync(ROTATION_KEY, state)
  } catch (e) {}
}

module.exports = {
  loadSettings: loadSettings,
  saveSettings: saveSettings,
  loadDrawCount: loadDrawCount,
  saveDrawCount: saveDrawCount,
  loadRotation: loadRotation,
  saveRotation: saveRotation,
}

