/* 修仙模式界面：独立于都市模式的入口、属性面板、年度事件、闭关、突破、战斗、结局与测试模式 */
(function (global) {
  'use strict';

  var D = global.LIFE_XX_DATA;
  var E = global.LIFE_XX_ENGINE;
  var TECHS = global.LIFE_XX_TECHNIQUES || [];
  var TALENTS = global.LIFE_XX_TALENTS || [];
  var EVENTS = global.LIFE_XX_EVENTS || [];
  var TECH_BY_ID = {}; TECHS.forEach(function (t) { TECH_BY_ID[t.id] = t; });
  var TAL_BY_ID = {}; TALENTS.forEach(function (t) { TAL_BY_ID[t.id] = t; });
  var ATTR_NAMES = {}; D.attrs.forEach(function (a) { ATTR_NAMES[a.key] = a.name; });
  var RES_NAMES = { stones: '灵石', lifespan: '寿元', mood: '心情', fame: '声望', rel: '关系', demon: '心魔', align: '正魔值', cult: '修为' };

  var viewEl = document.getElementById('view');
  var tabbarEl = document.getElementById('tabbar');
  var topSettingsBtn = document.getElementById('btn-top-settings');
  var sideEl = document.getElementById('desk-side');
  var navEl = document.getElementById('desk-nav');
  var kbdEl = document.getElementById('kbd-hint');
  var brandEl = document.querySelector('.topbar-title span:last-child');

  var active = false;
  var state = null;
  var screen = 'home';
  var ui = {
    notice: '', noticeType: '', retreatPick: null,
    confirm: null, testStats: null, testing: false, testRuns: 200
  };
  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function signed(n) { return (n > 0 ? '+' : '') + n; }
  function setNotice(m, t) { ui.notice = m || ''; ui.noticeType = t || ''; }
  function noticeHtml() { return ui.notice ? '<div class="notice ' + esc(ui.noticeType) + '">' + esc(ui.notice) + '</div>' : ''; }

  function phaseScreen() {
    if (!state) return 'home';
    switch (state.phase) {
      case 'technique': return 'technique';
      case 'talent': return 'talent';
      case 'extra-talent': return 'extra-talent';
      case 'result': return 'result';
      case 'breakthrough': return 'breakthrough';
      case 'battle': return 'battle';
      case 'battle-result': return 'battle-result';
      case 'ending': return 'ending';
      default: return 'year';
    }
  }
  function persist() { if (state) E.save(state); }
  function currentRealm() { return state ? E.realmInfo(state) : null; }
  function progressPct() {
    if (!state) return 0;
    return Math.max(0, Math.min(100, state.cultiv / E.thresholdOf(state) * 100));
  }
  function rarityChip(r) { return '<span class="rarity rarity-' + esc(r) + '">' + esc(r) + '</span>'; }
  function tendencyName(t) { return t === '正' ? '正道' : (t === '魔' ? '魔道' : '中性'); }
  function tendencyClass(t) { return t === '正' ? 'chip-good' : (t === '魔' ? 'chip-bad' : ''); }

  /* ---------- 通用渲染部件 ---------- */
  function topBarCard() {
    var r = currentRealm();
    return '<div class="card card-strong xx-top-card">' +
      '<div class="identity"><div><div class="identity-name">' + esc(state.name) + '</div>' +
      '<div class="muted">' + esc(state.birthplace) + ' · ' + esc(state.birth) + ' · ' + esc(E.stageOf(state.age)) + '</div></div>' +
      '<div class="age-badge">' + esc(state.age) + ' 岁</div></div>' +
      '<div class="divider"></div>' +
      '<div class="xx-realm-line"><span class="chip chip-accent">' + esc(r.name) + '境</span>' +
      '<span class="small">修为 <strong>' + state.cultiv + ' / ' + r.threshold + '</strong></span>' +
      '<span class="small muted">寿元 ' + state.lifespan + '</span></div>' +
      '<div class="bar xx-cult-bar"><div class="bar-fill' + (progressPct() >= 100 ? ' warm' : '') + '" style="width:' + progressPct().toFixed(1) + '%"></div></div>' +
      '</div>';
  }
  function resourceCard() {
    var res = state.res;
    var rows = [
      ['灵石', res.stones, 'stones'], ['寿元', state.lifespan, 'lifespan'],
      ['心情', res.mood, 'mood'], ['声望', res.fame, 'fame'], ['关系', res.rel, 'rel'],
      ['心魔', res.demon, 'demon'], ['正魔值', res.align, 'align']
    ];
    var html = '<div class="card"><div class="kicker">修行资源</div><div class="res-grid xx-res-grid">';
    rows.forEach(function (r, i) {
      var v = r[1];
      var cls = '';
      if (r[2] === 'demon' && v >= 60) cls = 'bad';
      if (r[2] === 'lifespan' && v < 20) cls = 'bad';
      if (r[2] === 'mood' && v < 25) cls = 'bad';
      html += '<div class="res-item' + (i < 2 ? ' wide' : '') + '"><div class="res-head"><span>' + r[0] + '</span><span class="res-val' + (cls ? ' ' + cls : '') + '">' + v + '</span></div></div>';
    });
    html += '</div>';
    if (state.res.demon >= 60) html += '<div class="hint-box warn" style="margin-top:8px">心魔值已达 ' + state.res.demon + '，闭关风险与突破失败率上升，接近 100 将心魔噬体。</div>';
    html += '</div>';
    return html;
  }
  function attrGrid() {
    var html = '<div class="attr-grid xx-attr-grid">';
    D.attrs.forEach(function (a) {
      var v = E.effAttr(state, a.key);
      var pips = '';
      for (var i = 1; i <= state.attrCap; i++) pips += '<span class="pip' + (i <= v ? ' on' : '') + '"></span>';
      html += '<div class="attr-item"><div class="attr-head"><span class="attr-name">' + esc(a.name) + '</span><span class="attr-num">' + v + '</span></div>' +
        '<div class="pips">' + pips + '</div><div class="attr-desc">' + esc(a.desc) + '</div></div>';
    });
    return html + '</div>';
  }
  function tagWall(limit) {
    var keys = Object.keys(state.tags || {}).sort(function (a, b) { return state.tags[b] - state.tags[a]; });
    if (limit) keys = keys.slice(0, limit);
    if (!keys.length) return '<div class="muted">尚未写下因果。</div>';
    return '<div class="tag-wall">' + keys.map(function (k) {
      return '<span class="chip chip-warm">' + esc(k) + ' ×' + state.tags[k] + '</span>';
    }).join('') + '</div>';
  }
  function deltaHtml(delta, attrDelta) {
    var parts = [];
    if (delta) {
      Object.keys(delta).forEach(function (k) {
        if (!delta[k]) return;
        var good = k === 'demon' ? delta[k] < 0 : delta[k] > 0;
        if (k === 'align') good = delta[k] > 0;
        parts.push('<span class="delta ' + (good ? 'plus' : 'minus') + '">' + esc(RES_NAMES[k] || k) + ' ' + esc(signed(delta[k])) + '</span>');
      });
    }
    if (attrDelta) {
      Object.keys(attrDelta).forEach(function (k) {
        if (!attrDelta[k]) return;
        parts.push('<span class="delta ' + (attrDelta[k] > 0 ? 'plus' : 'minus') + '">' + esc(ATTR_NAMES[k] || k) + ' ' + esc(signed(attrDelta[k])) + '</span>');
      });
    }
    return parts.length ? '<div class="delta-row">' + parts.join('') + '</div>' : '';
  }
  function talentChip(id) { var t = TAL_BY_ID[id]; return t ? '<span class="chip ' + (t.curse ? 'chip-bad' : 'chip-warm') + '">' + esc(t.name) + '</span>' : ''; }
  function techTitle(t) {
    return '<span class="option-label">' + esc(t.name) + rarityChip(t.grade + '阶') +
      '<span class="chip ' + tendencyClass(t.tendency) + '">' + esc(t.school) + '·' + tendencyName(t.tendency) + '</span></span>';
  }
  function logEntryHtml(h) {
    return '<div class="log-item">' +
      '<div class="log-age">' + esc(h.age) + ' 岁 · ' + esc(h.eventTitle) + (h.seed && h.seed !== '—' ? ' · 种子 #' + esc(h.seed) : '') + '</div>' +
      '<div class="log-choice">选择了：' + esc(h.optionLabel) +
      (h.tag ? ' <span class="chip chip-accent">' + esc(h.tag) + '</span>' : '') +
      (h.lean ? ' <span class="chip">' + esc(h.lean) + '</span>' : '') + '</div>' +
      '<div class="log-text">' + esc(h.text) + '</div>' +
      deltaHtml(h.delta, h.attrDelta) +
      '</div>';
  }
  function tabbar() {
    var tabs = [
      { id: 'year', name: '修行' }, { id: 'stats', name: '属性' },
      { id: 'log', name: '日志' }, { id: 'settings', name: '设置' }
    ];
    var cur = screen;
    if (cur === 'result' || cur === 'breakthrough' || cur === 'battle' || cur === 'battle-result' || cur === 'ending' || cur === 'retreat') cur = 'year';
    return '<nav class="xx-tabbar">' + tabs.map(function (t) {
      return '<button class="tab-btn' + (cur === t.id ? ' active' : '') + '" data-xx="tab" data-id="' + t.id + '" type="button">' + t.name + '</button>';
    }).join('') + '</nav>';
  }

  /* ---------- 修仙主菜单 ---------- */
  function renderHome() {
    var saved = E.load();
    var cont = saved ? '<button class="btn btn-primary" data-xx="xx-continue" type="button">继续修仙（' + esc(saved.name) + ' · ' + esc(currentSavedRealm(saved)) + ' · ' + saved.age + ' 岁）</button>' : '';
    viewEl.innerHTML =
      '<div class="hero xx-hero"><div class="kicker">纯文字 · 修仙人生</div><h1>问 道<br>长 生</h1><hr class="hero-line">' +
      '<p class="hero-sub">独立存档 · 七大境界 · 四百功法 · 一百五十天赋 · 千条年度事件 · 闭关与突破</p></div>' +
      noticeHtml() +
      '<div class="stack">' + cont +
      '<button class="btn ' + (saved ? '' : 'btn-primary') + '" data-xx="xx-new" type="button">开始新修仙人生</button>' +
      '<button class="btn btn-ghost" data-xx="goto-import" type="button">导入修仙存档</button>' +
      '<button class="btn btn-ghost" data-xx="xx-back-menu" type="button">返回主菜单</button></div>' +
      '<div class="card" style="margin-top:16px"><div class="kicker">修行规则</div><ul class="rule-list small">' +
      '<li>淬体 → 炼气 → 筑基 → 金丹 → 元婴 → 化神，六大境界各有修为阈值与寿元上限。</li>' +
      '<li>开局三选一功法（可重抽），出身决定初始功法倾向；再选天赋，可用诅咒换额外天赋。</li>' +
      '<li>每年 1 个主事件、2–3 个选项，另可闭关（1/3/5/10/30/50/100 年）。</li>' +
      '<li>修为达到阈值必须突破，闭关与事件都不能跳过；突破失败会扣修为、寿元或引动心魔劫。</li>' +
      '<li>每年约两成概率遭遇战斗；正魔倾向与因果决定对手。都市人生存档与本模式互不影响。</li></ul></div>';
  }
  function currentSavedRealm(s) { return D.realms[s.realm] ? D.realms[s.realm].name : '淬体'; }

  /* ---------- 开局：功法三选一 ---------- */
  function renderTechnique() {
    var html = topBarCard() + attrGrid() +
      '<div class="card card-accent"><div class="kicker">开局 · 选择本命功法</div>' +
      '<h2>三卷功法，择一而修</h2>' +
      '<p class="small muted">你的出身是「' + esc(state.birth) + '」。' + (state.birth === '修仙世家' ? '世家为你备下了正道功法。' : (state.birth === '散修家庭' ? '散修之家只有几卷粗浅法门。' : '小家族门路不广，功法有好有坏。')) + '选中后可重抽 1 次。</p></div>' +
      noticeHtml();
    state.techChoices.forEach(function (id) {
      var t = TECH_BY_ID[id]; if (!t) return;
      html += '<button class="btn talent-card xx-tech-card" data-xx="pick-tech" data-id="' + esc(id) + '" type="button">' +
        techTitle(t) + '<span class="small muted" style="display:block;text-align:left">' + esc(t.desc) + '</span></button>';
    });
    html += '<div class="stack" style="margin-top:12px">' +
      '<button class="btn btn-sm" data-xx="reroll-tech" type="button"' + (state.rerollTechLeft <= 0 ? ' disabled' : '') + '>' +
      (state.rerollTechLeft > 0 ? '重抽功法（剩余 ' + state.rerollTechLeft + ' 次）' : '重抽机会已用完') + '</button>' +
      '<button class="btn btn-ghost btn-sm" data-xx="xx-back-menu" type="button">返回主菜单</button></div>';
    viewEl.innerHTML = html;
  }

  /* ---------- 天赋三选一 ---------- */
  function talentCards(ids, act, curse) {
    return ids.map(function (id) {
      var t = TAL_BY_ID[id]; if (!t) return '';
      return '<button class="btn talent-card" data-xx="' + act + '" data-id="' + esc(id) + '" type="button">' +
        '<span class="option-label">' + esc(t.name) + rarityChip(t.rarity) + '<span class="chip">' + esc(t.category) + '</span></span>' +
        '<span class="small ' + (t.curse || curse ? '' : 'muted') + '" style="display:block;text-align:left' + (t.curse || curse ? ';color:var(--bad)' : '') + '">' + esc(t.desc) + '</span></button>';
    }).join('');
  }
  function renderTalent() {
    var tech = TECH_BY_ID[state.techniqueId];
    var curse = state.curseId ? TAL_BY_ID[state.curseId] : null;
    viewEl.innerHTML = topBarCard() +
      '<div class="card"><div class="kicker">已选本命功法</div>' + techTitle(tech) +
      '<div class="small muted" style="margin-top:4px">' + esc(tech.desc) + '</div></div>' +
      noticeHtml() +
      (curse ? '<div class="notice err">已背负诅咒「' + esc(curse.name) + '」：' + esc(curse.desc) + '。选定主天赋后可再获得 1 项额外天赋。<button class="btn btn-sm btn-ghost" style="margin-top:8px" data-xx="cancel-curse" type="button">撤销诅咒</button></div>' : '') +
      '<div class="card card-accent"><div class="kicker">天赋三选一</div><h2>这一世，你带着什么根骨？</h2>' +
      '<p class="small muted">天赋真实影响修炼、闭关、突破、战斗、事件权重与心魔；诅咒会全程负面生效。</p></div>' +
      talentCards(state.talentChoices, 'pick-talent') +
      '<div class="stack" style="margin-top:12px">' +
      '<button class="btn btn-sm" data-xx="reroll-talent" type="button"' + (state.rerollTalentLeft <= 0 ? ' disabled' : '') + '>' +
      (state.rerollTalentLeft > 0 ? '重抽天赋（剩余 ' + state.rerollTalentLeft + ' 次）' : '重抽机会已用完') + '</button>' +
      (curse ? '' : '<button class="btn btn-sm btn-warm" data-xx="goto-curse" type="button">带 1 个诅咒，换 1 个额外天赋</button>') +
      '</div>';
  }
  function renderCurse() {
    var html = '<div class="card card-warm card-strong"><div class="kicker">诅咒契约</div><h2>选一个负面效果，换一次额外天赋</h2>' +
      '<p class="small muted">诅咒会在修炼、突破、心魔、资源或事件权重上真实生效；选定主天赋后可再选 1 项额外天赋。</p></div>' + noticeHtml();
    E.curseList().forEach(function (t) {
      html += '<button class="btn talent-card" data-xx="pick-curse" data-id="' + esc(t.id) + '" type="button">' +
        '<span class="option-label">' + esc(t.name) + rarityChip(t.rarity) + '</span>' +
        '<span class="small" style="display:block;text-align:left;color:var(--bad)">' + esc(t.desc) + '</span></button>';
    });
    html += '<button class="btn btn-ghost" style="margin-top:10px" data-xx="back-talent" type="button">再想想，返回</button>';
    viewEl.innerHTML = html;
  }
  function renderExtraTalent() {
    viewEl.innerHTML = '<div class="card card-strong"><div class="kicker">诅咒的馈赠</div><h2>再选 1 项额外天赋</h2>' +
      '<p class="small muted">主天赋：' + esc((TAL_BY_ID[state.talentId] || {}).name || '') + '；诅咒：' + esc((TAL_BY_ID[state.curseId] || {}).name || '') + '。两项效果与诅咒叠加生效。</p></div>' +
      noticeHtml() + talentCards(state.extraTalentChoices, 'pick-extra-talent');
  }

  /* ---------- 年度主事件 ---------- */
  function renderYear() {
    var ev = E.getEvent(state);
    var info = E.retreatInfo(state);
    if (!ev) { viewEl.innerHTML = noticeHtml(); return; }
    var html = '<div class="xx-year-head">' + topBarCard() + '</div>' + noticeHtml() +
      '<div class="card card-accent card-strong">' +
      '<div class="seed-line"><span class="seed-no">种子 #' + esc(ev.seed) + '</span>' +
      '<span class="chip chip-warm">' + esc(ev.stage) + '</span><span class="chip">' + esc(ev.category) + '</span>' +
      (ev.tags || []).slice(0, 3).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') + '</div>' +
      '<div class="kicker">' + state.age + ' 岁 · 年度主事件</div>' +
      '<div class="event-title">' + esc(ev.title) + '</div>' +
      '<p class="event-text">' + esc(ev.text) + '</p>' +
      '<div class="divider"></div><div class="kicker" style="margin-bottom:10px">选择一项（本年仅此一次）</div>';
    (ev.options || []).forEach(function (o, idx) {
      html += '<button class="option-btn" data-xx="choose" data-id="' + esc(o.id) + '" type="button">' +
        '<span class="option-label">' + (idx + 1) + '. ' + esc(o.label) + '</span>' +
        '<span class="option-meta"><span class="chip chip-accent">' + esc(o.lean) + '</span>' +
        '<span class="chip">' + esc(o.tag) + '</span></span></button>';
    });
    html += '<button class="option-btn xx-retreat-btn" data-xx="retreat-open" type="button"' + (info.atThreshold ? ' disabled' : '') + '>' +
      '<span class="option-label">' + ((ev.options || []).length + 1) + '. 闭关（苦修）</span>' +
      '<span class="option-meta"><span class="chip chip-accent">苦修</span><span class="chip">闭关</span>' +
      '<span class="check-hint">' + (info.atThreshold ? '修为已满，必须突破' : '每年约 +' + info.gainPerYear + ' 修为，风险 ' + info.riskRate + '%') + '</span></span></button>';
    html += '</div>';
    if (state.history.length) {
      var last = state.history[state.history.length - 1];
      html += '<div class="card"><div class="kicker">上一年回响</div><div class="small">' + esc(last.age) + ' 岁 · ' + esc(last.eventTitle) + ' → ' + esc(last.optionLabel) +
        '<div class="muted" style="margin-top:4px">' + esc(last.text) + '</div></div></div>';
    }
    html += tabbar();
    viewEl.innerHTML = html;
  }

  /* ---------- 闭关选择 ---------- */
  function renderRetreat() {
    var info = E.retreatInfo(state);
    var html = topBarCard() +
      '<div class="card card-accent card-strong"><div class="kicker">闭关</div><h2>封关几年？</h2>' +
      '<p class="small muted">闭关期间不触发年度主事件，每年结算修为与一次闭关风险；修为达到瓶颈会立即出关并强制突破，不能跳过。</p>' +
      '<div class="stat-list" style="margin-top:10px">' +
      '<div class="stat-box"><div class="k">基础年修为</div><div class="v">' + info.baseYear + '</div></div>' +
      '<div class="stat-box"><div class="k">闭关效率</div><div class="v">' + info.efficiency + '</div></div>' +
      '<div class="stat-box"><div class="k">预估年增修为</div><div class="v">' + info.gainPerYear + '</div></div>' +
      '<div class="stat-box"><div class="k">每年风险</div><div class="v">' + info.riskRate + '%</div></div>' +
      '</div><div class="small muted" style="margin-top:8px">当前修为 ' + state.cultiv + ' / ' + info.threshold + '，剩余寿元 ' + state.lifespan + ' 年，最多可闭关 ' + info.maxYears + ' 年。</div></div>' + noticeHtml();
    html += '<div class="card"><div class="kicker">选择闭关年数</div><div class="xx-year-grid">';
    D.retreatYears.forEach(function (y) {
      var dis = y > state.lifespan || y > info.maxYears && y > 0;
      html += '<button class="btn ' + (y > info.maxYears ? 'btn-ghost' : '') + '" data-xx="retreat-go" data-id="' + y + '" type="button"' + (dis ? ' disabled' : '') + '>' + y + ' 年</button>';
    });
    html += '</div><div class="small muted" style="margin-top:10px">提示：年数超过剩余寿元时不可选；若中途达到瓶颈，闭关会提前结束并立即进入突破。</div></div>' +
      '<button class="btn btn-ghost" data-xx="tab" data-id="year" type="button">返回事件</button>';
    viewEl.innerHTML = html;
  }

  /* ---------- 结算 ---------- */
  function renderResult() {
    var r = state.pendingResult;
    if (!r) { screen = phaseScreen(); render(); return; }
    var isRetreat = r.kind === 'retreat';
    var isBreak = r.kind === 'breakthrough';
    var html = '<div class="card card-strong' + (isBreak ? (r.success ? ' card-accent' : ' card-warm') : '') + '">' +
      '<div class="kicker">' + esc(r.age) + ' 岁 · ' + (isRetreat ? '闭关结算' : (isBreak ? '突破结算' : '年度结算')) + '</div>' +
      '<h2>' + esc(r.eventTitle || (isBreak ? '冲关' : '年度事件')) + '</h2>' +
      (r.optionLabel ? '<div class="small muted" style="margin-bottom:10px">你的选择：' + esc(r.optionLabel) +
        (r.lean ? ' <span class="chip chip-accent">' + esc(r.lean) + '</span>' : '') +
        (r.tag ? '<span class="chip">' + esc(r.tag) + '</span>' : '') + '</div>' : '') +
      (isBreak ? '<div class="check-line">成功率 ' + r.pct + '%，掷出 ' + r.roll + ' → <strong>' + (r.success ? '突破成功' : '突破失败') + '</strong></div>' : '') +
      '<div class="result-text">' + esc(r.text) + '</div>' +
      deltaHtml(r.delta, r.attrDelta) +
      (r.gainedTech ? '<div class="hint-box">习得新功法：' + esc(r.gainedTech) + '（可在属性页修习或参悟）</div>' : '') +
      (r.gainedTreasure ? '<div class="hint-box">获得法宝：' + esc(r.gainedTreasure) + '</div>' : '') +
      (r.risks && r.risks.length ? '<div class="divider"></div><div class="kicker">闭关变故</div>' +
        r.risks.map(function (x) { return '<div class="hint-box warn"><strong>' + esc(x.year) + ' 岁 · ' + esc(x.type) + '</strong>：' + esc(x.text) + '</div>'; }).join('') : '') +
      (r.thresholdReached && !isBreak ? '<div class="hint-box warn" style="margin-top:10px">修为已至当前境界阈值，下一步必须<strong>突破</strong>，不能继续闭关或跳过。</div>' : '') +
      '</div>' + noticeHtml() +
      '<button class="btn btn-primary" data-xx="advance" type="button">' +
      (r.final === 'ascend' ? '查看飞升结局' : (r.thresholdReached ? '进入突破' : (isBreak ? '继续修行' : '进入下一年（' + (state.age + 1) + ' 岁）'))) + '</button>';
    viewEl.innerHTML = html;
  }

  /* ---------- 突破 ---------- */
  function renderBreakthrough() {
    var info = E.breakthroughInfo(state);
    var r = E.realmInfo(state);
    var html = topBarCard() +
      '<div class="card card-accent card-strong"><div class="kicker">境界瓶颈 · 必须突破</div>' +
      '<h2>' + esc(r.name) + ' → ' + esc(info.nextName) + '</h2>' +
      '<p class="small muted">修为已达 ' + esc(r.threshold) + ' / ' + esc(r.threshold) + '，此关不可回避，闭关也不能跳过。成功则晋升境界、寿元上限与属性上限提升；失败将按境界规则受罚。</p>' +
      '<div class="stat-list" style="margin-top:10px">' +
      '<div class="stat-box"><div class="k">突破成功率</div><div class="v">≈ ' + info.options[0].pct + '%</div></div>' +
      '<div class="stat-box"><div class="k">四维根基</div><div class="v">' + info.sum + '</div></div>' +
      '<div class="stat-box"><div class="k">法宝修正</div><div class="v">+' + info.artifactBonus + '</div></div>' +
      '<div class="stat-box"><div class="k">丹药</div><div class="v">' + (state.pills || 0) + ' 枚</div></div>' +
      '</div>' +
      '<div class="hint-box warn" style="margin-top:8px">失败惩罚：修为 -' + r.fail.cult + (r.fail.lifespan ? '，寿元 -' + r.fail.lifespan : '') +
      (r.fail.demon ? '，心魔 +' + r.fail.demon + '（' + r.fail.label + '）' : '') +
      (r.fail.body ? '，体质 -' + Math.abs(r.fail.body) : '') + (r.fail.dao ? '，道心 -' + Math.abs(r.fail.dao) : '') + '</div></div>' +
      noticeHtml();
    info.options.forEach(function (o, idx) {
      html += '<button class="option-btn" data-xx="breakthrough" data-id="' + esc(o.id) + '" type="button">' +
        '<span class="option-label">' + (idx + 1) + '. ' + esc(o.label) + '</span>' +
        '<span class="option-meta"><span class="chip chip-accent">' + esc(o.lean) + '</span>' +
        (o.bonus ? '<span class="chip chip-good">加成 +' + o.bonus + '</span>' : '') +
        '<span class="chip">成功率 ' + o.pct + '%</span></span>' +
        '<span class="small muted" style="display:block;margin-top:5px">' + esc(o.desc) + '</span></button>';
    });
    viewEl.innerHTML = html;
  }

  /* ---------- 战斗 ---------- */
  function renderBattle() {
    var b = state.battle;
    var power = E.battlePower(state);
    var options = E.battleOptions(state);
    var html = '<div class="card card-warm card-strong"><div class="kicker">遭遇战 · ' + (b.kind === 'karma' ? '因果对手' : '功法对手') + '</div>' +
      '<h2>' + esc(b.name) + '</h2>' +
      '<div class="small muted">' + esc(b.desc) + '</div>' +
      '<div class="seed-line" style="margin-top:8px"><span class="chip ' + tendencyClass(b.tendency) + '">' + tendencyName(b.tendency) + '</span>' +
      '<span class="chip">对手难度 ' + b.difficulty + '</span><span class="chip">我方战力 ' + power + '</span></div>' +
      '<div class="small muted">战斗只分胜负，不会直接致死；战败可能重伤、失财、结仇，寿元归零才会身陨。</div></div>' + noticeHtml();
    options.forEach(function (o, idx) {
      html += '<button class="option-btn" data-xx="battle" data-id="' + esc(o.id) + '" type="button">' +
        '<span class="option-label">' + (idx + 1) + '. ' + esc(o.label) + '</span>' +
        '<span class="option-meta"><span class="chip chip-accent">' + esc(o.lean) + '</span></span>' +
        '<span class="small muted" style="display:block;margin-top:4px">' + esc(o.desc) + '</span></button>';
    });
    viewEl.innerHTML = html;
  }
  function renderBattleResult() {
    var r = state.battleResult;
    if (!r) { screen = phaseScreen(); render(); return; }
    var html = '<div class="card card-strong"><div class="kicker">遭遇战结算</div><h2>' + esc(r.battle.name) + '</h2>' +
      '<div class="check-line">我方战力 ' + r.power + (r.bonus ? ' + 外物 ' + r.bonus : '') + ' + 掷出 ' + r.roll +
      ' = ' + r.total + '，对方难度 ' + r.difficulty + ' → <strong>' + (r.success ? '胜' : '败') + '</strong></div>' +
      '<div class="result-text">' + esc(r.text) + '</div>' + deltaHtml(r.delta, r.attrDelta) + '</div>' +
      '<button class="btn btn-primary" data-xx="leave-battle" type="button">继续</button>';
    viewEl.innerHTML = html;
  }

  /* ---------- 结局 ---------- */
  function renderEnding() {
    var e = E.endingOf(state);
    var tech = TECH_BY_ID[state.techniqueId];
    var topTags = Object.keys(state.tags || {}).sort(function (a, b) { return state.tags[b] - state.tags[a]; }).slice(0, 10);
    var html = '<div class="ending-hero"><div class="kicker">修仙结局</div><h1>' + esc(e.title) + '</h1>' +
      '<p style="margin:0;color:#ded8c9">' + esc(typeof e.text === 'function' ? e.text(state) : e.text) + '</p></div>' + noticeHtml() +
      '<div class="card"><div class="kicker">此生道途</div><div class="stat-list">' +
      '<div class="stat-box"><div class="k">姓名</div><div class="v">' + esc(state.name) + '</div></div>' +
      '<div class="stat-box"><div class="k">终年</div><div class="v">' + esc(state.age) + ' 岁</div></div>' +
      '<div class="stat-box"><div class="k">境界</div><div class="v">' + esc(currentRealm().name) + '</div></div>' +
      '<div class="stat-box"><div class="k">本命功法</div><div class="v">' + esc(tech ? tech.name : '无') + '</div></div>' +
      '<div class="stat-box"><div class="k">正魔值</div><div class="v">' + esc(state.res.align) + '</div></div>' +
      '<div class="stat-box"><div class="k">声望</div><div class="v">' + esc(state.res.fame) + '</div></div>' +
      '</div><div class="divider"></div><div class="kicker">最重的因果</div>' +
      (topTags.length ? '<div class="tag-wall">' + topTags.map(function (t) { return '<span class="chip chip-warm">' + esc(t) + ' ×' + state.tags[t] + '</span>'; }).join('') + '</div>' : '<div class="muted">无</div>') +
      '<div class="divider"></div><div class="small muted">' + esc(e.epitaph || '') + ' · 共经历 ' + state.history.length + ' 段记录</div></div>' +
      '<div class="stack"><button class="btn btn-primary" data-xx="xx-new" type="button">再启一段修仙人生</button>' +
      '<button class="btn" data-xx="tab" data-id="log" type="button">回看此生日志</button>' +
      '<button class="btn btn-ghost" data-xx="xx-back-menu" type="button">返回主菜单</button></div>';
    viewEl.innerHTML = html;
  }

  /* ---------- 属性面板 ---------- */
  function renderStats() {
    var tech = TECH_BY_ID[state.techniqueId];
    var mods = E.mergeEffects(state);
    var html = topBarCard() + noticeHtml() +
      '<div class="card"><div class="kicker">九项修行资质</div>' + attrGrid() + '</div>' +
      resourceCard() +
      '<div class="card"><div class="kicker">本命功法</div>' +
      (tech ? '<div class="row"><div class="row-nowrap" style="align-items:flex-start;flex:1 1 auto">' + techTitle(tech) + '</div></div>' +
        '<div class="small muted" style="margin:6px 0">' + esc(tech.desc) + '</div>' +
        '<div class="small muted">功法层数：<strong>' + ((state.techLevels[tech.id]) || 1) + ' / 5</strong>' +
        (state.techLevels[tech.id] && state.techLevels[tech.id] > 1 ? '（每层修为倍率 +0.05，战斗 +3）' : '') + '</div>' : '<div class="muted">尚无功法</div>') +
      '</div>' +
      '<div class="card"><div class="kicker">已习得功法 · ' + (state.knownTech || []).length + ' 部</div>' +
      (state.knownTech || []).map(function (id) {
        var t = TECH_BY_ID[id]; if (!t) return '';
        var lv = state.techLevels[id] || 1;
        var isCur = state.techniqueId === id;
        return '<div class="xx-known-tech"><div class="xx-known-head"><strong>' + esc(t.name) + '</strong>' + rarityChip(t.grade + '阶') +
          '<span class="chip ' + tendencyClass(t.tendency) + '">' + esc(t.school) + '·' + tendencyName(t.tendency) + '</span>' +
          '<span class="chip">第 ' + lv + ' 层</span>' + (isCur ? '<span class="chip chip-good">本命</span>' : '') + '</div>' +
          '<div class="small muted">' + esc(t.desc) + '</div>' +
          '<div class="btn-row" style="margin-top:8px">' +
          (isCur ? '' : '<button class="btn btn-sm" data-xx="equip-tech" data-id="' + esc(id) + '" type="button">修习此功法</button>') +
          '<button class="btn btn-sm" data-xx="upgrade-tech" data-id="' + esc(id) + '" type="button"' + (lv >= 5 ? ' disabled' : '') + '>' +
          (lv >= 5 ? '已参悟至圆满' : '参悟（' + Math.round((lv * 40 + t.gradeIdx * 30) * (1 - (state.res.rel || 0) / 500)) + ' 灵石）') + '</button>' +
          '</div></div>';
      }).join('') + '</div>' +
      '<div class="card"><div class="kicker">法宝 · ' + (state.treasures || []).length + ' 件 · 丹药 ' + (state.pills || 0) + ' 枚</div>' +
      ((state.treasures || []).length ? '<div class="tag-wall">' + state.treasures.map(function (tr) {
        return '<span class="chip chip-warm">' + esc(tr.name) + '（' + esc(tr.grade) + '阶 · 战斗 +' + tr.bonus + '）</span>';
      }).join('') + '</div>' : '<div class="muted">尚无法宝。突破时可选择「以宝护道」获得加成。</div>') + '</div>' +
      '<div class="card card-warm"><div class="kicker">天赋与诅咒</div>' +
      E.activeTalentList(state).map(function (t) {
        return '<div class="stat-row"><span class="nm"><strong>' + esc(t.name) + '</strong>' + rarityChip(t.rarity) +
          '<div class="small muted">' + esc(t.desc) + '</div></span></div>';
      }).join('') + '</div>' +
      '<div class="card"><div class="kicker">因果标签</div>' + tagWall() + '</div>';
    viewEl.innerHTML = html + tabbar();
  }

  /* ---------- 日志 ---------- */
  function renderLog() {
    var html = '<div class="card card-strong"><div class="kicker">修行日志 · 共 ' + state.history.length + ' 条</div>' +
      '<div class="small muted">同一局同一事件只出现一次；闭关、战斗、突破同样记入此世的因果。</div></div>';
    if (!state.history.length) html += '<div class="card"><div class="muted">尚未留下记录。</div></div>';
    else for (var i = state.history.length - 1; i >= 0; i--) html += '<div class="card">' + logEntryHtml(state.history[i]) + '</div>';
    viewEl.innerHTML = html + tabbar();
  }

  /* ---------- 设置 ---------- */
  function renderSettings() {
    var payload = state ? E.serialize(state) : '';
    var html = '<div class="card card-strong"><div class="kicker">修仙设置</div><h2>存档、测试与重开</h2>' +
      '<p class="small muted">修仙模式使用独立存档槽，与都市人生互不覆盖；导出后可在其他设备导入继续。</p></div>' + noticeHtml() +
      '<div class="card"><div class="kicker">测试模式</div>' +
      '<button class="btn btn-sm" data-xx="goto-test" type="button">一键模拟 200 局修仙人生</button></div>' +
      '<div class="card"><div class="kicker">开始</div><div class="stack">' +
      '<button class="btn ' + (ui.confirm === 'restart' ? 'btn-danger' : '') + '" data-xx="ask-restart" type="button">' +
      (ui.confirm === 'restart' ? '再点一次确认重开' : '重开修仙人生（重新随机出生）') + '</button>' +
      '<button class="btn ' + (ui.confirm === 'clear' ? 'btn-danger' : 'btn-ghost') + '" data-xx="ask-clear" type="button">' +
      (ui.confirm === 'clear' ? '再点一次确认清空' : '清空修仙存档并返回主菜单') + '</button>' +
      (state && state.phase !== 'ending' ? '<button class="btn ' + (ui.confirm === 'end' ? 'btn-danger' : 'btn-ghost') + '" data-xx="ask-end" type="button">' +
        (ui.confirm === 'end' ? '再点一次确认结束此生' : '主动结束此生（查看结局）') + '</button>' : '') +
      '</div></div>' +
      '<div class="card"><div class="kicker">导出存档</div>' +
      (payload ? '<textarea id="xx-export-text" readonly rows="5">' + esc(payload) + '</textarea>' +
        '<div class="btn-row" style="margin-top:10px"><button class="btn btn-sm" data-xx="copy-export" type="button">复制存档</button>' +
        '<button class="btn btn-sm" data-xx="download-export" type="button">下载文件</button></div>'
        : '<div class="muted">当前没有可导出的修仙存档。</div>') + '</div>' +
      '<div class="card"><div class="kicker">导入存档</div>' +
      '<textarea id="xx-import-text" rows="5" placeholder="在此粘贴导出的修仙存档 JSON"></textarea>' +
      '<button class="btn btn-sm btn-warm" style="margin-top:10px" data-xx="do-import" type="button">导入并覆盖当前修仙进度</button></div>';
    viewEl.innerHTML = html + tabbar();
  }

  /* ---------- 修仙测试模式 ---------- */
  function runTest(count) {
    var runs = E.simulateBatch(count, 20261230);
    var endings = {}, realms = {}, techs = {}, startTechs = {};
    var sumAge = 0, runsWithBattle = 0, runsWithRetreat = 0, runsWithDemon = 0, runsBreakTry = 0, runsBreakWin = 0;
    var ageViolations = 0, dupRuns = 0, maxAge = 0, totalRetreatYears = 0, totalBattles = 0, totalDemonEvents = 0, totalRetreats = 0;
    var B = {}; D.stages.forEach(function (s) { B[s.name] = [s.min, s.max]; });
    runs.forEach(function (s) {
      endings[s.endingId] = (endings[s.endingId] || 0) + 1;
      var rn = D.realms[s.realm].name; realms[rn] = (realms[rn] || 0) + 1;
      var src = s._startTech || s.techniqueId; var st = TECH_BY_ID[src];
      if (st) startTechs[st.id] = (startTechs[st.id] || 0) + 1;
      sumAge += s.age; maxAge = Math.max(maxAge, s.age);
      totalRetreatYears += s.stats.retreatYears || 0;
      totalBattles += s.stats.battles || 0;
      totalDemonEvents += s.stats.demonEvents || 0;
      totalRetreats += s.stats.retreats || 0;
      if (s.stats.battles > 0) runsWithBattle++;
      if (s.stats.retreats > 0) runsWithRetreat++;
      if (s.stats.demonEvents > 0 || s.res.demon >= 60) runsWithDemon++;
      if (s.stats.breakthroughTries > 0) runsBreakTry++;
      if (s.stats.breakthroughWins > 0) runsBreakWin++;
      var seen = {};
      s.history.forEach(function (h) {
        if (h.eventId) {
          if (seen[h.eventId]) dupRuns++;
          seen[h.eventId] = true;
          if (h.eventId.indexOf('xx') === 0) {
            var ev = EVENTS.filter(function (e) { return e.id === h.eventId; })[0];
            if (ev) {
              var b = B[ev.stage];
              if (h.age < b[0] || h.age > b[1]) ageViolations++;
            }
          }
        }
      });
    });
    return {
      count: count, avgAge: +(sumAge / count).toFixed(1), maxAge: maxAge,
      endings: endings, realms: realms, startTechs: startTechs,
      battleRate: +(totalBattles / Math.max(1, sumAge - totalRetreatYears) * 100).toFixed(1),
      battlePerRun: +(totalBattles / count).toFixed(1),
      battleRunRate: Math.round(runsWithBattle / count * 100),
      retreatRate: +(totalRetreatYears / Math.max(1, sumAge) * 100).toFixed(1),
      retreatRunRate: Math.round(runsWithRetreat / count * 100),
      retreatPerRun: +(totalRetreats / count).toFixed(1),
      demonRate: +(totalDemonEvents / Math.max(1, sumAge) * 100).toFixed(2),
      demonRunRate: Math.round(runsWithDemon / count * 100),
      breakthroughTryRate: Math.round(runsBreakTry / count * 100), breakthroughWinRate: Math.round(runsBreakWin / count * 100),
      ageViolations: ageViolations, dupRuns: dupRuns
    };
  }
  function statRows(obj, nameFn) {
    var keys = Object.keys(obj).sort(function (a, b) { return obj[b] - obj[a]; });
    var total = 0; keys.forEach(function (k) { total += obj[k]; });
    return keys.map(function (k) {
      var pct = total ? obj[k] / total * 100 : 0;
      return '<div class="stat-row"><span class="nm">' + esc(nameFn ? nameFn(k) : k) +
        '<div class="mini-bar"><span style="width:' + pct.toFixed(1) + '%"></span></div></span>' +
        '<span class="vl">' + obj[k] + ' (' + pct.toFixed(1) + '%)</span></div>';
    }).join('');
  }
  function renderTestmode() {
    var s = ui.testStats;
    var html = '<div class="card card-strong"><div class="kicker">修仙测试模式</div><h2>一键模拟 200 局</h2>' +
      '<p class="small muted">使用与正式游戏完全相同的引擎流程跑 200 局，不覆盖当前存档；统计境界、平均寿元、结局、起始功法、活跃年战斗率、闭关年占比、心魔触发率、跨年龄乱入与重复事件。</p>' +
      '<button class="btn btn-primary" data-xx="run-test" type="button"' + (ui.testing ? ' disabled' : '') + '>' +
      (ui.testing ? '正在模拟 200 局…' : (s ? '重新模拟 200 局' : '开始模拟 200 局')) + '</button></div>' + noticeHtml();
    if (s) {
      html += '<div class="card"><div class="kicker">总体统计</div><div class="stat-list">' +
        '<div class="stat-box"><div class="k">模拟局数</div><div class="v">' + s.count + '</div></div>' +
        '<div class="stat-box"><div class="k">平均寿元</div><div class="v">' + s.avgAge + ' 岁</div></div>' +
        '<div class="stat-box"><div class="k">最高寿元</div><div class="v">' + s.maxAge + ' 岁</div></div>' +
        '<div class="stat-box"><div class="k">结局种类</div><div class="v">' + Object.keys(s.endings).length + ' / ' + D.endings.length + '</div></div>' +
        '<div class="stat-box"><div class="k">战斗率（非闭关年）</div><div class="v">' + s.battleRate + '% · 每局 ' + s.battlePerRun + ' 次</div></div>' +
        '<div class="stat-box"><div class="k">闭关年占比</div><div class="v">' + s.retreatRate + '% · 每局 ' + s.retreatPerRun + ' 次</div></div>' +
        '<div class="stat-box"><div class="k">心魔事件率（每年）</div><div class="v">' + s.demonRate + '% · 局 ' + s.demonRunRate + '%</div></div>' +
        '<div class="stat-box"><div class="k">突破尝试/成功局</div><div class="v">' + s.breakthroughTryRate + '% / ' + s.breakthroughWinRate + '%</div></div>' +
        '<div class="stat-box"><div class="k">跨年龄乱入</div><div class="v">' + s.ageViolations + ' 次</div></div>' +
        '<div class="stat-box"><div class="k">事件重复局数</div><div class="v">' + s.dupRuns + ' 局</div></div>' +
        '</div></div>' +
        '<div class="card"><div class="kicker">结局分布</div>' + statRows(s.endings, function (id) { var e = D.endings.filter(function (x) { return x.id === id; })[0]; return e ? e.name : id; }) + '</div>' +
        '<div class="card"><div class="kicker">境界分布</div>' + statRows(s.realms) + '</div>' +
        '<div class="card"><div class="kicker">起始功法分布（Top 10）</div>' + statRows(s.startTechs, function (id) { return (TECH_BY_ID[id] || {}).name || id; }) + '</div>';
    }
    html += '<button class="btn btn-ghost" data-xx="tab" data-id="settings" type="button">返回设置</button>';
    viewEl.innerHTML = html;
  }

  /* ---------- 主渲染 ---------- */
  var screens = {
    'home': renderHome, 'technique': renderTechnique, 'talent': renderTalent, 'curse': renderCurse,
    'extra-talent': renderExtraTalent, 'year': renderYear, 'retreat': renderRetreat, 'result': renderResult,
    'breakthrough': renderBreakthrough, 'battle': renderBattle, 'battle-result': renderBattleResult,
    'ending': renderEnding, 'stats': renderStats, 'log': renderLog, 'settings': renderSettings, 'testmode': renderTestmode
  };
  function render() {
    if (!active) return;
    document.body.classList.add('xx-mode');
    viewEl.innerHTML = '';
    tabbarEl.hidden = true;
    topSettingsBtn.hidden = true;
    if (sideEl) sideEl.innerHTML = '';
    if (navEl) navEl.innerHTML = '';
    if (kbdEl) kbdEl.hidden = true;
    if (brandEl) brandEl.textContent = screen === 'home' ? '修仙人生' : '人生重启 · 修仙';
    var fn = screens[screen] || renderHome;
    fn();
    global.scrollTo(0, 0);
  }
  function openHome() {
    active = true;
    state = E.load();
    screen = 'home';
    setNotice('', '');
    render();
  }
  function exitToMenu() {
    active = false;
    document.body.classList.remove('xx-mode');
    if (brandEl) brandEl.textContent = '人生重启模拟器';
    if (global.__LIFE_CITY_APP__ && global.__LIFE_CITY_APP__.backToRoot) global.__LIFE_CITY_APP__.backToRoot();
  }
  function afterPhase() {
    screen = phaseScreen();
    render();
  }
  function act(name, id) {
    var prev = ui.confirm; ui.confirm = null;
    setNotice('', '');
    try {
      if (name === 'xx-continue') {
        var sv = E.load();
        if (!sv) { setNotice('未找到修仙存档，请开始新修仙人生。', 'err'); render(); return; }
        state = sv; afterPhase(); return;
      }
      if (name === 'xx-new') {
        state = E.createLife(); persist(); screen = 'technique'; render(); return;
      }
      if (name === 'xx-back-menu') { exitToMenu(); return; }
      if (name === 'pick-tech') {
        E.chooseTechnique(state, id); persist(); screen = 'talent'; render(); return;
      }
      if (name === 'reroll-tech') { E.rerollTechniques(state); persist(); render(); return; }
      if (name === 'pick-talent' || name === 'pick-extra-talent') {
        E.chooseTalent(state, id); persist(); afterPhase(); return;
      }
      if (name === 'reroll-talent') { E.rerollTalents(state); persist(); render(); return; }
      if (name === 'goto-curse') { screen = 'curse'; render(); return; }
      if (name === 'back-talent') { screen = 'talent'; render(); return; }
      if (name === 'pick-curse') { E.chooseCurse(state, id); persist(); screen = 'talent'; render(); return; }
      if (name === 'cancel-curse') { E.cancelCurse(state); persist(); render(); return; }
      if (name === 'choose') {
        E.chooseOption(state, id); persist(); screen = 'result'; render(); return;
      }
      if (name === 'retreat-open') {
        if (state.cultiv >= E.thresholdOf(state)) { setNotice('修为已满，必须立即突破。', 'err'); render(); return; }
        screen = 'retreat'; render(); return;
      }
      if (name === 'retreat-go') {
        var years = parseInt(id, 10);
        try { E.chooseRetreat(state, years); persist(); screen = 'result'; render(); }
        catch (err) { screen = 'year'; setNotice(err.message, 'err'); persist(); render(); }
        return;
      }
      if (name === 'advance') {
        E.advance(state); persist(); afterPhase(); return;
      }
      if (name === 'breakthrough') {
        E.resolveBreakthrough(state, id); persist(); afterPhase(); return;
      }
      if (name === 'battle') {
        E.resolveBattle(state, id); persist(); screen = 'battle-result'; render(); return;
      }
      if (name === 'leave-battle') {
        E.leaveBattle(state); persist(); afterPhase(); return;
      }
      if (name === 'equip-tech') { E.equipTechnique(state, id); persist(); render(); return; }
      if (name === 'upgrade-tech') { E.upgradeTechnique(state, id); persist(); render(); return; }
      if (name === 'tab') {
        if (id === 'year') { screen = phaseScreen(); }
        else if (id === 'stats' || id === 'log' || id === 'settings') screen = id;
        render(); return;
      }
      if (name === 'goto-test') { screen = 'testmode'; render(); return; }
      if (name === 'run-test') {
        ui.testing = true; render();
        setTimeout(function () {
          try { ui.testStats = runTest(200); setNotice('已完成 200 局修仙模拟。', 'ok'); }
          catch (err) { setNotice('模拟失败：' + err.message, 'err'); }
          ui.testing = false; render();
        }, 30);
        return;
      }
      if (name === 'goto-import') { screen = 'settings'; render(); return; }
      if (name === 'ask-restart') {
        if (prev === 'restart') { act('xx-new'); return; }
        ui.confirm = 'restart'; setNotice('重开将放弃当前修仙进度，请再次点击确认。', 'err'); render(); return;
      }
      if (name === 'ask-clear') {
        if (prev === 'clear') { E.clearSave(); state = null; active = true; screen = 'home'; ui.confirm = null; setNotice('修仙存档已清空。', 'ok'); render(); return; }
        ui.confirm = 'clear'; setNotice('清空后无法恢复，请再次点击确认。', 'err'); render(); return;
      }
      if (name === 'ask-end') {
        if (prev === 'end') { E.requestEnd(state); persist(); screen = 'ending'; render(); return; }
        ui.confirm = 'end'; setNotice('主动结束将按当前修行立即结算结局，请再次点击确认。', 'err'); render(); return;
      }
      if (name === 'copy-export') {
        var txt = document.getElementById('xx-export-text'); if (!txt) return;
        txt.select();
        try { document.execCommand('copy'); } catch (e) {}
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt.value).then(function () { setNotice('修仙存档已复制。', 'ok'); render(); }, function () { setNotice('请长按文本框手动复制。', 'err'); render(); });
        } else { setNotice('请长按文本框手动复制。', 'err'); render(); }
        return;
      }
      if (name === 'download-export') {
        var d = document.getElementById('xx-export-text'); if (!d) return;
        try {
          var blob = new Blob([d.value], { type: 'application/json;charset=utf-8' });
          var url = URL.createObjectURL(blob); var a = document.createElement('a');
          a.href = url; a.download = '修仙存档-' + new Date().toISOString().slice(0, 10) + '.json';
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
          setNotice('已生成修仙存档文件。', 'ok');
        } catch (e) { setNotice('下载失败，请改用复制存档。', 'err'); }
        render(); return;
      }
      if (name === 'do-import') {
        var imp = document.getElementById('xx-import-text');
        if (!imp || !imp.value.trim()) { setNotice('请先粘贴修仙存档内容。', 'err'); render(); return; }
        state = E.deserialize(imp.value.trim()); persist(); afterPhase(); setNotice('修仙存档导入成功。', 'ok'); render(); return;
      }
    } catch (err) {
      setNotice(err.message || String(err), 'err');
      render();
    }
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-xx]');
    if (!btn || btn.disabled) return;
    act(btn.getAttribute('data-xx'), btn.getAttribute('data-id'));
  });

  global.LIFE_XX_APP = {
    openHome: openHome,
    isActive: function () { return active; },
    getState: function () { return state; },
    getScreen: function () { return screen; },
    getEvent: function () { return state && state.phase === 'year' ? E.getEvent(state) : null; },
    getTestStats: function () { return ui.testStats; },
    act: act,
    runTest: runTest,
    reload: function () { state = E.load(); afterPhase(); }
  };
})(window);
