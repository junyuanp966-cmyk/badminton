// 把粘贴的报名文本解析成选手数组 [{id, name, level}]
// 兼容形如：
//   1.【2.0】鲍里索夫 🌿
//   2.【2.5】MoNdAInaI 🌿
// 也兼容只有名字一行一个；会跳过"赢等级…"/"场地号："/"已报名："等表头。
//
// 策略：优先采用"带序号或带【等级】"的结构化行；只要有这类行，就忽略其它裸行
// （表头通常是裸行）。仅当完全没有结构化行时，才把每个非表头行当作名字。

function cleanName(line) {
  var name = line
    .replace(/^\s*\d+\s*[.、)）]\s*/, '') // 去序号前缀
    .replace(/【[^】]*】/g, '') // 去【等级】
    .replace(/\[[^\]]*\]/g, '') // 去[等级]
  // 仅保留 中文/英文/数字/常见名字符
  name = name.replace(/[^一-龥A-Za-z0-9·_\- ]/g, '').trim()
  return name
}

function getLevel(line) {
  var m =
    line.match(/【\s*([0-9]+(?:\.[0-9]+)?)\s*】/) ||
    line.match(/\[\s*([0-9]+(?:\.[0-9]+)?)\s*\]/)
  return m ? parseFloat(m[1]) : null
}

function parsePlayers(text) {
  if (!text) return []
  var lines = String(text).split(/\r?\n/)

  var structured = [] // 带序号或【等级】的行
  var bare = [] // 不含冒号的裸行（可能是名字，也可能是无冒号表头）

  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim()
    if (!line) continue

    var level = getLevel(line)
    var hasLevel = level !== null
    var hasOrdinal = /^\s*\d+\s*[.、)）]/.test(line)
    var hasColon = /[：:]/.test(line)

    if (hasLevel || hasOrdinal) {
      var n1 = cleanName(line)
      if (n1) structured.push({ name: n1, level: level })
    } else if (!hasColon) {
      var n2 = cleanName(line)
      if (n2) bare.push({ name: n2, level: null })
    }
    // 含冒号且非结构化 → 表头，跳过
  }

  var chosen = structured.length ? structured : bare
  return chosen.map(function (p, idx) {
    return { id: 'p' + (idx + 1), name: p.name, level: p.level }
  })
}

module.exports = { parsePlayers: parsePlayers }
