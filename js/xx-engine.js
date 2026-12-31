/* 修仙模式引擎：与都市模式完全独立（独立存档槽、独立事件/天赋/功法/属性/结局） */
(function (global) {
  'use strict';

  var D = global.LIFE_XX_DATA;
  var TECHS = global.LIFE_XX_TECHNIQUES || [];
  var TALENTS = global.LIFE_XX_TALENTS || [];
  var EVENTS = global.LIFE_XX_EVENTS || [];
  var SAVE_KEY = D.saveKey;
  var TECH_BY_ID = {}; TECHS.forEach(function (t) { TECH_BY_ID[t.id] = t; });
  var TAL_BY_ID = {}; TALENTS.forEach(function (t) { TAL_BY_ID[t.id] = t; });
  var EVENT_BY_ID = {}; EVENTS.forEach(function (e) { EVENT_BY_ID[e.id] = e; });
  var STAGE_BOUNDS = {};
  D.stages.forEach(function (s) { STAGE_BOUNDS[s.name] = { min: s.min, max: s.max }; });
  var SCHOOL_TAGS = ['剑修','刀修','体修','拳修','掌修','指修','腿修','丹修','器修','符修','阵修','御兽','傀儡','音修','毒修','媚术','鬼修','魔修','佛修','儒修','雷修','火修','冰修','风修','土修','木修','水修','金修','空间','时间','因果','杀道','血修','魂修','幻术','遁术','卜算','医修','双修','杂学'];

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function rand(state) {
    state.rng = (state.rng + 0x6D2B79F5) >>> 0;
    var t = state.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function randInt(state, lo, hi) { return lo + Math.floor(rand(state) * (hi - lo + 1)); }
  function pickWeighted(state, list) {
    var total = 0; list.forEach(function (it) { total += Math.max(0, it.w); });
    if (total <= 0) return list[Math.floor(rand(state) * list.length)];
    var r = rand(state) * total;
    for (var i = 0; i < list.length; i++) { r -= Math.max(0, list[i].w); if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }

  /* ---------- 基础查询 ---------- */
  function realmInfo(state) { return D.realms[Math.min(state.realm, D.realms.length - 1)]; }
  function thresholdOf(state) { return realmInfo(state).threshold; }
  var SURNAME = ['林','苏','叶','萧','顾','沈','陆','白','秦','江','许','韩','云','楚','谢','温','宁','洛','宋','唐','裴','孟','姜','闻','燕','柳','阮','祁','傅','池'];
  var GIVEN = ['清羽','青禾','长风','惊雪','未央','知微','怀瑾','若尘','云深','子衿','景行','疏影','照野','听澜','归舟','星回','砚秋','初霁','南星','明夷','无咎','霜序','既白','三千','阿九','小满','松月','鹤鸣','扶摇','长宁'];
  var PLACES = ['青石村','落霞镇','云栖山','望川城','东陵郡','修真坊','白鹿原','归元城'];

  function mergeEffects(state) {
    var m = {
      cultivationPct: 0, retreatPct: 0, breakthroughPct: 0, learnPct: 0, lifespanFlat: 0,
      demonResistPct: 0, demonGainPct: 0, failPenaltyReduce: 0, failLossReduce: 0,
      stonePct: 0, famePct: 0, socialPct: 0, tradePct: 0, pillPct: 0, allSchoolPct: 0,
      combatPct: 0, critFailPct: 0, injuryReducePct: 0, fameFlat: 0, alignFlat: 0,
      rescue: 0, lifesave: 0, enlighten: 0, moodStable: 0, moodRegenPct: 0,
      eventBoost: {}, schoolPct: {}, attr: {}
    };
    function addTalent(t) {
      if (!t || !t.effects) return;
      var e = t.effects;
      Object.keys(e).forEach(function (k) {
        if (k === 'attr' || k === 'schoolPct' || k === 'eventBoost') {
          m[k] = m[k] || {};
          Object.keys(e[k]).forEach(function (kk) { m[k][kk] = (m[k][kk] || 0) + e[k][kk]; });
        } else if (typeof e[k] === 'number') {
          m[k] = (m[k] || 0) + e[k];
        }
      });
    }
    if (state.talentId) addTalent(TAL_BY_ID[state.talentId]);
    (state.talents || []).forEach(function (id) { addTalent(TAL_BY_ID[id]); });
    if (state.curseId) addTalent(TAL_BY_ID[state.curseId]);
    return m;
  }
  function activeTalentList(state) {
    var ids = [];
    if (state.talentId) ids.push(state.talentId);
    (state.talents || []).forEach(function (id) { if (ids.indexOf(id) === -1) ids.push(id); });
    if (state.curseId) ids.push(state.curseId);
    return ids.map(function (id) { return TAL_BY_ID[id]; }).filter(Boolean);
  }
  function effAttr(state, key) {
    var mods = mergeEffects(state);
    var base = state.attr[key] || 0;
    var bonus = (mods.attr && mods.attr[key]) || 0;
    return clamp(base + bonus, 1, state.attrCap || 10);
  }
  function attrsMap(state) {
    var out = {};
    D.attrs.forEach(function (a) { out[a.key] = effAttr(state, a.key); });
    return out;
  }
  function currentTech(state) { return TECH_BY_ID[state.techniqueId] || TECHS[0]; }
  function techMult(state) {
    var t = currentTech(state);
    var lv = (state.techLevels && state.techLevels[t.id]) || 1;
    return t.mult + (lv - 1) * 0.05;
  }
  function techniqueLife(state) { return currentTech(state).life || 0; }
  function bestTreasureBonus(state) {
    var b = 0;
    (state.treasures || []).forEach(function (tr) { if (tr.bonus > b) b = tr.bonus; });
    return b;
  }
  function stageOf(age) {
    for (var i = 0; i < D.stages.length; i++) if (age >= D.stages[i].min && age <= D.stages[i].max) return D.stages[i].name;
    return age < 0 ? '幼年' : '高龄';
  }
  function ageAllowed(ev, age) {
    if (!ev) return false;
    var b = STAGE_BOUNDS[ev.stage];
    var min = Math.max(ev.minAge || 0, b ? b.min : 0);
    var max = Math.min(ev.maxAge != null ? ev.maxAge : 99999, b ? b.max : 99999);
    return age >= min && age <= max;
  }
  function testCond(cond, state) {
    if (!cond) return true;
    if (cond.all) return cond.all.every(function (c) { return testCond(c, state); });
    if (cond.any) return cond.any.some(function (c) { return testCond(c, state); });
    if (cond.not) return !testCond(cond.not, state);
    if (cond.tag) { var n = state.tags[cond.tag] || 0; if (cond.min != null && n < cond.min) return false; if (cond.max != null && n > cond.max) return false; }
    if (cond.attr) { var av = effAttr(state, cond.attr); if (cond.min != null && av < cond.min) return false; if (cond.max != null && av > cond.max) return false; }
    if (cond.flag) return (state.flags || []).indexOf(cond.flag) !== -1;
    if (cond.realmMin != null && state.realm < cond.realmMin) return false;
    if (cond.realmMax != null && state.realm > cond.realmMax) return false;
    return true;
  }

  /* ---------- 开局 ---------- */
  function createLife(seed) {
    var s = {
      mode: 'xiuxian', version: D.version, rng: (seed == null ? (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) : seed) >>> 0,
      name: SURNAME[Math.floor(Math.random() * SURNAME.length)] + GIVEN[Math.floor(Math.random() * GIVEN.length)],
      birthplace: PLACES[Math.floor(Math.random() * PLACES.length)],
      age: 0, realm: 0, cultiv: 0, lifespanCap: D.realms[0].lifespan, lifespan: D.realms[0].lifespan,
      attrCap: 10,
      attr: { body: 0, spirit: 0, charm: 0, family: 0, luck: 0, dao: 0, comp: 0, bone: 0, apt: 0 },
      res: { stones: 60, mood: 60, fame: 0, rel: 20, demon: 0, align: 0 },
      techniqueId: null, knownTech: [], techLevels: {}, techChoices: [], rerollTechLeft: 1, birth: '',
      treasure: [], treasures: [], pills: 0, cave: 0,
      talentId: null, talents: [], curseId: null, curseChosen: false,
      talentChoices: [], extraTalentChoices: [], rerollTalentLeft: 1,
      phase: 'technique', currentEventId: null, pendingResult: null, pendingBreakthrough: false,
      battle: null, battleResult: null,
      history: [], tags: {}, seen: {}, flags: [],
      stats: { retreats: 0, retreatYears: 0, battles: 0, battleRolls: 0, battleWins: 0, breakthroughTries: 0, breakthroughWins: 0, retreatRisks: 0, demonEvents: 0, battlesByKarma: 0, battlesByTendency: 0, battleWounds: 0 },
      endingId: null, used: {}, turn: 0
    };
    // 随机属性（1-10），并以原智力/体质/运气换算悟性/根骨/资质（额外小幅修正）
    s.attr.body = 1 + Math.floor(Math.random() * 10);
    s.attr.spirit = 1 + Math.floor(Math.random() * 9);
    s.attr.charm = 1 + Math.floor(Math.random() * 10);
    s.attr.family = 1 + Math.floor(Math.random() * 10);
    s.attr.luck = 1 + Math.floor(Math.random() * 10);
    s.attr.dao = 1 + Math.floor(Math.random() * 10);
    s.attr.comp = clamp(Math.round((s.attr.spirit + s.attr.dao) / 2) + (Math.random() < 0.5 ? 0 : (Math.random() < 0.5 ? -1 : 1)), 1, 10);
    s.attr.bone = clamp(Math.round((s.attr.body + s.attr.luck) / 2) + (Math.random() < 0.5 ? 0 : (Math.random() < 0.5 ? -1 : 1)), 1, 10);
    s.attr.apt = clamp(Math.round((s.attr.comp + s.attr.bone) / 2) + (Math.random() < 0.4 ? 0 : (Math.random() < 0.5 ? -1 : 1)), 1, 10);
    // 出身：由家境倾向决定初始功法池
    s.birth = s.attr.family >= 8 ? '修仙世家' : (s.attr.family <= 3 ? '散修家庭' : '小家族');
    s.res.stones = s.attr.family * 10 + 20;
    // 初始功法三选一
    s.techChoices = drawTechniqueChoices(s);
    return s;
  }
  function drawTechniqueChoices(s) {
    var pool = TECHS.slice();
    var out = [];
    function take(filter) {
      var cand = pool.filter(function (t) { return out.indexOf(t.id) === -1 && filter(t); });
      if (!cand.length) cand = pool.filter(function (t) { return out.indexOf(t.id) === -1; });
      var t = cand[Math.floor(Math.random() * cand.length)];
      if (t) out.push(t.id);
    }
    // 家族出身给固定初始功法：世家给玄阶以上正道，散修给黄/玄阶中性，小家族随机
    if (s.birth === '修仙世家') {
      take(function (t) { return t.tendency === '正' && t.gradeIdx >= 1; });
      take(function (t) { return t.tendency !== '魔'; });
      take(function () { return true; });
    } else if (s.birth === '散修家庭') {
      take(function (t) { return t.tendency === '中' && t.gradeIdx <= 1; });
      take(function (t) { return t.gradeIdx <= 1; });
      take(function () { return true; });
    } else {
      take(function (t) { return t.gradeIdx <= 2; });
      take(function (t) { return t.gradeIdx <= 2; });
      take(function () { return true; });
    }
    return out;
  }
  function drawTalents(s, count, exclude) {
    var ex = exclude || [];
    var weights = { '普通': 60, '稀有': 32, '史诗': 12, '传说': 3, '诅咒': 0 };
    var pool = TALENTS.filter(function (t) { return !t.curse && ex.indexOf(t.id) === -1; });
    var out = [];
    while (out.length < count && pool.length) {
      var w = pool.map(function (t) { return { t: t, w: weights[t.rarity] || 5 }; });
      var pick = pickWeighted(s, w);
      out.push(pick.t.id);
      pool = pool.filter(function (t) { return t.id !== pick.t.id; });
    }
    return out;
  }
  function curseList() { return TALENTS.filter(function (t) { return t.curse; }); }
  function rerollTechniques(state) {
    if (state.phase !== 'technique' || state.rerollTechLeft <= 0) throw new Error('没有可用的重抽机会');
    state.rerollTechLeft--;
    state.techChoices = drawTechniqueChoices(state);
  }
  function chooseTechnique(state, id) {
    if (state.phase !== 'technique') throw new Error('当前不能选择功法');
    if (state.techChoices.indexOf(id) === -1) throw new Error('功法不在候选之中');
    var t = TECH_BY_ID[id];
    state.techniqueId = id;
    state.knownTech = [id];
    state.techLevels[id] = 1;
    state.lifespan += t.life || 0;
    state.lifespanCap += t.life || 0;
    state.res.align += t.tendency === '正' ? 6 : (t.tendency === '魔' ? -6 : 0);
    state.phase = 'talent';
    state.talentChoices = drawTalents(state, 3, []);
    state.performNote = null;
    return t;
  }
  function rerollTalents(state) {
    if (state.phase !== 'talent' || state.rerollTalentLeft <= 0) throw new Error('没有可用的重抽机会');
    state.rerollTalentLeft--;
    state.talentChoices = drawTalents(state, 3, []);
  }
  function chooseCurse(state, id) {
    var t = TAL_BY_ID[id];
    if (!t || !t.curse) throw new Error('不是诅咒天赋');
    state.curseId = id;
    state.curseChosen = true;
  }
  function cancelCurse(state) { state.curseId = null; state.curseChosen = false; }
  function chooseTalent(state, id) {
    if (state.phase !== 'talent' && state.phase !== 'extra-talent') throw new Error('当前不能选择天赋');
    var list = state.phase === 'extra-talent' ? state.extraTalentChoices : state.talentChoices;
    if (list.indexOf(id) === -1) throw new Error('天赋不在候选之中');
    var t = TAL_BY_ID[id];
    if (state.phase === 'talent') state.talentId = id; else state.talents.push(id);
    if (t.effects && t.effects.lifespanFlat) {
      state.lifespan += t.effects.lifespanFlat;
      state.lifespanCap = Math.max(1, state.lifespanCap + t.effects.lifespanFlat);
    }
    if (state.phase === 'talent' && state.curseId && !state.talents.length) {
      state.extraTalentChoices = drawTalents(state, 3, [id, state.curseId]);
      state.phase = 'extra-talent';
      return t;
    }
    state.phase = 'year';
    startYear(state);
    return t;
  }
  function startYear(state) {
    // 进入新一年的年度主事件；若修为已满，强制进入突破事件（闭关与事件都不能跳过）
    if (state.cultiv >= thresholdOf(state)) {
      state.phase = 'breakthrough';
      state.currentEventId = null;
      return;
    }
    var ev = pickEvent(state);
    state.currentEventId = ev.id;
    state.phase = 'year';
  }

  /* ---------- 事件池、权重与选取 ---------- */
  function seenSet(state) { return state.seen || (state.seen = {}); }
  function pickEvent(state) {
    var seen = seenSet(state);
    var pool = EVENTS.filter(function (ev) {
      return !seen[ev.id] && ageAllowed(ev, state.age) && testCond(ev.req, state);
    });
    if (!pool.length) return fallbackEvent(state);
    var items = pool.map(function (ev) { return { v: ev, w: eventWeight(state, ev) }; });
    return pickWeighted(state, items).v;
  }
  function fallbackEvent(state) {
    var stage = stageOf(state.age);
    var id = 'fallback_' + state.age;
    return {
      id: id, seed: '—', title: '静修度日', stage: stage, minAge: state.age, maxAge: state.age,
      category: '日常', tags: ['修炼'], fallback: true,
      text: '这一年的山中没有大事发生。晨起吐纳，夜里打坐，洞府外的草木枯了又荣。修行本就多是这样寂静的年月，你在日复一日的功课里，把浮躁一点点磨下去，也偶尔想起从前的人和事。',
      options: [
        { id: id + 'o0', label: '闭关静修', lean: '求道', tag: '修炼', tags: ['修炼'], effects: { cultPct: 0.012, stones: 0, lifespan: 0, demon: -1, align: 0, fame: 0, rel: 0, mood: 0, techChance: 0, treasureChance: 0, pill: 0, attr: {} } },
        { id: id + 'o1', label: '云游散心', lean: '稳妥', tag: '独处', tags: ['独处'], effects: { cultPct: 0.004, stones: 5, lifespan: 0, demon: -2, align: 0, fame: 0, rel: 2, mood: 4, techChance: 0, treasureChance: 0, pill: 0, attr: {} } }
      ]
    };
  }
  function eventWeight(state, ev) {
    var w = 10;
    var mods = mergeEffects(state);
    // 历史标签与因果
    (ev.tags || []).forEach(function (tg) {
      var n = state.tags[tg] || 0;
      if (n) w += Math.min(6, n * 1.5);
    });
    if (state.tags['结仇'] && ev.category === '战斗') w += Math.min(8, state.tags['结仇'] * 2);
    // 正魔倾向
    var align = state.res.align || 0;
    if (ev.alignBias < 0) w += align <= -20 ? 5 : (align >= 30 ? -3 : 0);
    if (ev.alignBias > 0) w += align >= 20 ? 5 : (align <= -30 ? -3 : 0);
    var tech = currentTech(state);
    if (tech.tendency === '魔' && ev.alignBias < 0) w += 4;
    if (tech.tendency === '正' && ev.alignBias > 0) w += 4;
    // 心魔、寿元、境界
    if (state.res.demon >= 40 && ev.category === '心魔') w += 10;
    if (state.lifespan < state.lifespanCap * 0.3 && (ev.category === '寿元' || ev.category === '天劫')) w += 6;
    if (state.realm >= 4 && (ev.category === '飞升' || ev.category === '天劫')) w += 5;
    if (state.realm <= 1 && ev.category === '飞升') w *= 0.2;
    // 天赋事件权重
    var boost = mods.eventBoost || {};
    if (ev.category === '秘境' && boost.secret) w *= 1 + boost.secret / 100;
    if (ev.category === '奇遇' && boost.encounter) w *= 1 + boost.encounter / 100;
    if (ev.category === '天劫' && boost.tribulation) w *= 1 + boost.tribulation / 100;
    // 资源紧张时更偏向财富/丹药
    if (state.res.stones < 20 && ev.category === '坊市') w += 4;
    if ((state.pills || 0) === 0 && ev.category === '丹药') w += 2;
    // 功法流派亲和
    if (SCHOOL_TAGS.indexOf(tech.school) !== -1 && (ev.tags || []).indexOf(tech.school) !== -1) w += 5;
    return Math.max(1, w);
  }
  function getEvent(state) {
    if (state.phase !== 'year') return null;
    var ev = EVENT_BY_ID[state.currentEventId];
    if (!ev) ev = fallbackEvent(state);
    if (state.seen && state.seen[ev.id] || !ageAllowed(ev, state.age)) {
      // 防止状态异常导致跨阶段或重复，直接重抽
      ev = pickEvent(state);
      state.currentEventId = ev.id;
    }
    return ev;
  }
  function retreatOption() {
    return { id: 'retreat', label: '闭关', lean: '苦修', tag: '闭关', tags: ['闭关'], retreat: true };
  }

  /* ---------- 属性与资源结算 ---------- */
  function addDelta(delta, key, v) { if (v) delta[key] = (delta[key] || 0) + v; }
  function applyEffects(state, fx, option, ev) {
    var th = thresholdOf(state);
    var mods = mergeEffects(state);
    var tech = currentTech(state);
    var delta = { cult: 0, stones: 0, lifespan: 0, mood: 0, fame: 0, rel: 0, demon: 0, align: 0 };
    var attrDelta = {};
    var notes = [];
    var gainedTech = null, gainedTreasure = null;
    var schoolBonus = 1 + ((mods.schoolPct && mods.schoolPct[tech.school]) || 0) / 100;
    var allBonus = 1 + (mods.allSchoolPct || 0) / 100;
    var growth = (1 + (mods.cultivationPct || 0) / 100 + (mods.learnPct || 0) / 200) * techMult(state) * schoolBonus * allBonus;
    // 修为
    if (fx.cultPct) {
      var gain = Math.round(th * fx.cultPct * growth);
      if (gain > 0) { state.cultiv = Math.min(th, state.cultiv + gain); delta.cult += gain; }
      else if (gain < 0) { state.cultiv = Math.max(0, state.cultiv + gain); delta.cult += gain; }
    }
    // 灵石
    if (fx.stones) {
      var st = Math.round(fx.stones * (1 + (mods.stonePct || 0) / 100));
      state.res.stones = Math.max(0, state.res.stones + st); delta.stones += st;
    }
    // 寿元
    if (fx.lifespan) {
      state.lifespan = Math.min(state.lifespanCap, state.lifespan + fx.lifespan); delta.lifespan += fx.lifespan;
    }
    // 心情、声望、关系、正魔
    if (fx.mood) { state.res.mood = clamp(state.res.mood + fx.mood, 0, 100); delta.mood += fx.mood; }
    if (fx.fame) { var fm = Math.round(fx.fame * (1 + (mods.famePct || 0) / 100)); state.res.fame = clamp(state.res.fame + fm, 0, 100); delta.fame += fm; }
    if (fx.rel) { state.res.rel = clamp(state.res.rel + fx.rel, 0, 100); delta.rel += fx.rel; }
    if (fx.align) { var al = fx.align + (mods.alignFlat || 0); state.res.align = clamp(state.res.align + (fx.align > 0 ? Math.max(0, al) : Math.min(0, al)), -100, 100); delta.align += fx.align; }
    // 心魔：道心与天赋影响增长抗性
    if (fx.demon) {
      var dm = fx.demon;
      if (dm > 0) {
        var resist = 1 - (mods.demonResistPct || 0) / 100 - (mods.demonGainPct || 0) / 100 + (effAttr(state, 'dao') - 5) * 0.02;
        resist = clamp(resist, 0.25, 1.8);
        dm = Math.max(1, Math.round(dm * resist * 0.45));
      }
      state.res.demon = clamp(state.res.demon + dm, 0, 100);
      delta.demon += dm;
      if (dm > 0 && state.res.demon >= 60) state.stats.demonEvents++;
    }
    // 属性
    if (fx.attr) {
      Object.keys(fx.attr).forEach(function (k) {
        var v = fx.attr[k];
        if (!v) return;
        state.attr[k] = clamp((state.attr[k] || 1) + v, 1, state.attrCap);
        attrDelta[k] = v;
      });
    }
    // 功法获取（事件约 6% 带，低概率）
    var techChance = fx.techChance || 0;
    if (ev.gainTech && option) {
      techChance += 22;
      if (SCHOOL_TAGS.indexOf(option.tag) !== -1 || option.tag === '功法' || option.tag === '宗门' || option.tag === '求教' || option.tag === '学习') techChance += 10;
    }
    if (techChance > 0 && rand(state) * 100 < techChance) {
      var known = state.knownTech || [];
      var pool = TECHS.filter(function (t) { return known.indexOf(t.id) === -1 && t.reqRealm <= state.realm + 1; });
      if (pool.length) {
        // 偏向当前流派或同倾向
        var weighted = pool.map(function (t) { return { v: t, w: 10 + (t.school === tech.school ? 10 : 0) + (t.tendency === tech.tendency ? 4 : 0) }; });
        var t2 = pickWeighted(state, weighted).v;
        state.knownTech.push(t2.id);
        state.techLevels[t2.id] = state.techLevels[t2.id] || 1;
        gainedTech = t2;
      }
    }
    // 法宝获取
    var trChance = fx.treasureChance || 0;
    if (ev.gainTreasure && option) trChance += 24;
    if (trChance > 0 && rand(state) * 100 < trChance) {
      var grades = ['黄', '玄', '地', '天', '仙'];
      var gi = clamp(state.realm + (rand(state) < 0.25 ? 1 : 0), 0, 4);
      var bonus = 4 + gi * 4 + Math.floor(rand(state) * 4);
      var tname = ['青锋','玄龟','离火','镇岳','流光','惊鸿','太初','寒月','紫电','归元'][Math.floor(rand(state) * 10)] + ['剑','鼎','印','镜','钟','塔','珠','扇','幡','尺'][Math.floor(rand(state) * 10)];
      var tr = { id: 'tr' + (state.treasures.length + 1) + '_' + state.age, name: tname, grade: grades[gi], bonus: bonus };
      state.treasures.push(tr);
      gainedTreasure = tr;
    }
    if (fx.pill) { state.pills = (state.pills || 0) + fx.pill; notes.push('获得丹药 ×' + fx.pill); }
    return { delta: delta, attrDelta: attrDelta, notes: notes, gainedTech: gainedTech, gainedTreasure: gainedTreasure };
  }

  var LEAN_TEXT = {
    '求道': '你收拢心神，顺着既定的方向一步步做下去，灵气在经脉中缓缓转了一圈。',
    '冒险': '你把心一横迈出那一步，风声在耳边骤然变响，退路在身后一寸寸远去。',
    '稳妥': '你没有逞强，先把能握住的东西握稳，再做下一步打算。',
    '仁厚': '你留了一分余地，旁人的神色也随之缓和下来。',
    '逐利': '你把利弊反复掂量，最终伸手拿住了眼前看得见的那一份。',
    '怠惰': '你避开了眼前的麻烦，任这一年在指缝里滑过去。',
    '进取': '你主动迎了上去，不愿把眼前的机会让给旁人。',
    '观望': '你站在一旁看了许久，没有急着表态，只把众人的反应记在心里。'
  };
  function optionOutcomeText(opt) {
    return (LEAN_TEXT[opt.lean] || LEAN_TEXT['稳妥']) + '（因果标签：' + opt.tag + '）';
  }
  function pushHistory(state, entry) {
    state.history.push(entry);
    if (entry.eventId && String(entry.eventId).indexOf('fallback_') !== 0) state.seen[entry.eventId] = true;
    if (entry.tags) entry.tags.forEach(function (tg) { state.tags[tg] = (state.tags[tg] || 0) + 1; });
  }
  function chooseOption(state, optionId) {
    if (state.phase !== 'year') throw new Error('当前不在年度事件中');
    var ev = getEvent(state);
    if (ev.id && state.seen[ev.id]) throw new Error('该事件本年已出现过');
    var opt = (ev.options || []).filter(function (o) { return o.id === optionId; })[0];
    if (!opt) throw new Error('选项不存在');
    var r = applyEffects(state, opt.effects || {}, opt, ev);
    state.seen[ev.id] = true;
    var text = optionOutcomeText(opt);
    if (r.gainedTech) text += ' 你在其中有所领悟，习得功法《' + r.gainedTech.name + '》。';
    if (r.gainedTreasure) text += ' 你得了一件法宝「' + r.gainedTreasure.name + '」（' + r.gainedTreasure.grade + '阶，战斗 +' + r.gainedTreasure.bonus + '）。';
    if (r.notes.length) text += ' ' + r.notes.join('，') + '。';
    var entry = {
      age: state.age, eventId: ev.id, seed: ev.seed, eventTitle: ev.title, optionLabel: opt.label,
      lean: opt.lean, tag: opt.tag, tags: [opt.tag], text: text,
      delta: r.delta, attrDelta: r.attrDelta, kind: 'event'
    };
    pushHistory(state, entry);
    state.pendingResult = {
      kind: 'event', age: state.age, eventTitle: ev.title, seed: ev.seed, optionLabel: opt.label,
      lean: opt.lean, tag: opt.tag, text: text, delta: r.delta, attrDelta: r.attrDelta,
      gainedTech: r.gainedTech ? r.gainedTech.name : null, gainedTreasure: r.gainedTreasure ? r.gainedTreasure.name : null,
      thresholdReached: state.cultiv >= thresholdOf(state)
    };
    state.pendingBreakthrough = state.cultiv >= thresholdOf(state);
    state.phase = 'result';
    return state.pendingResult;
  }

  /* ---------- 闭关 ---------- */
  function retreatInfo(state) {
    var apt = effAttr(state, 'apt'), bone = effAttr(state, 'bone'), comp = effAttr(state, 'comp');
    var baseYear = (apt * 0.35 + bone * 0.3 + comp * 0.25) * 10;
    var tech = currentTech(state);
    var lv = (state.techLevels && state.techLevels[tech.id]) || 1;
    var techEff = tech.mult + (lv - 1) * 0.05 + (tech.retreat || 0);
    var treasureEff = bestTreasureBonus(state) * 0.01 + ((state.cave || 0) * 0.01);
    var eff = clamp(apt * 0.35 + bone * 0.3 + comp * 0.25 + techEff + treasureEff, 0.5, 3.0);
    var mods = mergeEffects(state);
    var gainYear = baseYear * eff * (1 + (mods.retreatPct || 0) / 100 + (mods.cultivationPct || 0) / 100) * (1 + (mods.schoolPct && mods.schoolPct[tech.school] ? mods.schoolPct[tech.school] : 0) / 100);
    var riskBase = clamp(0.10 + state.res.demon / 900 + (tech.tendency === '魔' ? 0.03 : 0) - (effAttr(state, 'dao') - 5) * 0.012, 0.04, 0.30);
    return {
      baseYear: Math.round(baseYear), efficiency: +eff.toFixed(2), gainPerYear: Math.round(gainYear),
      riskRate: Math.round(riskBase * 100), maxYears: Math.max(0, state.lifespan - 1),
      threshold: thresholdOf(state), current: state.cultiv, atThreshold: state.cultiv >= thresholdOf(state)
    };
  }
  function chooseRetreat(state, years) {
    if (state.phase !== 'year') throw new Error('当前不能闭关');
    if (state.cultiv >= thresholdOf(state)) throw new Error('修为已满，必须立即突破，不能闭关');
    if (D.retreatYears.indexOf(years) === -1) throw new Error('闭关年数不合法');
    if (years > state.lifespan) throw new Error('剩余寿元不足，无法闭关这么久');
    var th = thresholdOf(state);
    var info = retreatInfo(state);
    var startAge = state.age;
    var gained = 0, yearsDone = 0, risks = [];
    var totalDelta = { cult: 0, stones: 0, lifespan: 0, mood: 0, demon: 0, fame: 0, rel: 0, align: 0 };
    for (var y = 0; y < years; y++) {
      state.age++; state.lifespan--; state.lifespanCap = Math.max(state.lifespanCap, state.lifespan); yearsDone++;
      state.stats.retreatYears++;
      var yrGain = Math.round(info.gainPerYear);
      // 每年一次闭关风险
      var tech = currentTech(state);
      var riskP = clamp(0.10 + state.res.demon / 900 + (tech.tendency === '魔' ? 0.03 : 0) - (effAttr(state, 'dao') - 5) * 0.012, 0.04, 0.30);
      if (rand(state) < riskP) {
        var demonW = state.res.demon / 100 + (tech.tendency === '魔' ? 0.6 : 0);
        var table = [
          { k: '走火入魔', w: 1.2 + demonW },
          { k: '心魔劫', w: 0.6 + demonW * 1.2 },
          { k: '丹药反噬', w: state.pills > 0 ? 1.0 : 0.15 },
          { k: '闭关被打扰', w: 1.0 },
          { k: '境界瓶颈', w: 1.3 },
          { k: '顿悟', w: 0.9 + effAttr(state, 'comp') * 0.06 }
        ];
        var risk = pickWeighted(state, table.map(function (x) { return { v: x.k, w: x.w }; })).v;
        state.stats.retreatRisks++;
        if (risk === '顿悟') {
          yrGain = Math.round(yrGain * 1.6);
          state.res.demon = clamp(state.res.demon - 3, 0, 100);
          state.res.mood = clamp(state.res.mood + 3, 0, 100);
          totalDelta.demon -= 3; totalDelta.mood += 3;
          risks.push({ year: state.age, type: '顿悟', text: '灵气忽然圆融，心中一片澄明，这一年修为大涨。' });
        } else if (risk === '境界瓶颈') {
          yrGain = 0;
          state.res.mood = clamp(state.res.mood - 2, 0, 100); totalDelta.mood -= 2;
          risks.push({ year: state.age, type: '境界瓶颈', text: '灵气行至旧关便滞住，整整一年寸步未进。' });
        } else if (risk === '闭关被打扰') {
          yrGain = Math.round(yrGain * 0.45);
          risks.push({ year: state.age, type: '闭关被打扰', text: '洞府外有人叩关，气息一乱，这一年只算勉强静下。' });
        } else if (risk === '丹药反噬') {
          if (state.pills > 0) { state.pills--; }
          yrGain = Math.round(yrGain * 0.5);
          state.res.mood = clamp(state.res.mood - 3, 0, 100); totalDelta.mood -= 3;
          state.res.demon = clamp(state.res.demon + 2, 0, 100); totalDelta.demon += 2;
          risks.push({ year: state.age, type: '丹药反噬', text: '药力横冲经脉，胸口一阵翻涌，只得强行压住。' });
        } else if (risk === '走火入魔') {
          var lose = Math.round(th * 0.06);
          state.cultiv = Math.max(0, state.cultiv - lose); totalDelta.cult -= lose;
          state.res.demon = clamp(state.res.demon + 2, 0, 100); totalDelta.demon += 2;
          state.res.mood = clamp(state.res.mood - 5, 0, 100); totalDelta.mood -= 5;
          state.lifespan -= 2; totalDelta.lifespan -= 2;
          yrGain = Math.round(yrGain * 0.3);
          state.stats.demonEvents++;
          risks.push({ year: state.age, type: '走火入魔', text: '真气忽然逆冲，识海剧痛，好不容易才压下去，修为倒退回一大截。' });
        } else if (risk === '心魔劫') {
          var lose2 = Math.round(th * 0.04);
          state.cultiv = Math.max(0, state.cultiv - lose2); totalDelta.cult -= lose2;
          state.res.demon = clamp(state.res.demon + 3, 0, 100); totalDelta.demon += 3;
          state.res.mood = clamp(state.res.mood - 6, 0, 100); totalDelta.mood -= 6;
          state.stats.demonEvents++;
          risks.push({ year: state.age, type: '心魔劫', text: '心魔化作旧人旧事轮番来扰，你咬破舌尖才守住灵台一点清明。' });
        }
      }
      if (yrGain > 0) {
        var before = state.cultiv;
        state.cultiv = Math.min(th, state.cultiv + yrGain);
        var actual = state.cultiv - before;
        gained += actual; totalDelta.cult += actual;
      }
      if (state.lifespan <= 0) break;
      // 修为达到阈值立即停止闭关，不能跳过突破
      if (state.cultiv >= th) break;
    }
    state.stats.retreats++;
    if (state.currentEventId) state.seen[state.currentEventId] = true; // 闭关占用本年度主事件，该事件本局不再出现
    var text = '你封死洞府，对外只说了一句“闭关”。' + yearsDone + ' 年岁月在吐纳间流过，修为增 ' + gained + '。';
    if (risks.length) text += '期间共历 ' + risks.length + ' 次变故：' + risks.map(function (r) { return r.year + '岁' + r.type; }).join('、') + '。';
    if (state.cultiv >= th) text += ' 出关时丹田灵气已满，境界瓶颈就在眼前，必须立即冲关。';
    var entry = {
      age: startAge, eventId: null, seed: '—', eventTitle: '闭关 ' + yearsDone + ' 年', optionLabel: '闭关',
      lean: '苦修', tag: '闭关', tags: ['闭关'], text: text, delta: totalDelta, attrDelta: {}, kind: 'retreat', risks: risks
    };
    pushHistory(state, entry);
    state.pendingResult = {
      kind: 'retreat', age: startAge, endAge: state.age, eventTitle: '闭关 ' + yearsDone + ' 年', optionLabel: '闭关',
      tag: '闭关', lean: '苦修', text: text, delta: totalDelta, attrDelta: {}, risks: risks,
      thresholdReached: state.cultiv >= th
    };
    state.pendingBreakthrough = state.cultiv >= th;
    state.phase = 'result';
    return state.pendingResult;
  }

  /* ---------- 突破 ---------- */
  var BREAK_OPTIONS = [
    { id: 'force', label: '全力冲关', lean: '冒险', desc: '不借外物，凭自身根基硬撼瓶颈' },
    { id: 'guard', label: '稳守心神', lean: '稳妥', desc: '放慢冲关节奏，成功率略低但失败惩罚减半' },
    { id: 'pill', label: '服丹破境', lean: '求道', desc: '消耗 1 枚丹药，提升成功率', need: 'pills' },
    { id: 'artifact', label: '以宝护道', lean: '稳妥', desc: '借本命法宝镇压气机，提升成功率', need: 'treasure' }
  ];
  function breakthroughInfo(state) {
    var r = realmInfo(state);
    var sum = effAttr(state, 'comp') + effAttr(state, 'bone') + effAttr(state, 'apt') + effAttr(state, 'dao');
    var mods = mergeEffects(state);
    var tb = bestTreasureBonus(state);
    var live = [BREAK_OPTIONS[0], BREAK_OPTIONS[1]];
    if ((state.pills || 0) > 0) live.push(BREAK_OPTIONS[2]);
    if ((state.treasures || []).length > 0) live.push(BREAK_OPTIONS[3]);
    function rateFor(optId) {
      var bonus = 0, penaltyMul = 1;
      if (optId === 'pill') bonus += Math.round(10 * (1 + (mods.pillPct || 0) / 100));
      if (optId === 'artifact') bonus += tb;
      if (optId === 'guard') penaltyMul = 0.5;
      var raw = (sum + bonus) / r.difficulty;
      if (optId === 'guard') raw *= 0.9;
      var pct = raw * 100 * (1 + (mods.breakthroughPct || 0) / 100);
      return { pct: Math.round(clamp(pct, 5, 95)), bonus: bonus, penaltyMul: penaltyMul };
    }
    return {
      realmIdx: state.realm, realmName: r.name, nextName: state.realm + 1 < D.realms.length ? D.realms[state.realm + 1].name : '飞升',
      threshold: r.threshold, difficulty: r.difficulty, sum: sum, artifactBonus: tb,
      fail: r.fail, options: live.map(function (o) {
        var rr = rateFor(o.id);
        return { id: o.id, label: o.label, lean: o.lean, desc: o.desc, pct: rr.pct, bonus: rr.bonus };
      })
    };
  }
  function resolveBreakthrough(state, optId) {
    if (state.phase !== 'breakthrough') throw new Error('当前不需要突破');
    var info = breakthroughInfo(state);
    var opt = info.options.filter(function (o) { return o.id === optId; })[0];
    if (!opt) throw new Error('突破方式不可用');
    var r = realmInfo(state);
    state.stats.breakthroughTries++;
    if (optId === 'pill') {
      if ((state.pills || 0) <= 0) throw new Error('没有丹药');
      state.pills--;
    }
    var mods = mergeEffects(state);
    var roll = Math.round(rand(state) * 100 + 1);
    var success = roll <= opt.pct;
    if (!success && (mods.lifesave || 0) > 0 && !state.used.lifesave) {
      state.used.lifesave = true; success = true; roll = opt.pct;
    }
    var delta = { cult: 0, stones: 0, lifespan: 0, mood: 0, fame: 0, rel: 0, demon: 0, align: 0 };
    var attrDelta = {};
    var text = '';
    var finalEnding = null;
    if (success) {
      state.stats.breakthroughWins++;
      if (state.realm === D.realms.length - 1) {
        // 化神之上：飞升，明确结局事件
        state.endingId = 'ascend';
        state.phase = 'ending';
        text = '最后一道关隘在雷声中碎裂，天门自云海尽头洞开。你踏出此界的那一刻，数百载寒暑都化作脚下云烟。' + state.name + '，飞升了。';
        state.pendingResult = { kind: 'breakthrough', age: state.age, success: true, text: text, delta: delta, attrDelta: attrDelta, final: 'ascend' };
        state.history.push({ age: state.age, eventId: null, seed: '—', eventTitle: '化神之上·飞升雷劫', optionLabel: opt.label, lean: opt.lean, tag: '飞升', tags: ['飞升'], text: text, delta: delta, attrDelta: attrDelta, kind: 'breakthrough' });
        state.tags['飞升'] = (state.tags['飞升'] || 0) + 1;
        return state.pendingResult;
      }
      var oldLife = r.lifespan;
      state.realm++;
      var nr = realmInfo(state);
      state.cultiv = 0;
      var lifeGain = nr.lifespan - oldLife;
      state.lifespan += lifeGain;
      state.lifespanCap += lifeGain;
      state.attrCap += 2;
      delta.lifespan += lifeGain;
      state.res.fame = clamp(state.res.fame + 6, 0, 100); delta.fame += 6;
      state.res.mood = clamp(state.res.mood + 8, 0, 100); delta.mood += 8;
      // 破境淬体：悟性、根骨、资质各 +1（不超上限）
      ['comp', 'bone', 'apt'].forEach(function (k) {
        var before = effAttr(state, k);
        state.attr[k] = clamp((state.attr[k] || 1) + 1, 1, state.attrCap);
        var after = effAttr(state, k);
        if (after !== before) attrDelta[k] = (attrDelta[k] || 0) + (after - before);
      });
      text = '丹田轰然一震，瓶颈应声而开。你踏入「' + nr.name + '」境，寿元上限增至 ' + nr.lifespan + ' 年，属性上限提升至 ' + state.attrCap + '，悟性、根骨、资质各进一步。';
    } else {
      var fail = r.fail;
      var pm = optId === 'guard' ? 0.5 : 1;
      pm *= 1 - clamp((mods.failPenaltyReduce || 0) / 100, -0.5, 1);
      pm = Math.max(0.1, pm);
      var cultLoss = Math.round((fail.cult || 0) * (optId === 'guard' ? 0.5 : 1));
      state.cultiv = Math.max(0, state.cultiv - cultLoss); delta.cult -= cultLoss;
      if (fail.lifespan) { var ll = Math.max(1, Math.round(fail.lifespan * pm)); state.lifespan -= ll; delta.lifespan -= ll; }
      if (fail.body) { state.attr.body = clamp(state.attr.body + fail.body, 1, state.attrCap); attrDelta.body = fail.body; }
      if (fail.dao) { state.attr.dao = clamp(state.attr.dao + fail.dao, 1, state.attrCap); attrDelta.dao = fail.dao; }
      if (fail.demon) { var dd = Math.max(1, Math.round(fail.demon * pm * 0.55)); state.res.demon = clamp(state.res.demon + dd, 0, 100); delta.demon += dd; state.stats.demonEvents++; }
      state.res.mood = clamp(state.res.mood - 6, 0, 100); delta.mood -= 6;
      text = '冲关失败，' + fail.label + '。修为倒跌 ' + cultLoss + (fail.lifespan ? '，寿元损耗 ' + delta.lifespan : '') + '，灵气在经脉中乱成一团。';
      if (fail.demon) text += '心魔趁隙而入，识海翻起滔天魔念。';
      if (fail.dao) text += '道心蒙尘，你第一次对自己的道产生了怀疑。';
    }
    state.pendingResult = {
      kind: 'breakthrough', age: state.age, success: success, realmName: r.name, nextName: info.nextName,
      text: text, delta: delta, attrDelta: attrDelta, roll: roll, optionLabel: opt.label, lean: opt.lean,
      pct: opt.pct, final: finalEnding
    };
    state.history.push({
      age: state.age, eventId: null, seed: '—', eventTitle: r.name + '境·冲关' + (success ? '成功' : '失败'),
      optionLabel: opt.label, lean: opt.lean, tag: success ? '突破' : '心魔', tags: [success ? '突破' : '挫折'],
      text: text, delta: delta, attrDelta: attrDelta, kind: 'breakthrough'
    });
    state.phase = 'result';
    return state.pendingResult;
  }

  /* ---------- 战斗 ---------- */
  function pickOpponent(state) {
    var tech = currentTech(state);
    var tags = state.tags;
    var karmaTags = ['结仇', '夺宝', '背叛', '情债', '宗门恩怨'];
    var karma = 0; karmaTags.forEach(function (k) { karma += tags[k] || 0; });
    var kind, tendency;
    if (karma > 0 && rand(state) < 0.55) {
      kind = 'karma';
      var list = karmaTags.filter(function (k) { return (tags[k] || 0) > 0; });
      tendency = tagToTendency(list[Math.floor(rand(state) * list.length)]);
    } else {
      kind = 'tendency';
      if (tech.tendency === '魔') tendency = rand(state) < 0.75 ? '正' : (rand(state) < 0.5 ? '魔' : '中');
      else if (tech.tendency === '正') tendency = rand(state) < 0.75 ? '魔' : (rand(state) < 0.5 ? '正' : '中');
      else tendency = ['正', '魔', '中'][Math.floor(rand(state) * 3)];
    }
    var names = tendency === '魔' ? ['血煞魔修', '黑风散人', '噬魂老鬼', '赤练魔君', '阴山邪修'] :
      tendency === '正' ? ['巡山剑修', '清虚门执事', '正道盟使', '白鹿书院客卿', '玄天宗弟子'] :
        ['无名散修', '游方道人', '坊市供奉', '云游剑客', '独行客'];
    var nm = names[Math.floor(rand(state) * names.length)];
    var th = thresholdOf(state);
    var diff = Math.round(th * 0.155 + 16 + rand(state) * (10 + state.realm * 2));
    return {
      name: nm, tendency: tendency, kind: kind,
      realmName: realmInfo(state).name, difficulty: diff,
      desc: kind === 'karma' ? '此人循着你旧日的因果找上门来，来意不善。' : (tendency === '魔' ? '路遇魔修，对方盯着你的储物袋，杀意不掩。' : (tendency === '正' ? '正道修士拦路问罪，气机已把你锁住。' : '一名陌生修士挡在山道中央，神情难测。'))
    };
  }
  function tagToTendency(t) {
    if (t === '夺宝' || t === '背叛' || t === '宗门恩怨') return '魔';
    if (t === '结仇') return '正';
    return '中';
  }
  function startBattle(state) {
    state.battle = pickOpponent(state);
    state.stats.battles++;
    if (state.battle.kind === 'karma') state.stats.battlesByKarma++; else state.stats.battlesByTendency++;
    state.phase = 'battle';
    return state.battle;
  }
  function battlePower(state) {
    var tech = currentTech(state);
    var lv = (state.techLevels && state.techLevels[tech.id]) || 1;
    return Math.round(
      state.cultiv * 0.3 + (tech.gradeIdx * 10 + (lv - 1) * 3) + bestTreasureBonus(state) +
      effAttr(state, 'comp') * 2 + effAttr(state, 'luck') * 2 + effAttr(state, 'dao') * 1
    );
  }
  function battleOptions(state) {
    var tech = currentTech(state);
    var opts = [
      { id: 'strike', label: '正面硬拼', lean: '冒险', desc: '以修为与功法正面决胜' },
      { id: 'flee', label: '遁走', lean: '稳妥', desc: '不恋战，脱身而去（声望与心情受损）' },
      { id: 'peace', label: '求和', lean: '稳妥', desc: '以灵石与口舌化干戈' },
      { id: 'poison', label: '用毒', lean: '逐利', desc: '暗中用毒，胜率提升但正魔值下降' },
      { id: 'karma', label: '引动因果', lean: '进取', desc: '借历年因果之力加持（因果越重越强）' }
    ];
    if ((state.res.stones || 0) >= 20) opts.splice(5, 0, { id: 'talisman', label: '用符', lean: '求道', desc: '消耗 20 灵石激发符箓，胜率提升' });
    if ((state.lifespan || 0) > 15) opts.splice(6, 0, { id: 'burn', label: '燃烧寿元', lean: '冒险', desc: '燃十年寿元换取强横战力' });
    if ((state.treasures || []).length) opts.push({ id: 'treasure', label: '以宝破敌', lean: '稳妥', desc: '以本命法宝镇压对手' });
    return opts;
  }
  function resolveBattle(state, optId) {
    if (state.phase !== 'battle' || !state.battle) throw new Error('当前没有战斗');
    var b = state.battle;
    var opts = battleOptions(state);
    var opt = opts.filter(function (o) { return o.id === optId; })[0];
    if (!opt) throw new Error('战斗选项不可用');
    var power = battlePower(state);
    var bonus = 0, auto = false, cost = {};
    if (optId === 'treasure') bonus += bestTreasureBonus(state) * 2 + 10;
    if (optId === 'poison') { bonus += 15; state.res.align = clamp(state.res.align - 5, -100, 100); state.res.demon = clamp(state.res.demon + 3, 0, 100); }
    if (optId === 'talisman') { if (state.res.stones < 20) throw new Error('灵石不足，无法激发符箓'); state.res.stones -= 20; bonus += 14; }
    if (optId === 'burn') { state.lifespan -= 10; state.res.lifespan = state.lifespan; bonus += Math.round(thresholdOf(state) * 0.12); }
    if (optId === 'karma') { var cnt = 0; Object.keys(state.tags).forEach(function (k) { cnt += state.tags[k]; }); bonus += Math.min(45, cnt * 2); }
    var roll = Math.round(rand(state) * 16 + 1);
    var total = power + bonus + roll;
    var success, text, delta = { cult: 0, stones: 0, lifespan: 0, mood: 0, fame: 0, rel: 0, demon: 0, align: 0 };
    var attrDelta = {};
    var th = thresholdOf(state);
    if (optId === 'flee') {
      success = true;
      state.res.fame = clamp(state.res.fame - 2, 0, 100); state.res.mood = clamp(state.res.mood - 3, 0, 100);
      delta.fame -= 2; delta.mood -= 3;
      text = '你觑个破绽，遁光一起便走。对手在身后冷笑，却也没有追杀，只是这一手退让很快传了出去。';
    } else if (optId === 'peace') {
      var ok = state.res.stones >= 10 || (state.res.rel + effAttr(state, 'charm')) > 22;
      success = ok;
      if (ok) {
        var pay = Math.min(state.res.stones, Math.round(state.res.stones * 0.12) + 5);
        state.res.stones = Math.max(0, state.res.stones - pay); delta.stones -= pay;
        state.res.fame = clamp(state.res.fame + 1, 0, 100); delta.fame += 1;
        text = '你拱了拱手，把话摊开说透，又递上一份不轻不重的“赔礼”。对方掂量片刻，收了东西转身离去。';
      } else {
        state.res.fame = clamp(state.res.fame - 3, 0, 100); delta.fame -= 3;
        text = '你刚开口，对方便嗤笑一声，说今日不看嘴面只看手里的东西。求和不成，反倒被占了几分上风。';
      }
    } else {
      success = total >= b.difficulty;
      if (success) {
        state.stats.battleWins++;
        var cg = Math.round(th * 0.02); state.cultiv = Math.min(th, state.cultiv + cg); delta.cult += cg;
        var sg = 15 + randInt(state, 5, 25); state.res.stones += sg; delta.stones += sg;
        state.res.fame = clamp(state.res.fame + 3, 0, 100); delta.fame += 3;
        state.res.mood = clamp(state.res.mood + 4, 0, 100); delta.mood += 4;
        text = '你出手如电，' + (bonus >= 30 ? '借外物之力' : '以扎实根基') + '压制住对手。数招之后对方踉跄后退，丢下一句狠话遁走，留下随身的灵石与旧物。';
        if (rand(state) < 0.18) {
          var grades = ['黄', '玄', '地', '天'];
          var gi = clamp(state.realm - 1, 0, 3);
          var tr = { id: 'trb' + state.history.length, name: '战利·' + ['青锋', '玄龟', '离火', '镇岳', '流光'][Math.floor(rand(state) * 5)] + ['剑', '鼎', '印', '镜', '幡'][Math.floor(rand(state) * 5)], grade: grades[gi], bonus: 4 + gi * 4 };
          state.treasures.push(tr); text += ' 你还从其遗物中得了一件法宝「' + tr.name + '」。';
        }
      } else {
        if (state.stats.battleWounds == null) state.stats.battleWounds = 0;
        state.stats.battleWounds++;
        var ll = 5 + randInt(state, 0, 4); state.lifespan -= ll; delta.lifespan -= ll;
        state.cultiv = Math.max(0, state.cultiv - Math.round(th * 0.012)); delta.cult -= Math.round(th * 0.012);
        var legacy = Math.round(state.res.stones * 0.12); state.res.stones = Math.max(0, state.res.stones - legacy); delta.stones -= legacy;
        state.res.demon = clamp(state.res.demon + 3, 0, 100); delta.demon += 3;
        state.res.mood = clamp(state.res.mood - 5, 0, 100); delta.mood -= 5;
        state.tags['结仇'] = (state.tags['结仇'] || 0) + 1;
        text = '对手比预想的更难缠。你勉力支撑数个回合，终究被震退数步，气血翻涌，丢了部分灵石，也结下一段仇怨。';
      }
    }
    if (!success && optId === 'peace') { state.tags['结仇'] = (state.tags['结仇'] || 0) + 1; }
    var entry = {
      age: state.age, eventId: null, seed: '—', eventTitle: '遭遇战·' + b.name, optionLabel: opt.label,
      lean: opt.lean, tag: success ? '胜利' : '受挫', tags: success ? ['战斗'] : ['结仇'],
      text: text, delta: delta, attrDelta: attrDelta, kind: 'battle'
    };
    state.history.push(entry);
    state.battleResult = {
      battle: b, optionLabel: opt.label, lean: opt.lean, success: success, power: power, bonus: bonus, roll: roll, total: total,
      difficulty: b.difficulty, text: text, delta: delta, attrDelta: attrDelta, kind: 'battle'
    };
    state.phase = 'battle-result';
    return state.battleResult;
  }
  function resAdd(state, key, v) { state.res[key] = Math.max(0, (state.res[key] || 0) + v); }
  function leaveBattle(state) {
    if (state.phase !== 'battle-result') throw new Error('当前没有战斗结果');
    state.battle = null;
    var br = state.battleResult; state.battleResult = null;
    if (state.lifespan <= 0) { finishEnding(state); return; }
    if (state.cultiv >= thresholdOf(state)) { state.phase = 'breakthrough'; return; }
    startYear(state);
  }

  /* ---------- 年度推进与结局 ---------- */
  function pickEnding(state) {
    var demon = state.res.demon || 0;
    var dao = effAttr(state, 'dao');
    var align = state.res.align || 0;
    var tech = currentTech(state);
    if (state.endingId) return state.endingId;
    if (demon >= 100) return 'demon';
    if (dao <= 0) return 'fall';
    if (state.lifespan <= 0) {
      var karma = (state.tags['因果'] || 0) + (state.tags['结仇'] || 0) * 2 + (state.tags['情债'] || 0) * 2 + (state.tags['宗门恩怨'] || 0);
      if (demon >= 85) return 'demon';
      if (align <= -60) return tech.tendency === '魔' ? 'backlash' : 'demonic';
      if (state.stats.battleWounds >= 3 && state.realm >= 3 && state.stats.battleWounds >= Math.floor(state.stats.battles * 0.5)) return 'battle';
      if (align <= -35 && state.res.fame >= 40) return 'siege';
      if (karma >= 9) return 'karma';
      if (state.res.fame >= 72 && state.realm >= 3) return 'sect';
      if ((state.tags['情缘'] || 0) + (state.tags['双修'] || 0) >= 3 && state.res.rel >= 45 && state.realm >= 3) return 'duet';
      if (state.realm <= 1) return 'mortal';
      if (state.res.fame >= 48 && state.realm >= 3 && (state.tags['宗门'] || 0) >= 3) return 'sect';
      if ((state.tags['隐'] || 0) + (state.tags['隐居'] || 0) >= 2 || state.res.fame <= 12) return 'hermit';
      return 'wander';
    }
    return 'lifespan';
  }
  function endingOf(state) {
    var id = state.endingId || pickEnding(state);
    var e = D.endings.filter(function (x) { return x.id === id; })[0] || D.endings[0];
    return e;
  }
  function finishEnding(state, explicitId) {
    if (explicitId) state.endingId = explicitId;
    if (!state.endingId) state.endingId = pickEnding(state);
    state.phase = 'ending';
    state.currentEventId = null;
    return state.endingId;
  }
  function checkEnding(state) {
    if (state.lifespan <= 0 || state.res.demon >= 100 || effAttr(state, 'dao') <= 0 || state.endingId) return pickEnding(state);
    return null;
  }
  function advance(state) {
    if (state.phase !== 'result') throw new Error('当前不在结算阶段');
    var pr = state.pendingResult;
    if (pr && pr.final === 'ascend') { finishEnding(state, 'ascend'); return; }
    // 年度流逝（闭关已在闭关过程中按年推进，不再额外加一年）
    if (!(pr && pr.kind === 'retreat')) {
      state.age++;
      state.lifespan--;
      state.turn++;
    }
    // 道心稳固或心境平和时，心魔逐年消磨；正魔值越高越能压住魔念
    var daoNow = effAttr(state, 'dao');
    if (state.res.demon > 0 && (state.res.mood >= 45 || state.res.align >= 10)) {
      var relief = 2 + (daoNow >= 6 ? 1 : 0) + (state.res.align >= 10 ? 1 : 0);
      state.res.demon = Math.max(0, state.res.demon - relief);
    }
    if (state.lifespan <= 0) { finishEnding(state); return; }
    if (state.res.demon >= 100) { finishEnding(state, 'demon'); return; }
    if (effAttr(state, 'dao') <= 0) { finishEnding(state, 'fall'); return; }
    // 修为达到阈值：强制突破事件，不能被战斗或闭关跳过
    if (state.cultiv >= thresholdOf(state)) {
      state.phase = 'breakthrough';
      state.currentEventId = null;
      state.pendingBreakthrough = false;
      return;
    }
    // 年度战斗约 20%，独立于年度主事件（满修突破年不计入战斗掷骰）
    state.stats.battleRolls = (state.stats.battleRolls || 0) + 1;
    if (rand(state) < 0.20) {
      startBattle(state);
      return;
    }
    state.pendingBreakthrough = false;
    startYear(state);
  }
  function requestEnd(state) {
    var align = state.res.align || 0, demon = state.res.demon || 0, fame = state.res.fame || 0;
    var id;
    if (demon >= 70) id = 'demon';
    else if (align <= -50) id = techTendency(state) === '魔' ? 'backlash' : 'demonic';
    else if (align <= -25 && fame >= 35) id = 'siege';
    else if (state.realm >= 4 && fame >= 60) id = 'sect';
    else if ((state.tags['情缘'] || 0) + (state.tags['双修'] || 0) >= 3 && state.res.rel >= 40) id = 'duet';
    else if (state.realm >= 2) id = 'hermit';
    else id = 'wander';
    finishEnding(state, id);
  }
  function techTendency(state) { return currentTech(state).tendency; }
  function equipTechnique(state, id) {
    if ((state.knownTech || []).indexOf(id) === -1) throw new Error('尚未习得该功法');
    if (state.techniqueId === id) return;
    state.techniqueId = id;
    state.history.push({ age: state.age, eventId: null, seed: '—', eventTitle: '转修功法', optionLabel: '修习《' + TECH_BY_ID[id].name + '》', lean: '求道', tag: '功法', tags: ['功法'], text: '你散去旧功法的运转路数，改按《' + TECH_BY_ID[id].name + '》重新行气。灵力在经脉中走出一条新的路径。', delta: {}, attrDelta: {}, kind: 'tech' });
  }
  function upgradeTechnique(state, id) {
    var t = TECH_BY_ID[id];
    if (!t || (state.knownTech || []).indexOf(id) === -1) throw new Error('尚未习得该功法');
    var lv = state.techLevels[id] || 1;
    if (lv >= 5) throw new Error('该功法已参悟至圆满');
    var cost = Math.round((lv * 40 + t.gradeIdx * 30) * (1 - (state.res.rel || 0) / 500));
    if (state.res.stones < cost) throw new Error('灵石不足，参悟需要 ' + cost + ' 灵石');
    state.res.stones -= cost;
    state.techLevels[id] = lv + 1;
    state.history.push({ age: state.age, eventId: null, seed: '—', eventTitle: '参悟功法', optionLabel: '参悟《' + t.name + '》（' + (lv + 1) + ' 层）', lean: '求道', tag: '功法', tags: ['功法'], text: '你闭目参悟《' + t.name + '》的关窍，耗去 ' + cost + ' 块灵石添置辅材，功法运转又圆熟了一层。', delta: { stones: -cost }, attrDelta: {}, kind: 'tech' });
  }

  /* ---------- 存档 ---------- */
  function serialize(state) { return JSON.stringify(state); }
  function validateState(s) {
    if (!s || s.mode !== 'xiuxian' || !s.attr || !s.res) throw new Error('不是有效的心灵修仙存档');
    if (!D.realms[s.realm]) throw new Error('境界数据异常');
    s.version = D.version;
    s.history = s.history || [];
    s.tags = s.tags || {};
    s.seen = s.seen || {};
    s.knownTech = s.knownTech || (s.techniqueId ? [s.techniqueId] : []);
    s.treasures = s.treasures || [];
    s.talents = s.talents || [];
    s.flags = s.flags || [];
    s.stats = s.stats || {};
    s.used = s.used || {};
    if (typeof s.attrCap !== 'number') s.attrCap = 10;
    if (typeof s.pills !== 'number') s.pills = 0;
    return s;
  }
  function save(state) {
    try { global.localStorage.setItem(SAVE_KEY, serialize(state)); return true; } catch (e) { return false; }
  }
  function load() {
    try {
      var raw = global.localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      return validateState(JSON.parse(raw));
    } catch (e) { return null; }
  }
  function deserialize(text) { return validateState(JSON.parse(text)); }
  function clearSave() { try { global.localStorage.removeItem(SAVE_KEY); } catch (e) {} }

  /* ---------- 测试模式 ---------- */
  function simulateBatch(count, seedBase) {
    var results = [];
    var styles = ['修炼', '冒险', '稳妥', '社交', '财富', '战斗', '功法', '丹药', '躺平', '秘境', '情缘', '逐利'];
    for (var n = 0; n < count; n++) {
      var s = createLife((seedBase || 20261230) + n * 7919);
      // 功法：直接选第一个（真实 3 选 1 流程）
      chooseTechnique(s, s.techChoices[0]);
      s._startTech = s.techniqueId;
      var mainT = s.talentChoices[0];
      if (rand(s) < 0.25) {
        var cs = curseList();
        chooseCurse(s, cs[Math.floor(rand(s) * cs.length)].id);
        chooseTalent(s, mainT);
        chooseTalent(s, s.extraTalentChoices[0]);
      } else {
        chooseTalent(s, mainT);
      }
      var style = styles[n % styles.length];
      var guard = 0;
      while (s.phase !== 'ending' && guard++ < 4000) {
        if (s.phase === 'year') {
          // 模拟玩家：有一定概率选择闭关（修为接近阈值时更积极）
          var ratio = s.cultiv / thresholdOf(s);
          if (ratio < 0.98 && rand(s) < (ratio > 0.6 ? 0.22 : 0.06)) {
            var maxY = Math.max(1, Math.min(s.lifespan - 1, 100));
            var choices = D.retreatYears.filter(function (y) { return y <= maxY; });
            var y = choices[Math.floor(rand(s) * choices.length)];
            chooseRetreat(s, y);
            continue;
          }
          var ev = getEvent(s);
          var opts = ev.options.slice().sort(function (a, b) {
            var sa = (a.tag === style || a.lean === style) ? 0 : 1, sb = (b.tag === style || b.lean === style) ? 0 : 1;
            return sa - sb;
          });
          chooseOption(s, opts[0].id);
        } else if (s.phase === 'result') {
          advance(s);
        } else if (s.phase === 'breakthrough') {
          var bi = breakthroughInfo(s);
          var o = bi.options[Math.floor(rand(s) * bi.options.length)];
          resolveBreakthrough(s, o.id);
        } else if (s.phase === 'battle') {
          var bo = battleOptions(s);
          var pickB = bo[Math.floor(rand(s) * bo.length)];
          resolveBattle(s, pickB.id);
        } else if (s.phase === 'battle-result') {
          leaveBattle(s);
        } else if (s.phase === 'retreat') {
          chooseRetreat(s, 1);
        } else {
          break;
        }
      }
      if (s.phase !== 'ending') finishEnding(s, s.lifespan <= 0 ? pickEnding(s) : 'wander');
      results.push(s);
    }
    return results;
  }

  global.LIFE_XX_ENGINE = {
    SAVE_KEY: SAVE_KEY,
    rand: rand, randInt: randInt, clamp: clamp,
    stageOf: stageOf, ageAllowed: ageAllowed, testCond: testCond,
    realmInfo: realmInfo, thresholdOf: thresholdOf, retreatInfo: retreatInfo, breakthroughInfo: breakthroughInfo,
    currentTech: currentTech, bestTreasureBonus: bestTreasureBonus, techMult: techMult,
    mergeEffects: mergeEffects, activeTalentList: activeTalentList, effAttr: effAttr, attrsMap: attrsMap,
    createLife: createLife, drawTechniqueChoices: drawTechniqueChoices, rerollTechniques: rerollTechniques, chooseTechnique: chooseTechnique,
    drawTalents: drawTalents, rerollTalents: rerollTalents, chooseCurse: chooseCurse, cancelCurse: cancelCurse, chooseTalent: chooseTalent,
    curseList: curseList,
    pickEvent: pickEvent, getEvent: getEvent, eventWeight: eventWeight, retreatOption: retreatOption, startYear: startYear,
    chooseOption: chooseOption, chooseRetreat: chooseRetreat, breakthroughInfo: breakthroughInfo, resolveBreakthrough: resolveBreakthrough,
    startBattle: startBattle, battleOptions: battleOptions, battlePower: battlePower, resolveBattle: resolveBattle, leaveBattle: leaveBattle,
    advance: advance, checkEnding: checkEnding, endingOf: endingOf, requestEnd: requestEnd,
    equipTechnique: equipTechnique, upgradeTechnique: upgradeTechnique,
    serialize: serialize, deserialize: deserialize, validateState: validateState, save: save, load: load, clearSave: clearSave,
    simulateBatch: simulateBatch
  };
})(window);
