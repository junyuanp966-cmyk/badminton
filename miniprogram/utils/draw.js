// 抽卡引擎（对应 Web 版 src/lib/draw.ts）：加权随机、无放回、可无限换牌

const CARDS = require('../data/cards.js')
const { RARITY_META } = require('../config.js')

function buildPool(settings) {
  return CARDS.filter(function (card) {
    if (settings.safeMode && card.highRisk) return false
    if (settings.doublesMode && !card.doublesOk) return false
    return true
  })
}

function weightedPick(pool) {
  var weights = pool.map(function (c) {
    return RARITY_META[c.rarity].weight
  })
  var total = weights.reduce(function (a, b) {
    return a + b
  }, 0)
  var r = Math.random() * total
  for (var i = 0; i < pool.length; i++) {
    r -= weights[i]
    if (r <= 0) return i
  }
  return pool.length - 1
}

// 抽 count 张不重复的卡，excludeIds 用于换牌时排除已在场的
function drawCards(settings, count, excludeIds) {
  excludeIds = excludeIds || []
  var pool = buildPool(settings).filter(function (c) {
    return excludeIds.indexOf(c.id) === -1
  })
  var picked = []
  var working = pool.slice()
  var n = Math.min(count, working.length)
  for (var i = 0; i < n; i++) {
    var idx = weightedPick(working)
    picked.push(working[idx])
    working.splice(idx, 1)
  }
  return picked
}

// 换一张：补抽一张，排除当前在场的所有卡；抽干返回 null
function rerollOne(settings, currentIds) {
  var result = drawCards(settings, 1, currentIds)
  return result.length ? result[0] : null
}

module.exports = { buildPool: buildPool, drawCards: drawCards, rerollOne: rerollOne }
