// 多人转排场算法（双打 2v2）。
// 目标优先级：
//   1) 出场公平：每个人上场次数尽量均衡（决定"谁该休息"）
//   2) 队友多样：尽量和更多不同的人组队（用户首要诉求）
//   3) 对手多样：尽量和更多不同的人对阵
//   4) 实力配平（可选开关）：让两队总实力接近（即强弱搭配，2.0 配 1.5）
//   5) 双场地并行：相邻两局尽量用不同的人，便于两块场地同时开赛
//
// 做法：每生成一局，枚举所有「4 人组合 × 3 种分队」，按加权代价取最优（贪心）。
// 人数 n 较小（一般 < 24），枚举量完全可接受。

function comb(n, k) {
  if (k < 0 || k > n) return 0
  var r = 1
  for (var i = 0; i < k; i++) r = (r * (n - i)) / (i + 1)
  return Math.round(r)
}

// 推荐局数：让每人平均上场约 4 局
function recommendMatches(n) {
  if (n < 4) return 0
  return Math.max(1, Math.round((n * 4) / 4))
}

function generateSchedule(players, matchCount, options) {
  options = options || {}
  var n = players.length
  if (n < 4 || matchCount < 1) return []

  var ids = players.map(function (p) {
    return p.id
  })

  // 等级表，缺失值用已知等级均值（无任何等级则按 2.0）
  var known = players
    .map(function (p) {
      return p.level
    })
    .filter(function (v) {
      return typeof v === 'number' && !isNaN(v)
    })
  var defLevel = known.length
    ? known.reduce(function (a, b) {
        return a + b
      }, 0) / known.length
    : 2.0
  var level = {}
  players.forEach(function (p) {
    level[p.id] = typeof p.level === 'number' && !isNaN(p.level) ? p.level : defLevel
  })

  // 计数
  var games = {}
  var partner = {}
  var opponent = {}
  ids.forEach(function (id) {
    games[id] = 0
    partner[id] = {}
    opponent[id] = {}
  })
  function pc(a, b, map) {
    return map[a][b] || 0
  }
  function incPair(a, b, map) {
    map[a][b] = (map[a][b] || 0) + 1
    map[b][a] = (map[b][a] || 0) + 1
  }

  // 4 人分成两队的 3 种方式（索引）
  var PAIRINGS = [
    [[0, 1], [2, 3]],
    [[0, 2], [1, 3]],
    [[0, 3], [1, 2]],
  ]

  var schedule = []
  var prev = []

  for (var m = 0; m < matchCount; m++) {
    var isSecondCourt = !!options.parallel && m % 2 === 1
    var best = null
    var bestCost = Infinity

    for (var a = 0; a < n; a++) {
      for (var b = a + 1; b < n; b++) {
        for (var c = b + 1; c < n; c++) {
          for (var d = c + 1; d < n; d++) {
            var four = [ids[a], ids[b], ids[c], ids[d]]
            var gsum = games[four[0]] + games[four[1]] + games[four[2]] + games[four[3]]
            var overlap = 0
            if (isSecondCourt) {
              for (var k = 0; k < 4; k++) {
                if (prev.indexOf(four[k]) >= 0) overlap++
              }
            }
            for (var pi = 0; pi < 3; pi++) {
              var pr = PAIRINGS[pi]
              var a1 = four[pr[0][0]]
              var a2 = four[pr[0][1]]
              var b1 = four[pr[1][0]]
              var b2 = four[pr[1][1]]
              var partnerRepeat = pc(a1, a2, partner) + pc(b1, b2, partner)
              var oppRepeat =
                pc(a1, b1, opponent) +
                pc(a1, b2, opponent) +
                pc(a2, b1, opponent) +
                pc(a2, b2, opponent)
              var skill = 0
              if (options.balance) {
                skill = Math.abs(level[a1] + level[a2] - (level[b1] + level[b2]))
              }
              var cost =
                100000 * gsum +
                1000 * partnerRepeat +
                60 * oppRepeat +
                (options.balance ? 240 * skill : 0) +
                400 * overlap +
                Math.random() * 5 // 轻微随机，避免每次完全相同、利于"重新分配"
              if (cost < bestCost) {
                bestCost = cost
                best = {
                  four: four,
                  teamA: [a1, a2],
                  teamB: [b1, b2],
                }
              }
            }
          }
        }
      }
    }

    // 记账
    incPair(best.teamA[0], best.teamA[1], partner)
    incPair(best.teamB[0], best.teamB[1], partner)
    for (var x = 0; x < 2; x++) {
      for (var y = 0; y < 2; y++) {
        incPair(best.teamA[x], best.teamB[y], opponent)
      }
    }
    best.four.forEach(function (id) {
      games[id] += 1
    })
    prev = best.four
    schedule.push({ teamA: best.teamA, teamB: best.teamB })
  }

  return schedule
}

// 统计每人：上场数、不同队友数、不同对手数
function computeStats(players, schedule) {
  var games = {}
  var partners = {}
  var opps = {}
  players.forEach(function (p) {
    games[p.id] = 0
    partners[p.id] = {}
    opps[p.id] = {}
  })
  schedule.forEach(function (mt) {
    var A = mt.teamA
    var B = mt.teamB
    ;[A, B].forEach(function (team) {
      team.forEach(function (id) {
        games[id] = (games[id] || 0) + 1
      })
    })
    partners[A[0]][A[1]] = 1
    partners[A[1]][A[0]] = 1
    partners[B[0]][B[1]] = 1
    partners[B[1]][B[0]] = 1
    A.forEach(function (x) {
      B.forEach(function (y) {
        opps[x][y] = 1
        opps[y][x] = 1
      })
    })
  })
  return players.map(function (p) {
    return {
      id: p.id,
      name: p.name,
      games: games[p.id] || 0,
      partners: Object.keys(partners[p.id]).length,
      opponents: Object.keys(opps[p.id]).length,
    }
  })
}

module.exports = {
  generateSchedule: generateSchedule,
  recommendMatches: recommendMatches,
  computeStats: computeStats,
  comb: comb,
}
