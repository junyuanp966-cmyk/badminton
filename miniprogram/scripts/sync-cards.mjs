// 从 Web 项目的唯一来源 src/data/cards.json 生成小程序用的 data/cards.js。
// 用法（在 工程项目3 目录下）：node miniprogram/scripts/sync-cards.mjs
// 这样牌库只维护一份（cards.json），小程序与网页版保持一致。

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const SRC = resolve(__dirname, '../../src/data/cards.json')
const OUT = resolve(__dirname, '../data/cards.js')

const CATEGORIES = ['movement', 'stroke', 'position', 'status', 'fun']
const RARITIES = ['common', 'rare', 'epic', 'legendary', 'hextech']
const INTENSITIES = ['light', 'medium', 'heavy']

const raw = JSON.parse(readFileSync(SRC, 'utf8'))
const seen = new Set()
const valid = []
for (let i = 0; i < raw.length; i++) {
  const c = raw[i]
  const where = `第 ${i + 1} 张(id=${c && c.id})`
  if (!c || !c.id || !c.name || !c.effect || !c.ruling) {
    console.warn(`跳过 ${where}：缺少必填字段`)
    continue
  }
  if (!CATEGORIES.includes(c.category)) {
    console.warn(`跳过 ${where}：category 非法 ${c.category}`)
    continue
  }
  if (!RARITIES.includes(c.rarity)) {
    console.warn(`跳过 ${where}：rarity 非法 ${c.rarity}`)
    continue
  }
  if (!INTENSITIES.includes(c.intensity)) {
    console.warn(`跳过 ${where}：intensity 非法 ${c.intensity}`)
    continue
  }
  if (seen.has(c.id)) {
    console.warn(`跳过 ${where}：重复 id`)
    continue
  }
  seen.add(c.id)
  valid.push({
    id: c.id,
    name: c.name,
    category: c.category,
    rarity: c.rarity,
    intensity: c.intensity,
    target: 'strong',
    effect: c.effect,
    ruling: c.ruling,
    safety: c.safety || '',
    doublesOk: c.doublesOk !== false,
    highRisk: c.highRisk === true,
    flavor: c.flavor || '',
  })
}

const banner =
  '// 此文件由 scripts/sync-cards.mjs 从 ../../src/data/cards.json 自动生成。\n' +
  '// 请勿手改；改牌库请改 cards.json 后重新运行同步脚本。\n\n'
const body = 'module.exports = ' + JSON.stringify(valid, null, 2) + '\n'
writeFileSync(OUT, banner + body, 'utf8')
console.log(`已生成 ${OUT}，共 ${valid.length} 张卡。`)
