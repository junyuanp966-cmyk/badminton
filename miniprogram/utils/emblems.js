// 每张卡的简笔线条徽标（与 Web 版 CardEmblem 同款路径）。
// 这里存的是 0 0 48 48 画布内的 SVG 内容字符串；{C} 会被替换成卡片稀有度色。
// emblemDataUri(card, color) 返回可直接用于 <image src> 的 data:image/svg+xml URI。

var EMBLEMS = {
  'mv-jump':
    '<circle cx="24" cy="34" r="5"/><line x1="24" y1="29" x2="24" y2="15"/><polyline points="17,22 24,14 31,22"/>',
  'mv-crab':
    '<line x1="10" y1="24" x2="38" y2="24"/><polyline points="16,17 9,24 16,31"/><polyline points="32,17 39,24 32,31"/>',
  'mv-onefoot':
    '<path d="M13 28 L13 18 L20 23 L24 15 L28 23 L35 18 L35 28 Z"/><line x1="24" y1="28" x2="24" y2="40"/>',
  'mv-slowmo':
    '<path d="M24 24 m-9 0 a9 9 0 1 0 18 0 a6 6 0 1 0 -12 0 a3 3 0 1 0 6 0"/>',
  'mv-nofront':
    '<rect x="12" y="12" width="24" height="24" rx="3"/><line x1="20" y1="12" x2="20" y2="36"/><line x1="28" y1="12" x2="28" y2="36"/>',
  'mv-noback':
    '<line x1="12" y1="24" x2="36" y2="24"/><polyline points="20,15 11,24 20,33"/>',
  'mv-touchline':
    '<line x1="10" y1="39" x2="38" y2="39"/><line x1="24" y1="12" x2="24" y2="34"/><polyline points="18,28 24,35 30,28"/>',
  'mv-recenter':
    '<circle cx="24" cy="24" r="13"/><circle cx="24" cy="24" r="6"/><circle cx="24" cy="24" r="1.6" fill="{C}"/>',
  'mv-bigstride':
    '<circle cx="24" cy="10" r="3"/><line x1="24" y1="13" x2="24" y2="23"/><path d="M24 23 L14 37"/><path d="M24 23 L33 30 L33 37"/>',
  'mv-spin':
    '<path d="M35 24 a11 11 0 1 1 -4 -8"/><polyline points="31,9 32,17 24,17"/>',

  'st-backhand':
    '<ellipse cx="22" cy="18" rx="9" ry="11"/><line x1="25" y1="28" x2="31" y2="40"/>',
  'st-lowonly':
    '<line x1="12" y1="37" x2="36" y2="37"/><line x1="24" y1="13" x2="24" y2="32"/><polyline points="18,26 24,32 30,26"/>',
  'st-nosmash':
    '<line x1="24" y1="12" x2="24" y2="30"/><polyline points="18,24 24,30 30,24"/><line x1="13" y1="13" x2="35" y2="35"/>',
  'st-highclear':
    '<circle cx="24" cy="24" r="13"/><line x1="16" y1="20" x2="21" y2="20"/><line x1="27" y1="20" x2="32" y2="20"/><path d="M17 28 Q24 33 31 28"/>',
  'st-onepress':
    '<circle cx="24" cy="25" r="12"/><line x1="24" y1="10" x2="24" y2="6"/><line x1="24" y1="25" x2="24" y2="17"/><line x1="24" y1="25" x2="30" y2="28"/>',
  'st-noflat':
    '<path d="M24 7 L28 18 L39 16 L31 25 L39 33 L28 31 L24 41 L20 31 L9 33 L17 25 L9 16 L20 18 Z"/>',
  'st-alternate':
    '<circle cx="24" cy="24" r="13"/><path d="M24 11 a6.5 6.5 0 0 1 0 13 a6.5 6.5 0 0 0 0 13 a13 13 0 0 1 0 -26"/><circle cx="24" cy="17.5" r="1.6" fill="{C}"/>',
  'st-deeponly':
    '<line x1="9" y1="24" x2="34" y2="24"/><polyline points="27,16 35,24 27,32"/><line x1="38" y1="12" x2="38" y2="36"/>',
  'st-twohand':
    '<line x1="24" y1="8" x2="24" y2="33"/><line x1="16" y1="29" x2="32" y2="29"/><circle cx="20" cy="38" r="2.2"/><circle cx="28" cy="38" r="2.2"/>',
  'st-serveclear':
    '<path d="M11 35 Q24 5 37 23"/><polyline points="31,18 37,23 37,16"/>',

  'ps-center':
    '<line x1="13" y1="35" x2="35" y2="13"/><polyline points="26,13 35,13 35,22"/>',

  'sx-count3':
    '<path d="M11 14 H37 V29 H22 L15 36 V29 H11 Z"/><circle cx="18" cy="21.5" r="1.4" fill="{C}"/><circle cx="24" cy="21.5" r="1.4" fill="{C}"/><circle cx="30" cy="21.5" r="1.4" fill="{C}"/>',
  'sx-handchest':
    '<path d="M24 36 C10 26 13 13 24 21 C35 13 38 26 24 36 Z"/>',
  'sx-eyesshut':
    '<path d="M11 23 Q24 33 37 23"/><line x1="15" y1="28" x2="13" y2="32"/><line x1="24" y1="31" x2="24" y2="35"/><line x1="33" y1="28" x2="35" y2="32"/>',
  'sx-hold':
    '<line x1="14" y1="24" x2="34" y2="24"/><rect x="7" y="17" width="6" height="14" rx="1.5"/><rect x="35" y="17" width="6" height="14" rx="1.5"/>',
  'sx-exhold':
    '<rect x="13" y="16" width="22" height="23" rx="5"/><path d="M18 16 V11 H30 V16"/><line x1="13" y1="27" x2="35" y2="27"/>',
  'sx-squat':
    '<circle cx="24" cy="10" r="3"/><line x1="24" y1="13" x2="24" y2="22"/><path d="M24 22 L16 28 L16 37"/><path d="M24 22 L32 28 L32 37"/>',
  'sx-jumpingjack':
    '<circle cx="24" cy="9" r="3"/><line x1="24" y1="12" x2="24" y2="26"/><line x1="24" y1="16" x2="12" y2="10"/><line x1="24" y1="16" x2="36" y2="10"/><line x1="24" y1="26" x2="14" y2="39"/><line x1="24" y1="26" x2="34" y2="39"/>',
  'sx-mimic':
    '<path d="M15 15 L19 24"/><path d="M33 15 L29 24"/><circle cx="24" cy="29" r="9"/><circle cx="20" cy="28" r="1.2" fill="{C}"/><circle cx="28" cy="28" r="1.2" fill="{C}"/><path d="M21 33 L24 35 L27 33"/>',

  'fn-courtesy':
    '<circle cx="24" cy="13" r="4"/><path d="M14 32 L24 23 L34 32"/><path d="M18 36 L24 31 L30 36"/>',
  'fn-commentary':
    '<rect x="20" y="9" width="8" height="17" rx="4"/><path d="M14 22 a10 10 0 0 0 20 0"/><line x1="24" y1="32" x2="24" y2="39"/><line x1="18" y1="39" x2="30" y2="39"/>',
  'fn-countdown':
    '<path d="M14 16 a12 12 0 1 1 -2 11"/><polyline points="9,11 14,16 9,21"/>',
  'fn-title':
    '<path d="M24 7 C29 16 36 16 31 25 C35 30 30 38 24 41 C18 38 13 30 17 25 C12 16 19 16 24 7 Z"/>',
  'fn-victory':
    '<circle cx="16" cy="33" r="3.2"/><circle cx="31" cy="29" r="3.2"/><line x1="19" y1="33" x2="19" y2="15"/><line x1="34" y1="29" x2="34" y2="11"/><line x1="19" y1="15" x2="34" y2="11"/>',
}

