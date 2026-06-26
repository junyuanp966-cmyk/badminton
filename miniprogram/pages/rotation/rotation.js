var storage = require('../../utils/storage.js')
var parser = require('../../utils/parsePlayers.js')
var sched = require('../../utils/scheduler.js')

var SAMPLE =
  '赢等级实物徽章2-2.5\n场地号：用球比赛3\n已报名：(7/7人 6男1女)\n' +
  '1.【100】江淮 🌿\n2.【2.5】小黑 🌿\n3.【2.5】老杨 🌿\n' +
  '4.【99】蛋饼 🌿\n5.【2.5】神秘人1 🌿\n6.【2.0】Rye 🎀\n7.【2.0】郭仕hao 🌿'

Page({
  data: {
    text: '',
    players: [],
    matchCount: 0,
    balance: false,
    parallel: true,
    schedule: [],
    scores: [], // [{a:'',b:''}]
    rows: [], // 渲染用
    perPerson: 0,
    newName: '',
    newLevel: '',
    activeTab: 'schedule', // schedule | ranking
    ranking: [],
    rankReady: false,
    samplePlaceholder:
      '把群里的报名名单整段粘进来，例如：\n' + SAMPLE,
  },

  onLoad: function () {
    var s = storage.loadRotation()
    if (s) {
      var players = s.players || []
      var schedule = s.schedule || []
      var scores = s.scores || []
      var parallel = s.parallel !== false
      var rk = this.buildRanking(players, schedule, scores)
      this.setData({
        text: s.text || '',
        players: players,
        matchCount: s.matchCount || 0,
        balance: !!s.balance,
        parallel: parallel,
        schedule: schedule,
        scores: scores,
        rows: this.buildRows(players, schedule, scores, parallel),
        perPerson: this.calcPerPerson(s.matchCount || 0, players.length),
        activeTab: s.activeTab === 'ranking' ? 'ranking' : 'schedule',
        ranking: rk.list,
        rankReady: rk.ready,
      })
    }
  },

  persist: function () {
    storage.saveRotation({
      text: this.data.text,
      players: this.data.players,
      matchCount: this.data.matchCount,
      balance: this.data.balance,
      parallel: this.data.parallel,
      schedule: this.data.schedule,
      scores: this.data.scores,
      activeTab: this.data.activeTab,
    })
  },

  switchTab: function (e) {
    var tab = e.currentTarget.dataset.tab
    if (tab === this.data.activeTab) return
    this.setData({ activeTab: tab })
    this.persist()
  },

  onInputText: function (e) {
    this.setData({ text: e.detail.value })
    this.persist()
  },

  fillSample: function () {
    this.setData({ text: SAMPLE })
    this.persist()
  },

  clearText: function () {
    this.setData({ text: '' })
    this.persist()
  },

  // 解析名单
  doParse: function () {
    var players = parser.parsePlayers(this.data.text)
    if (!players.length) {
      wx.showToast({ title: '没解析到人，检查格式', icon: 'none' })
      return
    }
    var mc = this.data.matchCount || sched.recommendMatches(players.length)
    this.setData({
      players: players,
      matchCount: mc,
      schedule: [],
      scores: [],
      rows: [],
      perPerson: this.calcPerPerson(mc, players.length),
    })
    this.persist()
    wx.showToast({ title: '解析到 ' + players.length + ' 人', icon: 'success' })
  },

  onNewName: function (e) {
    this.setData({ newName: e.detail.value })
  },
  onNewLevel: function (e) {
    this.setData({ newLevel: e.detail.value })
  },

  // 直接输入名字加人（等级选填）
  addPlayer: function () {
    var name = (this.data.newName || '').trim()
    if (!name) {
      wx.showToast({ title: '请输入名字', icon: 'none' })
      return
    }
    var lvRaw = (this.data.newLevel || '').trim()
    var level = lvRaw === '' ? null : parseFloat(lvRaw)
    if (level !== null && isNaN(level)) level = null

    var players = this.data.players.slice()
    // 生成不冲突的 id：取现有 p<数字> 的最大值 +1
    var max = 0
    players.forEach(function (p) {
      var m = /^p(\d+)$/.exec(p.id)
      if (m) {
        var n = parseInt(m[1], 10)
        if (n > max) max = n
      }
    })
    players.push({ id: 'p' + (max + 1), name: name, level: level })

    var mc = this.data.matchCount || sched.recommendMatches(players.length)
    this.setData({
      players: players,
      newName: '',
      newLevel: '',
      matchCount: mc,
      schedule: [],
      scores: [],
      rows: [],
      perPerson: this.calcPerPerson(mc, players.length),
    })
    this.persist()
  },

  removePlayer: function (e) {
    var id = e.currentTarget.dataset.id
    var players = this.data.players.filter(function (p) {
      return p.id !== id
    })
    this.setData({
      players: players,
      schedule: [],
      scores: [],
      rows: [],
      perPerson: this.calcPerPerson(this.data.matchCount, players.length),
    })
    this.persist()
  },

  decMatch: function () {
    var v = Math.max(1, (this.data.matchCount || 1) - 1)
    this.setData({
      matchCount: v,
      perPerson: this.calcPerPerson(v, this.data.players.length),
    })
    this.persist()
  },
  incMatch: function () {
    var v = Math.min(60, (this.data.matchCount || 0) + 1)
    this.setData({
      matchCount: v,
      perPerson: this.calcPerPerson(v, this.data.players.length),
    })
    this.persist()
  },

  toggleBalance: function () {
    this.setData({ balance: !this.data.balance })
    this.persist()
  },
  toggleParallel: function () {
    var parallel = !this.data.parallel
    this.setData({
      parallel: parallel,
      rows: this.buildRows(
        this.data.players,
        this.data.schedule,
        this.data.scores,
        parallel,
      ),
    })
    this.persist()
  },

  // 生成 / 重新分配
  generate: function () {
    var players = this.data.players
    if (players.length < 4) {
      wx.showToast({ title: '至少需要 4 人', icon: 'none' })
      return
    }
    var mc = this.data.matchCount || sched.recommendMatches(players.length)
    var schedule = sched.generateSchedule(players, mc, {
      balance: this.data.balance,
      parallel: this.data.parallel,
    })
    var scores = schedule.map(function () {
      return { a: '', b: '' }
    })
    var rk = this.buildRanking(players, schedule, scores)
    this.setData({
      matchCount: mc,
      schedule: schedule,
      scores: scores,
      rows: this.buildRows(players, schedule, scores, this.data.parallel),
      ranking: rk.list,
      rankReady: rk.ready,
    })
    this.persist()
  },

  clearSchedule: function () {
    var rk = this.buildRanking(this.data.players, [], [])
    this.setData({
      schedule: [],
      scores: [],
      rows: [],
      ranking: rk.list,
      rankReady: rk.ready,
    })
    this.persist()
  },

  onScore: function (e) {
    var i = Number(e.currentTarget.dataset.i)
    var side = e.currentTarget.dataset.side
    var val = e.detail.value
    var scores = this.data.scores.slice()
    if (!scores[i]) scores[i] = { a: '', b: '' }
    scores[i] = { a: scores[i].a, b: scores[i].b }
    scores[i][side] = val
    var rk = this.buildRanking(this.data.players, this.data.schedule, scores)
    this.setData({
      scores: scores,
      rows: this.buildRows(
        this.data.players,
        this.data.schedule,
        scores,
        this.data.parallel,
      ),
      ranking: rk.list,
      rankReady: rk.ready,
    })
    this.persist()
  },

  goDraw: function () {
    wx.navigateTo({ url: '/pages/draw/draw?count=1' })
  },

  calcPerPerson: function (matchCount, n) {
    if (!n) return 0
    return Math.round((matchCount * 4) / n)
  },

  buildRows: function (players, schedule, scores, parallel) {
    var nameOf = {}
    players.forEach(function (p) {
      nameOf[p.id] = p.name
    })
    return schedule.map(function (mt, i) {
      var sc = scores[i] || { a: '', b: '' }
      var aHas = sc.a !== '' && sc.a != null
      var bHas = sc.b !== '' && sc.b != null
      var aNum = Number(sc.a)
      var bNum = Number(sc.b)
      var done = aHas && bHas && !isNaN(aNum) && !isNaN(bNum)
      var aWin = false
      var bWin = false
      var draw = false
      if (done) {
        if (aNum > bNum) aWin = true
        else if (bNum > aNum) bWin = true
        else draw = true
      }
      return {
        index: i,
        no: i + 1,
        court: parallel ? (i % 2 === 0 ? 'A' : 'B') : '',
        aNames: [nameOf[mt.teamA[0]] || '?', nameOf[mt.teamA[1]] || '?'],
        bNames: [nameOf[mt.teamB[0]] || '?', nameOf[mt.teamB[1]] || '?'],
        aScore: sc.a,
        bScore: sc.b,
        aWin: aWin,
        bWin: bWin,
        draw: draw,
        done: done,
      }
    })
  },

  // 排名：胜场↓ → 总得分↓ → 并列同名次
  buildRanking: function (players, schedule, scores) {
    var stat = {}
    players.forEach(function (p) {
      stat[p.id] = {
        id: p.id,
        name: p.name,
        games: 0,
        wins: 0,
        losses: 0,
        pf: 0,
      }
    })
    schedule.forEach(function (mt, i) {
      var sc = scores[i] || { a: '', b: '' }
      var aHas = sc.a !== '' && sc.a != null
      var bHas = sc.b !== '' && sc.b != null
      var aNum = Number(sc.a)
      var bNum = Number(sc.b)
      if (!(aHas && bHas && !isNaN(aNum) && !isNaN(bNum))) return
      var aWin = aNum > bNum
      var bWin = bNum > aNum
      mt.teamA.forEach(function (id) {
        var s = stat[id]
        if (!s) return
        s.games++
        s.pf += aNum
        if (aWin) s.wins++
        else if (bWin) s.losses++
      })
      mt.teamB.forEach(function (id) {
        var s = stat[id]
        if (!s) return
        s.games++
        s.pf += bNum
        if (bWin) s.wins++
        else if (aWin) s.losses++
      })
    })

    var arr = players.map(function (p) {
      return stat[p.id]
    })
    arr.sort(function (a, b) {
      if (b.wins !== a.wins) return b.wins - a.wins
      if (b.pf !== a.pf) return b.pf - a.pf
      return a.name.localeCompare(b.name)
    })

    var rank = 0
    var prevW = null
    var prevP = null
    var ready = false
    arr.forEach(function (s, idx) {
      if (s.games > 0) ready = true
      if (prevW === s.wins && prevP === s.pf) {
        s.rank = rank // 并列
      } else {
        rank = idx + 1
        s.rank = rank
        prevW = s.wins
        prevP = s.pf
      }
      s.medal =
        s.rank === 1 ? '🥇' : s.rank === 2 ? '🥈' : s.rank === 3 ? '🥉' : ''
    })

    return { list: arr, ready: ready }
  },
})
