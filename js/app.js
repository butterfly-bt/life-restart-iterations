/* 纯文字人生重启模拟器 - 界面渲染与交互（无外部依赖，移动端单列优先） */
(function (global) {
  'use strict';

  var D = global.LIFE_DATA;
  var E = global.LIFE_ENGINE;
  var T = global.LIFE_TALENTS;
  var SEEDS = global.LIFE_SEED_EVENTS || [];
  var CHAINS = global.LIFE_CHAINS || [];
  var TM = global.LIFE_TESTMODE;
  var viewEl = document.getElementById('view');
  var tabbarEl = document.getElementById('tabbar');
  var topSettingsBtn = document.getElementById('btn-top-settings');

  var state = null;
  var ui = {
    screen: 'home', // home | talent | curse | extra-talent | event | stats | log | result | ending | settings | testmode
    backScreen: 'home',
    settingsMode: 'overlay',
    notice: '', noticeType: '',
    confirmKey: null,
    testStats: null,
    testing: false
  };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmtMoney(n) {
    var sign = n < 0 ? '-' : '';
    return sign + '¥' + Math.abs(Math.round(n)).toLocaleString('zh-CN');
  }
  function signed(n, isMoney) {
    return (n > 0 ? '+' : '') + (isMoney ? fmtMoney(n) : String(n));
  }
  function persist() { if (state) E.save(state); }
  function setNotice(msg, type) { ui.notice = msg || ''; ui.noticeType = type || ''; }
  function screenForPhase(phase) {
    if (phase === 'talent') {
      if (state && state.curseChosen && state.talentId && state.extraTalentChoices.length) return 'extra-talent';
      return 'talent';
    }
    if (phase === 'result') return 'result';
    if (phase === 'ending') return 'ending';
    return 'event';
  }
  function rarityChip(t) {
    return t ? '<span class="rarity rarity-' + esc(t.rarity) + '">' + esc(t.rarity) + (t.no ? ' #' + t.no : '') + '</span>' : '';
  }
  function talentNames() {
    var ids = [];
    if (state.talentId) ids.push(state.talentId);
    (state.talents || []).forEach(function (id) { if (ids.indexOf(id) === -1) ids.push(id); });
    return ids.map(function (id) { var t = T.byId(id); return t ? t.name + '(' + t.rarity + ')' : id; }).join(' + ');
  }

  function noticeHtml() {
    return ui.notice ? '<div class="notice ' + esc(ui.noticeType) + '">' + esc(ui.notice) + '</div>' : '';
  }
  function choiceCount() {
    return (state.history || []).filter(function (h) { return h && !h.sys; }).length;
  }
  function statusChipsHtml() {
    var chips = ['<span class="chip chip-job">职业：' + esc(E.jobLabel(state)) + '</span>'];
    if (state.married || (state.flags || []).indexOf('已婚') !== -1) chips.push('<span class="chip chip-warm">已婚</span>');
    if (state.res.money < 0) chips.push('<span class="chip chip-bad">负债中</span>');
    if (state.tags && state.tags['有子女']) chips.push('<span class="chip">有子女</span>');
    return '<div class="tag-wall status-wall">' + chips.join('') + '</div>';
  }
  function careerCard() {
    var j = E.ensureJob(state);
    function row(k, v) {
      return '<div class="stat-row"><span class="nm">' + esc(k) + '</span><span class="vl">' + esc(v) + '</span></div>';
    }
    var rows = [row('职业状态', E.jobLabel(state))];
    if (j.status === '在职') {
      rows.push(row('公司', j.company || '—'));
      rows.push(row('职位 / 等级', (j.position || '—') + ' · ' + (j.level || '普通岗')));
      rows.push(row('入职年份', j.hireYear + ' 岁'));
      rows.push(row('在职年数', j.years + ' 年'));
      rows.push(row('当前年薪', '¥' + Math.round(j.salary).toLocaleString('zh-CN') + '（' + (Math.round(j.salary / 1000) / 10) + ' 万）'));
    } else if (j.status === '离职冷静期') {
      rows.push(row('原公司 / 职位', (j.lastCompany || '—') + ' · ' + (j.lastPosition || '—')));
      rows.push(row('冷静期截止', (j.coolingUntil || 0) + ' 岁（期间无工资）'));
    } else if (j.status === '退休') {
      rows.push(row('原公司 / 职位', (j.lastCompany || '—') + ' · ' + (j.lastPosition || '—')));
      rows.push(row('退休时年薪', '¥' + Math.round(j.lastSalary || 0).toLocaleString('zh-CN')));
      rows.push(row('每年养老金', '¥' + Math.round(j.pension || 0).toLocaleString('zh-CN') + '（低于在职年薪）'));
    } else if (j.lastCompany) {
      rows.push(row('上一份工作', j.lastCompany + ' · ' + (j.lastPosition || '—')));
    }
    return '<div class="card card-warm"><div class="kicker">职业状态</div>' + rows.join('') +
      '<div class="divider"></div><div class="small muted">工资公式：职位基础工资（普通岗5万 / 技术岗10万 / 管理岗20万 / 高管50万）×（1 + 智力×0.03 + 魅力×0.02）× 工龄系数（1 + 在职年数×0.03，封顶2.0）。每年年初固定结算一次；无业与离职冷静期无工资，退休改领养老金，负债时先扣利息与催收。</div></div>';
  }
  function identityCard() {
    var curse = state.curseId ? T.byId(state.curseId) : null;
    return '<div class="card card-strong desk-dup">' +
      '<div class="identity"><div><div class="identity-name">' + esc(state.name) + '</div>' +
      '<div class="muted">' + esc(state.birthplace) + ' · ' + esc(E.stageOf(state.age)) + ' · 天赋：' + esc(talentNames() || '无') + '</div>' +
      (curse ? '<div class="small" style="color:var(--bad);font-weight:800">诅咒：' + esc(curse.name) + '（' + esc(curse.desc) + '）</div>' : '') +
      '</div><div class="age-badge">' + esc(state.age) + ' 岁</div></div>' +
      '<div class="divider"></div>' + statusChipsHtml() +
      '<div class="small muted" style="margin-top:8px">已走过 ' + Math.max(0, state.age - D.startAge) + ' 年 · 做出 ' + choiceCount() + ' 次选择 · 第 ' + (choiceCount() + 1) + ' 年</div>' +
      '</div>';
  }
  function resourceCard() {
    var html = '<div class="card desk-dup"><div class="kicker">当前资源</div><div class="res-grid">';
    D.resources.forEach(function (r) {
      var v = state.res[r.key];
      var text = r.key === 'money' ? fmtMoney(v) : String(Math.round(v));
      var cap = r.key === 'money' ? 20000 : (state.healthCap || 100);
      var pct = r.key === 'money' ? Math.max(0, Math.min(100, (v / cap) * 100)) : Math.max(0, Math.min(100, (v / cap) * 100));
      var cls = r.key === 'health' && v < 30 ? 'bad' : (r.key === 'mood' && v < 30 ? 'bad' : (r.key === 'money' && v < 0 ? 'bad' : ''));
      html += '<div class="res-item"><div class="res-head"><span>' + esc(r.name) + '</span><span class="res-val">' + esc(text) + '</span></div>' +
        '<div class="bar"><div class="bar-fill ' + cls + '" style="width:' + pct.toFixed(1) + '%"></div></div></div>';
    });
    var creditLine = state.credit != null
      ? '<div class="small" style="margin-top:8px">信用：<strong>' + Math.round(state.credit) + '</strong>' +
        (state.res.money < 0 ? ' · <span style="color:var(--bad);font-weight:800">负债中（连续 ' + (state.debtYears || 0) +
          ' 年，每年计息、催收与信用下降）</span>' : '') + '</div>'
      : '';
    return html + '</div>' + creditLine + '</div>';
  }
  function attrGridHtml() {
    var html = '<div class="attr-grid">';
    D.attrs.forEach(function (a) {
      var v = state.attr[a.key];
      var pips = '';
      for (var i = 1; i <= 10; i++) pips += '<span class="pip' + (i <= v ? ' on' : '') + '"></span>';
      html += '<div class="attr-item"><div class="attr-head"><span class="attr-name">' + esc(a.name) + '</span><span class="attr-num">' + v + '</span></div>' +
        '<div class="pips">' + pips + '</div><div class="attr-desc">' + esc(a.desc) + '</div></div>';
    });
    return html + '</div>';
  }
  function tagWallHtml(limit) {
    var keys = Object.keys(state.tags).sort(function (a, b) { return state.tags[b] - state.tags[a]; });
    if (limit) keys = keys.slice(0, limit);
    if (!keys.length) return '<div class="muted">还没有积累任何因果标签。</div>';
    return '<div class="tag-wall">' + keys.map(function (k) {
      return '<span class="chip ' + (D.tagInfo[k] ? 'chip-warm' : '') + '">' + esc(k) + ' ×' + state.tags[k] + '</span>';
    }).join('') + '</div>';
  }
  function deltaHtml(delta, attrDelta) {
    var parts = [];
    D.resources.forEach(function (r) {
      if (delta && delta[r.key]) parts.push('<span class="delta ' + (delta[r.key] > 0 ? 'plus' : 'minus') + '">' + esc(r.name) + ' ' + esc(signed(delta[r.key], r.key === 'money')) + '</span>');
    });
    D.attrs.forEach(function (a) {
      if (attrDelta && attrDelta[a.key]) parts.push('<span class="delta ' + (attrDelta[a.key] > 0 ? 'plus' : 'minus') + '">' + esc(a.name) + ' ' + esc(signed(attrDelta[a.key])) + '</span>');
    });
    return parts.length ? '<div class="delta-row">' + parts.join('') + '</div>' : '';
  }
  function checkHtml(c) {
    if (!c) return '<div class="check-line">本次选择无需属性检定。</div>';
    var bonusText = c.bonus ? ' + 天赋/复盘 ' + c.bonus : '';
    var extra = [];
    if (c.luckySave) extra.push('贵人相助/险过');
    if (c.avoidedCritical) extra.push('危机预判');
    if (c.review) extra.push('复盘 +' + c.review);
    return '<div class="check-line">' + esc(c.attrName) + '检定：掷出 ' + c.roll + ' + ' + esc(c.attrName) + ' ' + c.stat + bonusText +
      ' = ' + c.total + '，目标 ' + c.dc + ' → <strong>' + (c.success ? '成功' : '失败') + '</strong>' +
      (extra.length ? '（' + extra.join('、') + '）' : '') + '</div>';
  }
  function hintHtml(hints) {
    if (!hints || !hints.length) return '';
    return hints.map(function (h) {
      var cls = h.type === 'warn' ? ' warn' : (h.type === 'tone' ? ' tone' : '');
      return '<div class="hint-box' + cls + '">' + esc(h.text) + '</div>';
    }).join('');
  }
  function logEntryHtml(entry) {
    if (entry.sys) {
      var sysCls = (entry.sysType === 'salary' || entry.sysType === 'pension') ? ' log-salary' : ' log-job';
      return '<div class="log-item' + sysCls + '">' +
        '<div class="log-age">' + esc(entry.age) + ' 岁 · ' + esc(entry.eventTitle) + '</div>' +
        '<div class="log-text">' + esc(entry.text) + '</div>' +
        deltaHtml(entry.delta, {}) +
        '</div>';
    }
    return '<div class="log-item' + (entry.jobChange ? ' log-job' : '') + '">' +
      '<div class="log-age">' + esc(entry.age) + ' 岁' + (entry.seed ? ' · 种子 #' + entry.seed : '') + ' · ' + esc(entry.eventTitle) + '</div>' +
      '<div class="log-choice">选择了：' + esc(entry.optionLabel) + ' <span class="chip chip-accent">' + esc(entry.tag) + '</span>' +
      (entry.seedTag && entry.seedTag !== entry.tag ? '<span class="chip">' + esc(entry.seedTag) + '</span>' : '') + '</div>' +
      (entry.jobChange ? '<div class="log-job-line">职业变化：<strong>' + esc(entry.jobChange.label || entry.jobChange.type) + '</strong></div>' : '') +
      checkHtml(entry.check) +
      '<div class="log-text">' + esc(entry.text) + '</div>' +
      deltaHtml(entry.delta, entry.attrDelta) +
      (entry.newTags && entry.newTags.length ? '<div class="small muted">写入因果：' + entry.newTags.map(esc).join('、') + '</div>' : '') +
      '</div>';
  }

  /* ---------- 页面 ---------- */
  function renderHome() {
    var saved = E.load();
    var continueBtn = saved
      ? '<button class="btn btn-primary" data-act="continue" type="button">继续上一段人生（' + esc(saved.name) + ' · ' + esc(saved.age) + ' 岁）</button>'
      : '';
    var xxSaved = null;
    try { if (global.LIFE_XX_ENGINE) xxSaved = global.LIFE_XX_ENGINE.load(); } catch (e) {}
    var xxStatus = xxSaved ? ('继续修仙（' + xxSaved.name + ' · ' + xxSaved.age + ' 岁）') : '进入修仙模式 →';
    viewEl.innerHTML =
      '<div class="mode-entries">' +
      '<button class="mode-entry mode-entry-city" data-act="mode-city" type="button">' +
      '<span class="mode-kicker">模式一</span><span class="mode-name">都市人生</span>' +
      '<span class="mode-desc">六维属性 · 天赋三选一 · 318 年度事件 · 职业与跨年因果链</span>' +
      '<span class="mode-go">' + (saved ? '继续都市人生（' + esc(saved.name) + ' · ' + esc(saved.age) + ' 岁）' : '从出生开始新人生 →') + '</span></button>' +
      '<button class="mode-entry mode-entry-xx" data-act="mode-xx" type="button">' +
      '<span class="mode-kicker">模式二</span><span class="mode-name">修仙人生</span>' +
      '<span class="mode-desc">七大境界 · 四百功法 · 一千事件 · 闭关突破战斗</span>' +
      '<span class="mode-go">' + esc(xxStatus) + '</span></button>' +
      '</div>' +
      '<div class="hero"><div class="kicker">纯文字 · 手机版 / 电脑版 · 108天赋 / 318事件</div><h1>人生重启<br>模拟器</h1>' +
      '<hr class="hero-line"><p class="hero-sub">六维属性、天赋三选一（可重抽、可带诅咒换额外天赋）、年度抉择与跨年因果，写下一个人的一生。</p></div>' +
      noticeHtml() +
      '<div class="stack">' + continueBtn +
      '<button class="btn ' + (saved ? '' : 'btn-primary') + '" data-act="restart" type="button">开始新人生</button>' +
      '<button class="btn btn-ghost" data-act="goto-import" type="button">导入存档</button></div>' +
      '<div class="card" style="margin-top:16px"><div class="kicker">玩法</div>' +
      '<ul class="rule-list small"><li>随机出生：体质、智力、魅力、家境、运气、意志各 1–10。</li>' +
      '<li>开局 108 天赋抽 3 选 1，可重抽 1 次；可选「带 1 个诅咒换 1 个额外天赋」。</li>' +
      '<li>318 个分阶段年度事件，每年只出现 1 个主事件、2–3 个选项；选一次即跨一年。</li>' +
      '<li>职业硬状态：无业 / 在职（公司·职位·等级·在职年数·年薪）/ 离职冷静期 / 退休；在职每年自动结算工资，退休改领养老金。</li>' +
      '<li>选择写入倾向与因果标签，后续事件池依历史、标签、属性、天赋与资源筛选加权。</li>' +
      '<li>进度自动保存在本机，可导出导入；设置页可一键模拟 200 局查看统计。</li></ul></div>';
  }

  function talentCardsHtml(ids, act) {
    return ids.map(function (id) {
      var t = T.byId(id);
      if (!t) return '';
      return '<button class="btn talent-card" data-act="' + act + '" data-id="' + esc(t.id) + '" type="button">' +
        '<span class="option-label">' + esc(t.name) + rarityChip(t) + '</span>' +
        '<span class="small muted" style="display:block;text-align:left">' + esc(t.desc) + '</span></button>';
    }).join('');
  }

  function renderTalent() {
    var curse = state.curseId ? T.byId(state.curseId) : null;
    var html = '<div class="card card-strong"><div class="kicker">随机出生</div>' +
      '<div class="identity"><div><div class="identity-name">' + esc(state.name) + '</div>' +
      '<div class="muted">出生于' + esc(state.birthplace) + ' · ' + esc(state.age) + ' 岁</div></div>' +
      '<div class="age-badge">初始</div></div><div class="divider"></div>' + attrGridHtml() +
      '<div class="divider"></div><div class="small muted">起始资源：' + fmtMoney(state.res.money) + ' · 健康 ' + state.res.health + ' · 心情 ' + state.res.mood + ' · 声望 ' + state.res.fame + ' · 关系 ' + state.res.rel + '</div></div>' +
      noticeHtml() +
      (curse ? '<div class="notice err">已背负诅咒「' + esc(curse.name) + '」：' + esc(curse.desc) + '。选定主天赋后可再获得 1 项额外天赋。<button class="btn btn-sm btn-ghost" style="margin-top:8px" data-act="cancel-curse" type="button">撤销诅咒</button></div>' : '') +
      '<div class="card"><div class="kicker">天赋三选一</div><h2>这一生，你带着什么上路？</h2>' +
      '<p class="muted small">天赋会真实影响检定、事件权重、资源变化、失败补救与日志提示。</p></div>' +
      talentCardsHtml(state.talentChoices, 'pick-talent') +
      '<div class="stack" style="margin-top:12px">' +
      '<button class="btn btn-sm" data-act="reroll-talent" type="button"' + (state.rerollLeft <= 0 ? ' disabled' : '') + '>' +
      (state.rerollLeft > 0 ? '重抽天赋（剩余 ' + state.rerollLeft + ' 次）' : '重抽机会已用完') + '</button>' +
      (curse ? '' : '<button class="btn btn-sm btn-warm" data-act="goto-curse" type="button">带 1 个诅咒，换 1 个额外天赋</button>') +
      '</div>';
    viewEl.innerHTML = html;
  }

  function renderCurse() {
    var html = '<div class="card card-warm card-strong"><div class="kicker">诅咒契约</div><h2>选一个负面效果，换一次额外天赋</h2>' +
      '<p class="small muted">诅咒会全程真实生效（检定减值、衰减增加、大失败概率提高或资源流失）；选定主天赋后可再从 3 个额外天赋中选 1 个。</p></div>' +
      noticeHtml();
    T.curses.forEach(function (c) {
      html += '<button class="btn talent-card" data-act="pick-curse" data-id="' + esc(c.id) + '" type="button">' +
        '<span class="option-label">' + esc(c.name) + rarityChip(c) + '</span>' +
        '<span class="small" style="display:block;text-align:left;color:var(--bad)">' + esc(c.desc) + '</span></button>';
    });
    html += '<button class="btn btn-ghost" style="margin-top:10px" data-act="back" type="button">再想想，返回</button>';
    viewEl.innerHTML = html;
  }

  function renderExtraTalent() {
    viewEl.innerHTML = '<div class="card card-strong"><div class="kicker">诅咒的馈赠</div><h2>再选 1 项额外天赋</h2>' +
      '<p class="small muted">主天赋：' + esc((T.byId(state.talentId) || {}).name || '') + '；诅咒：' + esc((T.byId(state.curseId) || {}).name || '') + '。两项天赋的效果会叠加生效。</p></div>' +
      noticeHtml() + talentCardsHtml(state.extraTalentChoices, 'pick-extra-talent');
  }

  function renderEvent() {
    var ev = E.getEvent(state);
    var html = identityCard() + resourceCard() + noticeHtml() +
      '<div class="card card-accent card-strong"><div class="seed-line">' +
      '<span class="seed-no">种子 #' + (ev.seed || 'legacy') + (ev.origSeed ? ' · 追加 #' + ev.origSeed : '') + '</span>' +
      '<span class="chip chip-warm">' + esc(ev.stage) + '</span>' +
      (ev.tags || []).slice(0, 4).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') +
      '</div>' +
      '<div class="kicker">' + esc(state.age) + ' 岁 · 年度主事件</div>' +
      '<div class="event-title">' + esc(ev.title) + '</div>' +
      '<p class="event-text">' + esc(ev.text) + '</p>' +
      hintHtml(ev.hints) +
      '<div class="divider"></div><div class="kicker" style="margin-bottom:10px">选择一项（本年仅此一次）</div>';
    ev.options.forEach(function (o, idx) {
      var hint = o.check ? (D.attrs.filter(function (a) { return a.key === o.check.attr; })[0].name + '检定 ' + o.check.dc) : '无检定';
      html += '<button class="option-btn" data-act="choose" data-id="' + esc(o.id) + '" type="button">' +
        '<span class="option-label">' + (idx + 1) + '. ' + esc(o.label) + '</span>' +
        '<span class="option-meta"><span class="chip chip-accent">' + esc(o.seedTag || o.tag) + '</span>' +
        '<span class="chip">' + esc(o.tag) + '</span><span class="check-hint">' + esc(hint) + '</span></span>' +
        '</button>';
    });
    html += '</div>';
    if (state.history.length) {
      var last = state.history[state.history.length - 1];
      html += '<div class="card"><div class="kicker">上一年回响</div><div class="small">' +
        esc(last.age) + ' 岁 · ' + esc(last.eventTitle) + ' → ' + esc(last.optionLabel) +
        '<div class="muted" style="margin-top:4px">' + esc(last.text) + '</div></div></div>';
    }
    viewEl.innerHTML = html;
  }

  function renderStats() {
    var m = E.talentMods(state);
    var html = identityCard() + noticeHtml() +
      '<div class="card"><div class="kicker">六维属性</div>' + attrGridHtml() + '</div>' + resourceCard() + careerCard() +
      '<div class="card card-warm"><div class="kicker">天赋与诅咒效果</div>' +
      E.activeTalents(state).map(function (t) {
        return '<div class="stat-row"><span class="nm"><strong>' + esc(t.name) + '</strong>' + rarityChip(t) +
          '<div class="small muted">' + esc(t.desc) + '</div></span></div>';
      }).join('') +
      (state.chainLocked ? '<div class="divider"></div><div class="small">已锁定强化因果链：<strong>' + esc((CHAINS.filter(function (c) { return c.id === state.chainLocked; })[0] || {}).name || '') + '</strong></div>' : '') +
      '</div>' +
      '<div class="card"><div class="kicker">因果标签</div>' + tagWallHtml() + '</div>' +
      (m.showOdds ? '<div class="card"><div class="kicker">系统面板</div><div class="small">已启用隐藏成功率与属性修正显示；当前检定总加成见每个选项提示。</div></div>' : '');
    viewEl.innerHTML = html;
  }

  function renderLog() {
    var completed = (state.chainCompleted || []).map(function (id) {
      var ch = CHAINS.filter(function (c) { return c.id === id; })[0];
      return ch ? '<span class="chip chip-good">' + esc(ch.name) + '</span>' : '';
    }).join('');
    var html = identityCard() + noticeHtml() +
      '<div class="card"><div class="kicker">因果标签汇总</div>' + tagWallHtml() +
      '<div class="divider"></div><div class="kicker">已完成的跨年因果链（' + (state.chainCompleted || []).length + ' / ' + CHAINS.length + '）</div>' +
      (completed || '<div class="muted">尚未完成跨年因果链。</div>') +
      '<div class="divider"></div><div class="small muted">历史选择与标签会改变后续事件的权重、文本与选项。</div></div>' +
      '<div class="card"><div class="kicker">人生日志 · 共 ' + state.history.length + ' 条</div>';
    if (!state.history.length) html += '<div class="muted">尚未做出任何选择。</div>';
    else for (var i = state.history.length - 1; i >= 0; i--) html += logEntryHtml(state.history[i]);
    html += '</div>';
    viewEl.innerHTML = html;
  }

  function renderResult() {
    var r = state.pendingResult;
    if (!r) { ui.screen = 'event'; render(); return; }
    var m = E.talentMods(state);
    var canReroll = m.rerollKey > 0 && (state.used.rerollKey || 0) < m.rerollKey && r.check && !r.check.success;
    var canExtra = m.extraAction > 0 && state.used.extraActionAge !== state.age;
    var activeChains = CHAINS.filter(function (ch) { return E.chainProgress(state, ch) > 0 && state.chainCompleted.indexOf(ch.id) === -1; });
    var html = '<div class="card card-strong"><div class="kicker">' + esc(r.age) + ' 岁 · 年度结算' + (r.seed ? ' · 种子 #' + r.seed : '') + '</div>' +
      '<h2>' + esc(r.eventTitle) + '</h2>' +
      '<div class="small muted" style="margin-bottom:12px">你的选择：' + esc(r.optionLabel) + ' <span class="chip chip-accent">' + esc(r.seedTag || r.tag) + '</span></div>' +
      checkHtml(r.check) +
      '<div class="result-text">' + esc(r.text) + '</div>' +
      (r.jobChange ? '<div class="hint-box">职业变化：' + esc(r.jobChange.label || r.jobChange.type) + '</div>' : '') +
      (r.extraNote ? '<div class="hint-box">' + esc(r.extraNote) + '</div>' : '') +
      ((state.debtNotices || []).slice(-1)[0] && state.debtNotices[state.debtNotices.length - 1].age === state.age
        ? '<div class="hint-box warn">' + esc(state.debtNotices[state.debtNotices.length - 1].text) + '</div>' : '') +
      deltaHtml(r.delta, r.attrDelta) +
      (r.newTags && r.newTags.length ? '<div class="kicker" style="margin-top:12px">写入因果标签</div><div class="tag-wall">' + r.newTags.map(function (tg) { return '<span class="chip chip-warm">' + esc(tg) + '</span>'; }).join('') + '</div>' : '') +
      (r.flagsAdded && r.flagsAdded.length ? '<div class="small muted" style="margin-top:10px">人生状态变化：' + r.flagsAdded.map(esc).join('、') + '</div>' : '') +
      '</div>' + noticeHtml();

    if (canExtra) {
      html += '<div class="card"><div class="kicker">额外行动（本天赋每年 1 次，不增加年度主事件）</div>' +
        '<div class="btn-row"><button class="btn btn-sm" data-act="extra" data-id="rest" type="button">休息</button>' +
        '<button class="btn btn-sm" data-act="extra" data-id="study" type="button">读书</button>' +
        '<button class="btn btn-sm" data-act="extra" data-id="save" type="button">理账</button></div></div>';
    }
    if (canReroll) {
      html += '<button class="btn btn-sm btn-warm" style="margin-bottom:10px" data-act="reroll-key" type="button">命运改写：重选本年关键选项（声望 -8）</button>';
    }
    if (m.chainLock && !state.chainLocked && activeChains.length) {
      html += '<div class="card"><div class="kicker">因果律：锁定一条因果链强化</div>' +
        activeChains.slice(0, 3).map(function (ch) {
          return '<button class="btn btn-sm" style="margin-bottom:6px" data-act="lock-chain" data-id="' + esc(ch.id) + '" type="button">强化「' + esc(ch.name) + '」</button>';
        }).join('') + '</div>';
    }
    var willEnd = E.checkEnding({ age: state.age + 1, attr: state.attr, res: state.res, flags: state.flags, tags: state.tags, chainCompleted: state.chainCompleted });
    html += '<button class="btn btn-primary" data-act="advance" type="button">' +
      (willEnd ? '查看人生结局' : '进入下一年（' + (state.age + 1) + ' 岁）') + '</button>';
    viewEl.innerHTML = html;
  }

  function renderEnding() {
    var e = E.endingOf(state) || { title: '平凡一生', text: '故事到此告一段落。', epitaph: '' };
    var topTags = Object.keys(state.tags).sort(function (a, b) { return state.tags[b] - state.tags[a]; }).slice(0, 8);
    var html = '<div class="ending-hero"><div class="kicker">人生结局</div><h1>' + esc(e.title) + '</h1>' +
      '<p style="margin:0;color:#ded8c9">' + esc(e.text(state)) + '</p></div>' + noticeHtml() +
      '<div class="card"><div class="kicker">这一生的刻度</div><div class="stat-list">' +
      '<div class="stat-box"><div class="k">姓名</div><div class="v">' + esc(state.name) + '</div></div>' +
      '<div class="stat-box"><div class="k">结算年龄</div><div class="v">' + esc(state.age) + ' 岁</div></div>' +
      '<div class="stat-box"><div class="k">做出选择</div><div class="v">' + choiceCount() + ' 次</div></div>' +
      '<div class="stat-box"><div class="k">天赋</div><div class="v">' + esc(talentNames() || '无') + '</div></div>' +
      '<div class="stat-box"><div class="k">金钱</div><div class="v">' + esc(fmtMoney(state.res.money)) + '</div></div>' +
      '<div class="stat-box"><div class="k">声望</div><div class="v">' + esc(state.res.fame) + '</div></div>' +
      '</div><div class="divider"></div><div class="kicker">最重的因果标签</div>' +
      (topTags.length ? '<div class="tag-wall">' + topTags.map(function (tg) { return '<span class="chip chip-warm">' + esc(tg) + ' ×' + state.tags[tg] + '</span>'; }).join('') + '</div>' : '<div class="muted">无</div>') +
      '<div class="divider"></div><div class="kicker">完成因果链 ' + (state.chainCompleted || []).length + ' / ' + CHAINS.length + '</div>' +
      ((state.chainCompleted || []).map(function (id) {
        var ch = CHAINS.filter(function (c) { return c.id === id; })[0];
        return ch ? '<span class="chip chip-good">' + esc(ch.name) + '</span>' : '';
      }).join('') || '<div class="muted">无</div>') +
      (e.epitaph ? '<div class="divider"></div><div class="small muted">' + esc(e.epitaph) + '</div>' : '') +
      '</div><div class="stack"><button class="btn btn-primary" data-act="restart" type="button">重启一段新人生</button>' +
      '<button class="btn" data-act="goto-log" type="button">回看这一生日志</button></div>';
    viewEl.innerHTML = html;
  }

  function statRows(items, total, labelFn) {
    return items.sort(function (a, b) { return b.v - a.v; }).map(function (it) {
      var pct = total ? (it.v / total * 100) : 0;
      return '<div class="stat-row"><span class="nm">' + esc(labelFn ? labelFn(it) : it.name) +
        '<div class="mini-bar"><span style="width:' + pct.toFixed(1) + '%"></span></div></span>' +
        '<span class="vl">' + it.v + ' (' + pct.toFixed(1) + '%)</span></div>';
    }).join('');
  }

  function renderTestmode() {
    var s = ui.testStats;
    var html = '<div class="card card-strong"><div class="kicker">测试模式</div><h2>一键模拟 200 局</h2>' +
      '<p class="small muted">使用与正式游戏完全相同的引擎流程跑 200 局，不覆盖当前存档；硬校验 59 岁后学段事件、已婚催婚/相亲、负债惩罚、职业系统（工资漏结算/误发、跳槽失败被离职、无业误触职场事件）、跨年龄乱入、重复事件与卡死。</p>' +
      '<button class="btn btn-primary" data-act="run-test" type="button"' + (ui.testing ? ' disabled' : '') + '>' +
      (ui.testing ? '正在模拟 200 局…' : (s ? '重新模拟 200 局' : '开始模拟 200 局')) + '</button></div>' + noticeHtml();
    if (s) {
      html += '<div class="card"><div class="kicker">总体统计</div><div class="stat-list">' +
        '<div class="stat-box"><div class="k">模拟局数</div><div class="v">' + s.count + '</div></div>' +
        '<div class="stat-box"><div class="k">平均寿命</div><div class="v">' + s.avgAge + ' 岁</div></div>' +
        '<div class="stat-box"><div class="k">平均经历</div><div class="v">' + s.avgYears + ' 年</div></div>' +
        '<div class="stat-box"><div class="k">结局种类</div><div class="v">' + s.distinctEndings + ' / ' + D.endings.length + '</div></div>' +
        '<div class="stat-box"><div class="k">事件触发率</div><div class="v">' + s.distinctSeeds + ' / ' + SEEDS.length +
          ' (' + Math.round(s.distinctSeeds / SEEDS.length * 100) + '%)</div></div>' +
        '<div class="stat-box"><div class="k">因果链触发率</div><div class="v">' + s.distinctChains + ' / ' + CHAINS.length +
          ' (' + Math.round(s.distinctChains / CHAINS.length * 100) + '%)</div></div>' +
        '<div class="stat-box"><div class="k">负债惩罚事件</div><div class="v">' + s.debtPenaltyEvents + ' 次 · 覆盖负债年 ' + s.debtCoverage + '%</div></div>' +
        '<div class="stat-box"><div class="k">负债发生局 / 触发率</div><div class="v">' + s.debtPenaltyEventRuns + ' / ' + s.count +
          ' (' + s.debtPenaltyEventRate + '%)</div></div>' +
        '<div class="stat-box"><div class="k">长期负债（8年+）坏结局率</div><div class="v">' + s.longDebtBadEndingRate + '%（' + s.longDebtRuns + ' 局）</div></div>' +
        '<div class="stat-box"><div class="k">有负债局坏结局率</div><div class="v">' + s.debtBadEndingRate + '%（无负债 ' + s.nonDebtBadEndingRate + '%）</div></div>' +
        '<div class="stat-box"><div class="k">在职工资漏结算</div><div class="v">' + s.missingSalarySettle + ' 次</div></div>' +
        '<div class="stat-box"><div class="k">无业/冷静期误发工资</div><div class="v">' + s.wrongSalaryPay + ' 次</div></div>' +
        '<div class="stat-box"><div class="k">跳槽失败改被离职</div><div class="v">' + s.jumpFailFired + ' 次 · 占跳槽 ' + s.jumpFailRate + '%（成功 ' + s.jumpSuccess + ' 次）</div></div>' +
        '<div class="stat-box"><div class="k">无业误触跳槽/裁员/升职</div><div class="v">' + s.unemployedJumpLayoffPromote + ' 次（职场类合计 ' + s.unemployedWorkplaceEvents + ' 次）</div></div>' +
        '<div class="stat-box"><div class="k">求职事件在职误触发</div><div class="v">' + s.seekingWhileEmployed + ' 次</div></div>' +
        '<div class="stat-box"><div class="k">工资 / 养老金发放</div><div class="v">' + s.salaryPayments + ' 次 / ' + s.pensionPayments + ' 次</div></div>' +
        '<div class="stat-box"><div class="k">职业状态年数</div><div class="v">在职 ' + s.employedYears + ' · 无业 ' + s.unemployedYears +
          ' · 冷静期 ' + s.coolingYears + ' · 退休 ' + s.retiredYears + '</div></div>' +
        '<div class="stat-box"><div class="k">入职/跳槽/升职/离职/被离职/退休</div><div class="v">' + s.hireCount + '/' + s.jumpSuccess + '/' +
          s.promoteCount + '/' + s.leaveCount + '/' + s.fireCount + '/' + s.retireCount + '</div></div>' +
        '<div class="stat-box"><div class="k">59岁后学段事件</div><div class="v">' + s.oldSchoolAfter59 + ' 次</div></div>' +
        '<div class="stat-box"><div class="k">已婚催婚/相亲</div><div class="v">' + s.marriedCuihunCount + ' 次</div></div>' +
        '<div class="stat-box"><div class="k">跨年龄乱入</div><div class="v">' + s.ageViolations + ' 次</div></div>' +
        '<div class="stat-box"><div class="k">重复事件</div><div class="v">' + s.duplicateEvents + ' 次 · ' + s.duplicateEventRuns + ' 局</div></div>' +
        '<div class="stat-box"><div class="k">死循环 / 卡死</div><div class="v">' + s.stuckRuns + ' 次</div></div>' +
        '<div class="stat-box"><div class="k">出轨事件触发率</div><div class="v">' + s.affairRuns + ' / ' + s.count +
          ' (' + s.affairRate + '%)</div></div>' +
        '</div></div>' +
        '<div class="card"><div class="kicker">结局分布</div>' + statRows(
          D.endings.map(function (e) { return { name: e.title, v: s.endings[e.id] || 0 }; }).filter(function (x) { return x.v > 0; }), s.count) + '</div>' +
        '<div class="card"><div class="kicker">因果链触发率</div>' + statRows(
          CHAINS.map(function (c) { return { name: c.name, v: s.chainHits[c.id] || 0 }; }).filter(function (x) { return x.v > 0; }), s.count) +
          '<details class="stat-details"><summary>查看全部 ' + CHAINS.length + ' 条链（含 0 次）</summary>' +
          statRows(CHAINS.map(function (c) { return { name: c.name, v: s.chainHits[c.id] || 0 }; }), s.count) + '</details></div>' +
        '<div class="card"><div class="kicker">事件触发率（Top 20）</div>' + statRows(
          SEEDS.map(function (e) { return { name: '#' + e.seed + ' ' + e.title, v: s.seedHits[e.seed] || 0 }; }).filter(function (x) { return x.v > 0; }).slice(0, 20), s.count) +
          '<details class="stat-details"><summary>查看全部 ' + SEEDS.length + ' 个事件</summary>' +
          statRows(SEEDS.map(function (e) { return { name: '#' + e.seed + ' ' + e.title, v: s.seedHits[e.seed] || 0 }; }), s.count) + '</details></div>' +
        '<div class="card"><div class="kicker">天赋出现率（Top 20 入选候选）</div>' + statRows(
          T.list.map(function (t) { return { name: '#' + t.no + ' ' + t.name, v: s.talentOffer[t.id] || 0 }; }).filter(function (x) { return x.v > 0; }).slice(0, 20), s.count) +
          '<details class="stat-details"><summary>查看全部 108 个天赋出现率与被选率</summary>' +
          statRows(T.list.map(function (t) { return { name: '#' + t.no + ' ' + t.name + '（' + t.rarity + '）', v: s.talentOffer[t.id] || 0 }; }), s.count) +
          '<div class="divider"></div><div class="kicker">实际被选次数</div>' +
          statRows(T.list.map(function (t) { return { name: '#' + t.no + ' ' + t.name, v: s.talentPick[t.id] || 0 }; }).filter(function (x) { return x.v > 0; }), s.count) +
          '</details></div>';
    }
    html += '<button class="btn btn-ghost" data-act="back" type="button">返回</button>';
    viewEl.innerHTML = html;
  }

  function renderSettings() {
    var payload = state ? E.serialize(state) : '';
    var html = '<div class="card card-strong"><div class="kicker">设置</div><h2>存档、测试与重开</h2>' +
      '<p class="small muted">进度自动保存在本机浏览器；导出后可换设备导入继续。</p></div>' + noticeHtml() +
      '<div class="card"><div class="kicker">测试模式</div>' +
      '<button class="btn btn-sm" data-act="goto-test" type="button">一键模拟 200 局统计</button></div>' +
      '<div class="card"><div class="kicker">开始</div><div class="stack">' +
      '<button class="btn ' + (confirmKey('restart') ? 'btn-danger' : 'btn-primary') + '" data-act="ask-restart" type="button">' +
      (confirmKey('restart') ? '再点一次确认重开' : '重开（重新随机出生）') + '</button>' +
      '<button class="btn ' + (confirmKey('clear') ? 'btn-danger' : 'btn-ghost') + '" data-act="ask-clear" type="button">' +
      (confirmKey('clear') ? '再点一次确认清空' : '清空存档并返回首页') + '</button>' +
      '<button class="btn btn-ghost" data-act="goto-home" type="button">返回主菜单（切换模式，进度保留）</button>' +
      (state && (state.phase === 'year' || state.phase === 'result') ?
        '<button class="btn ' + (confirmKey('end') ? 'btn-danger' : 'btn-ghost') + '" data-act="ask-end" type="button">' +
        (confirmKey('end') ? '再点一次确认结束此生' : '主动结束这一生（查看结局）') + '</button>' : '') +
      '</div></div>' +
      '<div class="card"><div class="kicker">导出存档</div>' +
      (payload ? '<textarea id="export-text" readonly rows="5">' + esc(payload) + '</textarea>' +
        '<div class="btn-row" style="margin-top:10px"><button class="btn btn-sm" data-act="copy-export" type="button">复制存档</button>' +
        '<button class="btn btn-sm" data-act="download-export" type="button">下载文件</button></div>'
        : '<div class="muted">当前没有进行中的人生可导出。</div>') +
      '</div>' +
      '<div class="card"><div class="kicker">导入存档</div>' +
      '<textarea id="import-text" rows="5" placeholder="在此粘贴导出的存档 JSON（兼容旧版存档）"></textarea>' +
      '<button class="btn btn-sm btn-warm" style="margin-top:10px" data-act="do-import" type="button">导入并覆盖当前进度</button></div>' +
      (ui.settingsMode === 'overlay' ? '<button class="btn btn-ghost" data-act="back" type="button">返回</button>' : '');
    viewEl.innerHTML = html;
  }

  function confirmKey(k) { return ui.confirmKey === k; }

  function renderTabbar() {
    var tabs = [
      { id: 'event', name: '事件' }, { id: 'stats', name: '属性' },
      { id: 'log', name: '日志' }, { id: 'settings', name: '设置' }
    ];
    tabbarEl.hidden = false;
    tabbarEl.innerHTML = tabs.map(function (t) {
      return '<button class="tab-btn' + (ui.screen === t.id ? ' active' : '') + '" data-act="tab" data-id="' + t.id + '" type="button">' + t.name + '</button>';
    }).join('');
  }

  function render() {
    topSettingsBtn.hidden = false;
    var simple = { home: renderHome, talent: renderTalent, curse: renderCurse,
      'extra-talent': renderExtraTalent, result: renderResult, ending: renderEnding, testmode: renderTestmode };
    tabbarEl.hidden = true;
    if (simple[ui.screen]) {
      simple[ui.screen]();
    } else if (ui.screen === 'settings') {
      tabbarEl.hidden = (ui.settingsMode !== 'tab');
      if (ui.settingsMode === 'tab') renderTabbar();
      renderSettings();
    } else {
      renderTabbar();
      if (ui.screen === 'stats') renderStats();
      else if (ui.screen === 'log') renderLog();
      else renderEvent();
    }
    topSettingsBtn.hidden = (ui.screen === 'home' || ui.screen === 'curse' ||
      (ui.screen === 'settings' && ui.settingsMode === 'overlay'));
    reportNativeBackState();
    if (global.LIFE_DESKTOP) {
      global.LIFE_DESKTOP.sync({
        state: state,
        screen: ui.screen,
        confirmKey: ui.confirmKey,
        helpers: {
          esc: esc, fmtMoney: fmtMoney, identityCard: identityCard,
          resourceCard: resourceCard, attrGridHtml: attrGridHtml,
          tagWallHtml: tagWallHtml, logEntryHtml: logEntryHtml
        }
      });
    }
    global.scrollTo(0, 0);
  }

  // 向 Android 原生壳上报「当前是否有应用内上级页」，避免返回键误退
  function canGoBackInApp() {
    return !!state && (ui.screen === 'log' || ui.screen === 'stats' || ui.screen === 'testmode'
      || ui.screen === 'curse' || ui.screen === 'extra-talent'
      || (ui.screen === 'settings' && ui.settingsMode === 'overlay'));
  }
  function reportNativeBackState() {
    if (global.LifeBack && global.LifeBack.setCanGoBack) {
      try { global.LifeBack.setCanGoBack(canGoBackInApp()); } catch (e) {}
    }
  }

  /* ---------- 交互 ---------- */
  function act(actName, id) {
    var prevConfirm = ui.confirmKey;
    ui.confirmKey = null;
    setNotice('', '');
    if (actName === 'mode-xx') {
      if (global.LIFE_XX_APP) global.LIFE_XX_APP.openHome();
      return;
    }
    if (actName === 'mode-city') {
      var citySaved = E.load();
      if (citySaved) {
        state = citySaved;
        ui.screen = screenForPhase(state.phase);
        render();
        return;
      }
      setNotice('尚无都市存档，可在下方「开始新人生」或导入存档。', 'ok');
      render();
      return;
    }
    if (actName === 'goto-home') {
      state = E.load();
      ui.screen = 'home';
      ui.settingsMode = 'tab';
      ui.confirmKey = null;
      render();
      return;
    }

    if (actName === 'continue') {
      var saved = E.load();
      if (!saved) { setNotice('未找到存档，请开始新人生。', 'err'); render(); return; }
      state = saved;
      ui.screen = screenForPhase(state.phase);
      render(); return;
    }
    if (actName === 'restart') {
      state = E.createLife();
      ui.screen = 'talent';
      persist(); render(); return;
    }
    if (actName === 'reroll-talent') {
      try { E.rerollTalents(state); persist(); render(); }
      catch (err) { setNotice(err.message, 'err'); render(); }
      return;
    }
    if (actName === 'goto-curse') {
      ui.backScreen = 'talent';
      ui.screen = 'curse'; render(); return;
    }
    if (actName === 'cancel-curse') {
      E.cancelCurse(state); persist(); render(); return;
    }
    if (actName === 'pick-curse') {
      try {
        E.chooseCurse(state, id);
        ui.screen = 'talent';
        persist(); render();
      } catch (err) { setNotice(err.message, 'err'); render(); }
      return;
    }
    if (actName === 'pick-talent' || actName === 'pick-extra-talent') {
      try {
        E.chooseTalent(state, id);
        ui.screen = state.phase === 'talent' ? 'extra-talent' : 'event';
        persist(); render();
      } catch (err) { setNotice(err.message, 'err'); render(); }
      return;
    }
    if (actName === 'choose') {
      try { E.chooseOption(state, id); ui.screen = 'result'; persist(); render(); }
      catch (err) { setNotice(err.message, 'err'); render(); }
      return;
    }
    if (actName === 'advance') {
      try { E.advance(state); ui.screen = screenForPhase(state.phase); persist(); render(); }
      catch (err) { setNotice(err.message, 'err'); render(); }
      return;
    }
    if (actName === 'reroll-key') {
      try { E.rerollKeyChoice(state); ui.screen = 'event'; persist(); render(); }
      catch (err) { setNotice(err.message, 'err'); render(); }
      return;
    }
    if (actName === 'extra') {
      try { E.extraAction(state, id); persist(); render(); }
      catch (err) { setNotice(err.message, 'err'); render(); }
      return;
    }
    if (actName === 'lock-chain') {
      try { E.lockChain(state, id); persist(); render(); }
      catch (err) { setNotice(err.message, 'err'); render(); }
      return;
    }
    if (actName === 'tab') {
      ui.screen = id;
      if (id === 'settings') ui.settingsMode = 'tab';
      render(); return;
    }
    if (actName === 'goto-log') { ui.screen = 'log'; render(); return; }
    if (actName === 'goto-test') {
      ui.backScreen = ui.screen === 'settings' ? 'event' : ui.screen;
      ui.screen = 'testmode'; render(); return;
    }
    if (actName === 'run-test') {
      ui.testing = true;
      render();
      setTimeout(function () {
        try {
          ui.testStats = TM.run(200);
          setNotice('已完成 200 局模拟。', 'ok');
        } catch (err) { setNotice('模拟失败：' + err.message, 'err'); }
        ui.testing = false;
        render();
      }, 30);
      return;
    }
    if (actName === 'goto-settings' || actName === 'goto-import') {
      ui.backScreen = ui.screen === 'settings' ? 'event' : ui.screen;
      ui.settingsMode = 'overlay';
      ui.screen = 'settings'; render(); return;
    }
    if (actName === 'back') {
      if (!state) { ui.screen = 'home'; render(); return; }
      if (ui.screen === 'extra-talent' || ui.screen === 'curse') {
        ui.screen = 'talent';
      } else if (ui.screen === 'testmode' || ui.screen === 'log' || ui.screen === 'stats'
                 || (ui.screen === 'settings' && ui.settingsMode === 'tab')) {
        ui.screen = screenForPhase(state.phase);
      } else {
        ui.screen = ui.backScreen || screenForPhase(state.phase);
      }
      if (ui.settingsMode === 'overlay') ui.settingsMode = 'tab';
      render(); return;
    }
    if (actName === 'ask-restart') {
      if (prevConfirm === 'restart') { act('restart'); return; }
      ui.confirmKey = 'restart';
      setNotice('重开将放弃当前人生进度，请再次点击确认。', 'err'); render(); return;
    }
    if (actName === 'ask-clear') {
      if (prevConfirm === 'clear') {
        E.clearSave(); state = null; ui.screen = 'home'; ui.confirmKey = null;
        setNotice('存档已清空。', 'ok'); render(); return;
      }
      ui.confirmKey = 'clear';
      setNotice('清空后无法恢复，请再次点击确认。', 'err'); render(); return;
    }
    if (actName === 'ask-end') {
      if (prevConfirm === 'end') { act('end-life'); return; }
      ui.confirmKey = 'end';
      setNotice('主动结束将按当前人生立即结算结局，请再次点击确认。', 'err'); render(); return;
    }
    if (actName === 'end-life') {
      try {
        E.requestEnd(state);
        ui.screen = 'ending'; ui.settingsMode = 'tab'; persist(); render();
      } catch (err) { setNotice(err.message, 'err'); render(); }
      return;
    }
    if (actName === 'copy-export') {
      var txt = document.getElementById('export-text');
      if (!txt) return;
      txt.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt.value).then(function () {
          setNotice('存档已复制到剪贴板。', 'ok'); render();
        }, function () {
          setNotice(ok ? '存档已复制到剪贴板。' : '请长按上方文本框手动复制。', ok ? 'ok' : 'err'); render();
        });
      } else {
        setNotice(ok ? '存档已复制到剪贴板。' : '请长按上方文本框手动复制。', ok ? 'ok' : 'err'); render();
      }
      return;
    }
    if (actName === 'download-export') {
      var d = document.getElementById('export-text');
      if (!d) return;
      try {
        var blob = new Blob([d.value], { type: 'application/json;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = '人生重启存档-' + new Date().toISOString().slice(0, 10) + '.json';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        setNotice('已生成存档文件。', 'ok');
      } catch (e) { setNotice('下载失败，请改用复制存档。', 'err'); }
      render(); return;
    }
    if (actName === 'do-import') {
      var imp = document.getElementById('import-text');
      if (!imp || !imp.value.trim()) { setNotice('请先粘贴存档内容。', 'err'); render(); return; }
      try {
        state = E.deserialize(imp.value.trim());
        ui.screen = screenForPhase(state.phase);
        persist(); setNotice('存档导入成功。', 'ok'); render();
      } catch (err) { setNotice('导入失败：' + err.message, 'err'); render(); }
      return;
    }
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-act]');
    if (btn) {
      if (btn.disabled) return;
      act(btn.getAttribute('data-act'), btn.getAttribute('data-id'));
      return;
    }
    if (ev.target === topSettingsBtn) {
      ui.backScreen = ui.screen === 'settings' ? 'event' : ui.screen;
      ui.settingsMode = 'overlay';
      ui.screen = 'settings';
      setNotice('', '');
      render();
    }
  });

  state = E.load();
  ui.screen = state ? screenForPhase(state.phase) : 'home';
  render();

  function backToRoot() {
    state = E.load();
    ui.screen = state ? screenForPhase(state.phase) : 'home';
    ui.confirmKey = null;
    render();
  }
  global.__LIFE_CITY_APP__ = { backToRoot: backToRoot };

  global.__LIFE_APP__ = {
    getState: function () { return state; },
    getScreen: function () { return ui.screen; },
    getEvent: function () { return state ? E.getEvent(state) : null; },
    getTestStats: function () { return ui.testStats; },
    act: act,
    back: function () { if (canGoBackInApp()) act('back'); },
    reload: function () { state = E.load(); ui.screen = state ? screenForPhase(state.phase) : 'home'; render(); }
  };
})(window);