var CATEGORY_FALLBACK = {
  movement: '<polyline points="10,24 20,24 24,14 30,34 34,24 38,24"/>',
  stroke:
    '<ellipse cx="22" cy="18" rx="8" ry="10"/><line x1="25" y1="27" x2="31" y2="39"/>',
  position:
    '<circle cx="24" cy="24" r="12"/><circle cx="24" cy="24" r="2" fill="{C}"/>',
  status:
    '<circle cx="24" cy="24" r="12"/><line x1="24" y1="24" x2="24" y2="16"/><line x1="24" y1="24" x2="30" y2="27"/>',
  fun:
    '<circle cx="24" cy="24" r="12"/><circle cx="20" cy="21" r="1.4" fill="{C}"/><circle cx="28" cy="21" r="1.4" fill="{C}"/><path d="M18 28 Q24 33 30 28"/>',
}

// 中央六边形外框的 data URI（带稀有度色描边）
function hexFrameDataUri(color) {
  var svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none">' +
    '<polygon points="50,6 88,28 88,72 50,94 12,72 12,28" fill="rgba(255,255,255,0.03)" stroke="' +
    color +
    '" stroke-width="2.4" stroke-linejoin="round"/></svg>'
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

// 生成卡片徽标的 data URI（带稀有度色）
function emblemDataUri(card, color) {
  var inner = EMBLEMS[card.id] || CATEGORY_FALLBACK[card.category] || ''
  inner = inner.split('{C}').join(color)
  var svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="' +
    color +
    '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
    inner +
    '</svg>'
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

module.exports = {
  emblemDataUri: emblemDataUri,
  hexFrameDataUri: hexFrameDataUri,
}
