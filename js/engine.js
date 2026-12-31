/* 纯文字人生重启模拟器 - 数据驱动引擎
   v2 增量扩展：108 天赋效果、100 年度事件种子、跨年因果链加权、重抽与诅咒、测试模式
   年度循环骨架（chooseOption -> result -> advance -> 下一年）保持与 v1 一致 */
(function (global) {
  'use strict';

  var D = global.LIFE_DATA;
  var T = global.LIFE_TALENTS || { list: [], byId: function () { return null; }, curses: [] };
  var SEEDS = global.LIFE_SEED_EVENTS || [];
  var CHAINS = global.LIFE_CHAINS || [];
  var SAVE_KEY = 'life_restart_save_v1';

  var ATTR_KEYS = D.attrs.map(function (a) { return a.key; });
  var RES_KEYS = D.resources.map(function (r) { return r.key; });
  var RES_NAMES = {};
  D.resources.forEach(function (r) { RES_NAMES[r.key] = r.name; });
  var ATTR_NAMES = {};
  D.attrs.forEach(function (a) { ATTR_NAMES[a.key] = a.name; });

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  // 可序列化 PRNG（mulberry32），保证存档读取后随机序列可延续
  function nextRand(state) {
    state.rng = (state.rng + 0x6D2B79F5) >>> 0;
    var t = state.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function randInt(state, lo, hi) { return lo + Math.floor(nextRand(state) * (hi - lo + 1)); }
  function weightedPick(state, items) {
    var total = 0;
    items.forEach(function (it) { total += Math.max(0, it.weight); });
    if (total <= 0) return items[0].value;
    var r = nextRand(state) * total;
    for (var i = 0; i < items.length; i++) {
      r -= Math.max(0, items[i].weight);
      if (r <= 0) return items[i].value;
    }
    return items[items.length - 1].value;
  }
  function stageOf(age) {
    if (age <= 9) return '幼年';
    if (age <= 12) return '小学';
    if (age <= 18) return '中学';
    if (age <= 35) return '青年';
    if (age <= 60) return '中年';
    return '老年';
  }
  // 事件硬字段规范：事件的 minAge/maxAge 必须落在下列区间内
  var STAGE_SPEC = {
    '幼年': [0, 6], '小学': [7, 12], '中学': [13, 18], '大学': [18, 25],
    '青年': [19, 30], '中年': [31, 50], '中老年': [51, 65], '老年': [66, 85]
  };
  var STAGE_LIMITS = STAGE_SPEC; // 兼容旧调试引用；筛选不再使用阶段名做二次钳制
  var COLLEGE_IDS = ['s046','s047','s048','s049','a086','a087','a088','a089'];
  var SINGLE_IDS = ['s050','s058','s065','s069','a090','a098','a105','a109','a116','a117','a118','a158'];
  var MARRIED_IDS = ['s070','s074','s077','s085','s093','s094','s096',
    'a110','a119','a120','a121','a129','a131','a132','a140','a153','a155','a156','a157','a159','a160',
    'a167','a168','a170','a174','a175','a176','a177','a188','a189','a197','a198'];
  var DEBT_IDS = ['a146','a147','a148','a149','a150','a151','a152','a153','a182','a183'];
  var NO_DEBT_IDS = ['a056','a059','a060','a099','a100','a111','a112','a123','a154','a162','a172'];
  // 职业硬状态前缀：求职/入职类只在无业或离职冷静期；跳槽/升职/加班/站队/裁员/退休类只在职
  var SEEKING_IDS = ['s052','s067','a092','a107','a108'];
  var EMPLOYED_IDS = ['s053','s054','s066','s071','s072','s082','s089','a093','a094','a106',
    'a114','a126','a127','a131','a137','a161','a164','a166'];
  var RETIRED_IDS = ['s091','a178','a186'];
  var JOB_TAG_BY_ID = {
    's054':'jump', 'a094':'jump', 's089':'retire', 'a178':'retire', 's091':'retire', 'a186':'retire',
    'a127':'layoff'
  };
  function stageBounds(ev) { return { min: ev.minAge, max: ev.maxAge }; }
  function ageAllowed(ev, age) {
    // 硬年龄过滤：只认事件自身的 minAge / maxAge，绝不使用阶段名做替代或二次钳制
    return typeof ev.minAge === 'number' && typeof ev.maxAge === 'number' &&
      age >= ev.minAge && age <= ev.maxAge;
  }
  // 事件硬规则归一化：把年龄、婚姻、负债字段直接写到每个事件对象上
  function initEventRules() {
    var all = SEEDS.concat(D.events || []).concat(FALLBACK_EVENTS || []);
    all.forEach(function (ev, idx) {
      if (!ev || typeof ev !== 'object' || ev.__hardRules) return;
      ev.__hardRules = true;
      if (!ev.id) ev.id = 'evt_' + idx;
      if (COLLEGE_IDS.indexOf(ev.id) !== -1) ev.stage = '大学';
      var sp = STAGE_SPEC[ev.stage];
      if (sp) {
        ev.minAge = sp[0];
        ev.maxAge = ev.stage === '老年' ? Math.max(66, D.maxAge || 85) : sp[1];
      } else if (!ev.stage || ev.stage === '负债' || ev.stage === '通用') {
        ev.stage = ev.stage || '通用';
        ev.minAge = 0;
        ev.maxAge = Math.max(85, D.maxAge || 85);
      } else if (typeof ev.minAge !== 'number' || typeof ev.maxAge !== 'number') {
        // 仅旧版 v1 事件池会缺少字段：补全后再参与硬过滤
        ev.minAge = typeof ev.minAge === 'number' ? ev.minAge : 0;
        ev.maxAge = typeof ev.maxAge === 'number' ? ev.maxAge : (D.maxAge || 85);
      }
      var reqStr = '';
      try { reqStr = JSON.stringify(ev.require || null) || ''; } catch (e) {}
      var single = SINGLE_IDS.indexOf(ev.id) !== -1 || /"notFlag":"(已婚|伴侣关系)"/.test(reqStr);
      ev.requiresSingle = single;
      ev.requiresMarried = !single && (MARRIED_IDS.indexOf(ev.id) !== -1 || /"flag":"已婚"/.test(reqStr));
      ev.requiresDebt = DEBT_IDS.indexOf(ev.id) !== -1;
      ev.requiresNoDebt = NO_DEBT_IDS.indexOf(ev.id) !== -1;
      // 职业硬字段：事件自身声明优先，其次按既有事件清单归一化
      var seeking = ev.requiresSeeking === true || SEEKING_IDS.indexOf(ev.id) !== -1;
      var employed = ev.requiresEmployed === true || EMPLOYED_IDS.indexOf(ev.id) !== -1;
      var retired = ev.requiresRetired === true || RETIRED_IDS.indexOf(ev.id) !== -1;
      ev.requiresSeeking = seeking;
      ev.requiresEmployed = employed;
      ev.requiresRetired = retired;
      if (!ev.jobTag) {
        ev.jobTag = seeking ? 'seek' : (JOB_TAG_BY_ID[ev.id] || (employed ? 'work' : ''));
      }
    });
  }

  // 声明式条件求值（兼容 v1）
  function testCond(cond, state) {
    if (!cond) return true;
    if (cond.all) return cond.all.every(function (c) { return testCond(c, state); });
    if (cond.any) return cond.any.some(function (c) { return testCond(c, state); });
    if (cond.not) return !testCond(cond.not, state);
    if (cond.ageMin != null && state.age < cond.ageMin) return false;
    if (cond.ageMax != null && state.age > cond.ageMax) return false;
    if (cond.tag) {
      var n = state.tags[cond.tag] || 0;
      if (cond.min != null && n < cond.min) return false;
      if (cond.max != null && n > cond.max) return false;
      return true;
    }
    if (cond.attr) {
      var av = state.attr[cond.attr] || 0;
      if (cond.min != null && av < cond.min) return false;
      if (cond.max != null && av > cond.max) return false;
      return true;
    }
    if (cond.res) {
      var rv = state.res[cond.res] || 0;
      if (cond.min != null && rv < cond.min) return false;
      if (cond.max != null && rv > cond.max) return false;
      return true;
    }
    if (cond.flag) return (state.flags || []).indexOf(cond.flag) !== -1;
    if (cond.notFlag) return (state.flags || []).indexOf(cond.notFlag) === -1;
    if (cond.talent) return state.talentId === cond.talent;
    return true;
  }
  function pickVariant(variants, state, fallback) {
    if (!variants) return fallback || '';
    for (var i = 0; i < variants.length; i++) {
      if (testCond(variants[i].cond, state)) return variants[i].value;
    }
    return fallback || '';
  }

  /* ---------- 天赋效果汇总（108 天赋 + 诅咒统一由 effects 解析） ---------- */
  function activeTalents(state) {
    var ids = [];
    if (state.talentId) ids.push(state.talentId);
    (state.talents || []).forEach(function (id) { if (ids.indexOf(id) === -1) ids.push(id); });
    if (state.curseId && ids.indexOf(state.curseId) === -1) ids.push(state.curseId);
    return ids.map(function (id) { return T.byId(id); }).filter(Boolean);
  }
  function mergeEffects(state) {
    var out = {
      checkBonus: { all: 0 }, checkPenalty: { all: 0 },
      gainMul: {}, lossMul: {}, decayMul: {}, resFlat: {},
      weightBoost: { tags: {}, stages: {} }, weightPenalty: { tags: {}, stages: {} },
      floorGuard: {}, lowRecovery: {},
      failRescue: 0, warning: 0, avoidCritical: 0, immunity: 0, critSave: 0, revive: 0,
      rerollKey: 0, extraAction: 0, trendHint: 0, stageMaxRescue: 0,
      reviewBonus: 0, critFailAdd: 0, expGain: 1,
      showOdds: false, hiddenHint: false, nextTrend: false, resultTone: false,
      showConditions: false, chainLock: false, rareEventBoost: 0, curseWeightBoost: 0,
      healthCapDrop: 0, immuneCostAttr: 0, critSaveCostAttr: 0
    };
    function addMap(dst, src) {
      if (!src) return;
      Object.keys(src).forEach(function (k) {
        if (typeof src[k] === 'number') dst[k] = (dst[k] || 0) + src[k];
      });
    }
    activeTalents(state).forEach(function (t) {
      var e = t.effects || {};
      addMap(out.checkBonus, e.checkBonus);
      if (e.checkBonus && e.checkBonus.tag) addMap(out.checkBonus, e.checkBonus.tag);
      addMap(out.checkPenalty, e.checkPenalty);
      if (e.checkPenalty && e.checkPenalty.tag) addMap(out.checkPenalty, e.checkPenalty.tag);
      addMap(out.gainMul, e.gainMul);
      addMap(out.lossMul, e.lossMul);
      addMap(out.decayMul, e.decayMul);
      addMap(out.resFlat, e.resFlat);
      if (e.weightBoost) {
        addMap(out.weightBoost.tags, e.weightBoost.tags);
        addMap(out.weightBoost.stages, e.weightBoost.stages);
      }
      if (e.weightPenalty) {
        addMap(out.weightPenalty.tags, e.weightPenalty.tags);
        addMap(out.weightPenalty.stages, e.weightPenalty.stages);
      }
      addMap(out.floorGuard, e.floorGuard);
      addMap(out.lowRecovery, e.lowRecovery);
      ['failRescue','warning','avoidCritical','immunity','critSave','revive','rerollKey',
       'extraAction','trendHint','stageMaxRescue','reviewBonus','critFailAdd',
       'rareEventBoost','curseWeightBoost','healthCapDrop','immuneCostAttr','critSaveCostAttr'
      ].forEach(function (k) { if (typeof e[k] === 'number') out[k] += e[k]; });
      if (e.expGain) out.expGain *= e.expGain;
      ['showOdds','hiddenHint','nextTrend','resultTone','showConditions','chainLock'].forEach(function (k) {
        if (e[k]) out[k] = true;
      });
    });
    return out;
  }
  function bonusFor(map, attr, tag) {
    return (map.all || 0) + (attr ? (map[attr] || 0) : 0) + (tag ? (map[tag] || 0) : 0);
  }
  function talentCheckBonus(state, attr, tag) {
    var m = mergeEffects(state);
    return bonusFor(m.checkBonus, attr, tag) - bonusFor(m.checkPenalty, attr, tag);
  }
  function talentMods(state) { return mergeEffects(state); }

  // 按稀有度加权抽取不重复天赋
  function drawTalents(state, count, exclude) {
    exclude = exclude || [];
    var pool = T.list.filter(function (t) {
      return !t.curse && exclude.indexOf(t.id) === -1;
    });
    var picked = [];
    var copy = pool.slice();
    for (var i = 0; i < count && copy.length; i++) {
      var items = copy.map(function (t) {
        var w = T.rarityWeight(t.rarity);
        if (state && state.talentId === 'lucky' && t.rarity === '传说') w *= 1.3;
        return { value: t, weight: w };
      });
      var chosen = weightedPick(state || { rng: 12345 }, items);
      picked.push(chosen.id);
      copy = copy.filter(function (t) { return t.id !== chosen.id; });
    }
    return picked;
  }
  function applyStartup(state, talentIds) {
    talentIds.forEach(function (id) {
      var t = T.byId(id);
      if (!t || !t.effects) return;
      var e = t.effects;
      if (e.attrStart) Object.keys(e.attrStart).forEach(function (k) {
        state.attr[k] = clamp((state.attr[k] || 1) + e.attrStart[k], 1, 10);
      });
      if (e.resStart) Object.keys(e.resStart).forEach(function (k) {
        state.res[k] = (state.res[k] || 0) + e.resStart[k];
        if (k !== 'money') state.res[k] = clamp(state.res[k], 0, 100);
      });
    });
  }

  // 生成随机出生（v2：抽 3 个天赋，可重抽 1 次，可选诅咒换额外天赋）
  function createLife(seed) {
    var s = {
      version: D.version,
      legacyPool: false,
      rng: (seed != null ? seed : (Date.now() ^ Math.floor(Math.random() * 0xFFFFFFFF))) >>> 0,
      phase: 'talent',
      name: '', birthplace: '', age: D.startAge,
      attr: {}, res: {},
      talentId: null, talents: [], curseId: null,
      talentChoices: [], rerollLeft: 1,
      curseChosen: false, extraTalentChoices: [],
      flags: [], tags: {}, history: [],
      currentEventId: null, pendingResult: null, endingId: null,
      stageRescueUsed: {}, used: {}, reviewFailures: {},
      chainCompleted: [], chainLocked: null,
      credit: 100, debtYears: 0, debtPenalties: 0, debtHistory: [], debtNotices: [], affairSeeds: [],
      married: false, inDebt: false, totalDebtYears: 0, debtEventCount: 0, debtFallbackSeq: 0,
      job: defaultJob(), jobLedger: [], salaryDebtPrepaid: null,
      healthCap: 100, hints: []
    };
    s.name = D.surnames[randInt(s, 0, D.surnames.length - 1)] + D.givenNames[randInt(s, 0, D.givenNames.length - 1)];
    s.birthplace = D.birthplaces[randInt(s, 0, D.birthplaces.length - 1)];
    ATTR_KEYS.forEach(function (k) { s.attr[k] = randInt(s, 2, 9); });
    s.attr.family = randInt(s, 2, 9);
    s.res.money = s.attr.family * 400;
    s.res.health = clamp(68 + Math.floor(s.attr.body / 2), 50, 95);
    s.res.mood = 65;
    s.res.fame = 3 + Math.floor(s.attr.family / 3);
    s.res.rel = 28 + s.attr.family * 3;
    s.talentChoices = drawTalents(s, 3, []);
    return s;
  }

  function rerollTalents(state) {
    if (state.phase !== 'talent' || state.rerollLeft <= 0) throw new Error('本次已无重抽机会');
    state.rerollLeft -= 1;
    state.talentChoices = drawTalents(state, 3, []);
    return state.talentChoices;
  }
  function chooseCurse(state, curseId) {
    if (state.phase !== 'talent' || state.curseChosen) throw new Error('当前不可选择诅咒');
    var curse = T.byId(curseId);
    if (!curse || !curse.curse) throw new Error('无效的诅咒');
    state.curseId = curseId;
    state.curseChosen = true;
    applyStartup(state, [curseId]);
    var exclude = state.talentChoices.concat([curseId]);
    state.extraTalentChoices = drawTalents(state, 3, exclude);
    return state.extraTalentChoices;
  }
  function cancelCurse(state) {
    if (state.curseChosen && state.talentId == null) {
      // 尚未选定主天赋时允许反悔（撤销诅咒的数值副作用）
      var c = T.byId(state.curseId);
      if (c && c.effects) {
        if (c.effects.attrStart) Object.keys(c.effects.attrStart).forEach(function (k) {
          state.attr[k] = clamp(state.attr[k] - c.effects.attrStart[k], 1, 10);
        });
        if (c.effects.resStart) Object.keys(c.effects.resStart).forEach(function (k) {
          state.res[k] = clamp(state.res[k] - c.effects.resStart[k], 0, 100);
        });
      }
      state.curseId = null;
      state.curseChosen = false;
      state.extraTalentChoices = [];
    }
  }
  function enterYear(state) {
    state.phase = 'year';
    state.currentEventId = pickEvent(state).id;
    return state;
  }
  function chooseTalent(state, talentId) {
    if (state.phase !== 'talent') throw new Error('当前不在天赋选择阶段');
    if (state.talentChoices.indexOf(talentId) === -1 && state.extraTalentChoices.indexOf(talentId) === -1) {
      throw new Error('该天赋不在本次备选列表中');
    }
    var isExtra = state.extraTalentChoices.indexOf(talentId) !== -1;
    if (isExtra) {
      state.talents.push(talentId);
      applyStartup(state, [talentId]);
      state.extraTalentChoices = [];
      return enterYear(state);
    }
    state.talentId = talentId;
    state.talents = [talentId];
    applyStartup(state, [talentId]);
    if (state.curseChosen && state.extraTalentChoices.length) return state; // UI 进入额外天赋三选一
    return enterYear(state);
  }

  /* ---------- 跨年因果链进度与加权 ---------- */
  function chainProgress(state, chain, history) {
    var counts = {}, step = 0, lastAge = -999;
    var h = history || state.history || [];
    for (var i = 0; i < h.length && step < chain.steps.length; i++) {
      (h[i].newTags || []).forEach(function (tg) { counts[tg] = (counts[tg] || 0) + 1; });
      if (step > 0 && h[i].age - lastAge > chain.span) break;
      var req = chain.steps[step];
      if ((counts[req.tag] || 0) >= req.min) {
        step += 1;
        lastAge = h[i].age;
      }
    }
    return step;
  }
  function activeChainBoosts(state, ev) {
    var mods = talentMods(state);
    var bonus = 0, sources = [];
    var locked = state.chainLocked;
    CHAINS.forEach(function (ch) {
      var p = chainProgress(state, ch);
      if (p <= 0) return;
      var target = ch.seeds[Math.min(p, ch.seeds.length - 1)];
      var isComplete = p >= ch.steps.length;
      if (ev.seed === target && !isComplete) {
        var w = ch.boost;
        if (locked === ch.id) w += 12;
        else if (locked) w = Math.round(w * 0.5);
        bonus += w;
        sources.push(ch.name + ' +' + w);
      }
    });
    return { bonus: bonus, sources: sources };
  }

  // 去重兜底事件池：100 个种子用尽后（尤其老年期 61-85 岁共 25 年）按序取用，
  // 保证同一局同一事件最多出现一次；全部用尽后再按年龄生成唯一事件
  var FALLBACK_EVENTS = [
    { id:'f001', title:'清静的一季', text:'这一年的日子没有大起大落，窗外的树绿了又黄，饭桌上的碗筷照旧摆齐。你难得把积压的旧书翻完，也把搁了很久的念头慢慢理顺。', tags:['安稳','健康'], weight:1,
      options:[
        { id:'a', label:'把作息调稳，好好养身体', tag:'健康', tags:['健康','意志'], check:null, success:{ text:'早睡早起以后，连换季都少添了几分疲惫。', health:4, mood:2, tags:['健康'] } },
        { id:'b', label:'约老朋友吃一顿家常饭', tag:'社交', tags:['社交'], check:null, success:{ text:'一顿饭聊到夜深，旧事被说起，也被轻轻放下。', rel:5, mood:4, tags:['社交'] } }
      ] },
    { id:'f002', title:'账本与存折', text:'年底整理抽屉时翻出几本旧账，字迹从潦草到工整，像一条弯弯曲曲的路。你把今年的进项逐笔核对，顺手给来年留了一小笔备用钱。', tags:['财富','理财'], weight:1,
      options:[
        { id:'a', label:'留足余钱，继续慢慢攒', tag:'理财', tags:['理财','稳健'], check:null, success:{ text:'账户里的数字不大，却让人心里踏实。', money:800, mood:2, tags:['理财','稳健'] } },
        { id:'b', label:'给自己添一件盼了很久的东西', tag:'享乐', tags:['享乐'], check:null, success:{ text:'东西到手那天阳光很好，辛苦一年总算有了点具体的回响。', money:-500, mood:6, tags:['享乐'] } }
      ] },
    { id:'f003', title:'街角的新店', text:'住了很多年的街角忽然换了招牌，新开的铺子摆出热腾腾的吃食。你站在门口看了一会儿，想起从前在这条路上奔忙的自己，脚步不自觉慢了下来。', tags:['生活','社交'], weight:1,
      options:[
        { id:'a', label:'进去坐坐，和老板聊两句', tag:'社交', tags:['社交'], check:null, success:{ text:'老板话不多，却记得熟客的口味，你竟也成了常来的人。', rel:3, mood:4, tags:['社交'] } },
        { id:'b', label:'带一份回家，慢慢吃', tag:'家庭', tags:['家庭','享乐'], check:null, success:{ text:'饭桌上多了一道没做过的菜，寻常日子也跟着亮了一点。', mood:3, rel:3, money:-100, tags:['家庭'] } }
      ] },
    { id:'f004', title:'旧物整理', text:'柜子最底层压着几件舍不得扔的旧物：褪色的工作证、写满批注的笔记本、一张边角卷起的合影。你一件件擦干净，又把它们放回原处。', tags:['情绪','安稳'], weight:1,
      options:[
        { id:'a', label:'挑几件留着，其余安心放手', tag:'成长', tags:['成长'], check:null, success:{ text:'屋子空出一块地方，心里也跟着松快了些。', mood:4, tags:['成长'] } },
        { id:'b', label:'把照片拿出来给身边人看', tag:'关系', tags:['关系','家庭'], check:null, success:{ text:'讲着讲着，许多模糊的年份又清楚了，听的人也笑了。', rel:5, mood:3, tags:['关系'] } }
      ] },
    { id:'f005', title:'邻居的邀约', text:'楼下的邻居在电梯里碰见你，顺口邀你周末一起去逛早市。你本想推说有事，话到嘴边却停了停——这一年似乎还没好好和谁说过闲话。', tags:['社交','独处'], weight:1,
      options:[
        { id:'a', label:'答应下来，早起走一趟', tag:'社交', tags:['社交'], check:null, success:{ text:'早市热闹得很，提着菜往回走时，觉得这一天格外长。', rel:4, mood:4, health:2, tags:['社交'] } },
        { id:'b', label:'婉拒，把周末留给自己', tag:'独处', tags:['独处','躺平'], check:null, success:{ text:'一整个上午没人打扰，茶凉了才想起来续，倒也自在。', mood:4, health:2, tags:['独处','躺平'] } }
      ] },
    { id:'f006', title:'身体给的小提醒', text:'换季时膝盖隐隐发酸，夜里也醒得早了些。你翻出从前记下的体检单，忽然明白身体从不会突然变老，它只是一直在轻声提醒。', tags:['健康','意志'], weight:1,
      options:[
        { id:'a', label:'按点复查，把作息认真调回来', tag:'健康', tags:['健康','意志'], check:{attr:'will',dc:8}, success:{ text:'复查结果还算平稳，规律的日子比什么补品都管用。', health:6, mood:2, tags:['健康','意志'] }, fail:{ text:'嘴上答应得干脆，没过两周又熬起夜来，膝盖仍时不时作响。', health:-3, tags:['健康'] } },
        { id:'b', label:'先忍忍，忙完这阵再说', tag:'躺平', tags:['躺平','风险'], check:null, success:{ text:'事情一件件压过去，身体的小毛病也被暂时搁在了脑后。', health:-2, mood:1, tags:['躺平'] } }
      ] },
    { id:'f007', title:'灯下的一页字', text:'夜里下起小雨，你坐在灯下把这一年写下的几行字重新读了一遍。有几句已经想不起当时为什么写，可笔迹里的认真却还清楚。', tags:['学习','独处'], weight:1,
      options:[
        { id:'a', label:'再补几页，给来年留个开头', tag:'学习', tags:['学习','成长'], check:null, success:{ text:'写完最后一个字，窗外的雨也小了，心里像归置好一间屋子。', mood:3, fame:1, tags:['学习','成长'] } },
        { id:'b', label:'合上本子，早点睡', tag:'躺平', tags:['躺平','健康'], check:null, success:{ text:'灯灭得比往年早，第二天醒来时天光刚好。', health:3, mood:2, tags:['躺平','健康'] } }
      ] },
    { id:'f008', title:'给未来留一句话', text:'年末的傍晚，你忽然想给几年后的自己写一句话。想了很久，最后没写愿望，只写了「别忘记今天坐在这里时的心情」。', tags:['情绪','意志'], weight:1,
      options:[
        { id:'a', label:'认真写好，压进抽屉', tag:'意志', tags:['意志','成长'], check:null, success:{ text:'纸很短，却像给往后几年的自己留了一盏小灯。', mood:4, tags:['意志','成长'] } },
        { id:'b', label:'不出声，把这句话记在心里', tag:'独处', tags:['独处','安稳'], check:null, success:{ text:'有些话不必落纸，记得就已经够了。', mood:3, tags:['独处','安稳'] } }
      ] }
  ];
  function fallbackEvent(state) {
    var seen = {};
    (state.history || []).forEach(function (h) { if (h && h.eventId) seen[h.eventId] = true; });
    for (var i = 0; i < FALLBACK_EVENTS.length; i++) {
      if (!seen[FALLBACK_EVENTS[i].id]) return FALLBACK_EVENTS[i];
    }
    return {
      id: 'f_year_' + state.age, title: '岁序又翻一页', stage: '通用', minAge: 0, maxAge: Math.max(85, D.maxAge || 85),
      requiresMarried: false, requiresSingle: false, requiresDebt: false, requiresNoDebt: false,
      text: '这一年没有惊动谁，日子按自己的节奏往前走。晨光落在窗台上，你把该做的事一件件做完，也在安静里记住了自己走过多少年。',
      tags: ['安稳'], weight: 1,
      options: [
        { id:'a', label:'安安稳稳过完这一年', tag:'躺平', tags:['躺平'], check:null,
          success:{ text:'平静本身就是一种难得的收成。', mood:3, health:1, tags:['躺平'] } },
        { id:'b', label:'为明年定一个小目标', tag:'意志', tags:['意志'], check:null,
          success:{ text:'纸上写下的一句话，让来年有了轻轻的盼头。', mood:2, tags:['意志'] } }
      ]
    };
  }
  function eventPool(state) {
    if (state.legacyPool && state.age <= 55 && D.events && D.events.length) return D.events;
    return SEEDS.length ? SEEDS : (D.events || []);
  }
  function findEventById(state, id) {
    var pool = eventPool(state);
    for (var i = 0; i < pool.length; i++) if (pool[i].id === id) return pool[i];
    var all = SEEDS.concat(D.events || []);
    for (var j = 0; j < all.length; j++) if (all[j].id === id) return all[j];
    if (id && String(id).indexOf('debt_') === 0) return debtEventFromId(state, id);
    return null;
  }
  function isMarried(state) {
    return (state.flags || []).indexOf('已婚') !== -1;
  }
  function isInDebt(state) {
    return ((state.res && state.res.money) || 0) < 0;
  }
  function marriageAllowed(ev, state) {
    if (ev.requiresSingle && isMarried(state)) return false;
    if (ev.requiresMarried && !isMarried(state)) return false;
    return true;
  }
  function debtAllowed(ev, state) {
    var d = isInDebt(state);
    if (ev.requiresDebt && !d) return false;
    if (ev.requiresNoDebt && d) return false;
    return true;
  }

  /* ---------- 职业系统：硬状态字段、工资公式、就职/离职动作 ---------- */
  var JOB_STATUS = { UNEMPLOYED: '无业', EMPLOYED: '在职', COOLING: '离职冷静期', RETIRED: '退休' };
  function careerCfg() {
    return D.career || {
      retireAge: 60, maxRetireAge: 63, coolingYears: 2, pensionRate: 0.35, minPension: 12000,
      levels: ['普通岗','技术岗','管理岗','高管'],
      baseByLevel: { '普通岗': 50000, '技术岗': 100000, '管理岗': 200000, '高管': 500000 },
      companies: ['本地企业'], positions: { '普通岗': ['职员'], '技术岗': ['技术员'], '管理岗': ['主管'], '高管': ['总经理'] }
    };
  }
  function fmtYuan(n) { return '¥' + Math.round(n).toLocaleString('zh-CN'); }
  function fmtWan(n) {
    var v = Math.round(n / 1000) / 10;
    return (Math.abs(v - Math.round(v)) < 0.001 ? String(Math.round(v)) : v.toFixed(1)) + '万';
  }
  function defaultJob() {
    var C = careerCfg();
    return {
      status: JOB_STATUS.UNEMPLOYED, company: '', position: '', level: '',
      hireYear: 0, years: 0, salary: 0, coolingUntil: 0, pension: 0,
      retireAt: C.retireAge || 60, lastCompany: '', lastPosition: '', lastLevel: '', lastSalary: 0
    };
  }
  function ensureJob(state) {
    if (!state.job || typeof state.job !== 'object' || Array.isArray(state.job)) state.job = defaultJob();
    var j = state.job, C = careerCfg();
    if (Object.keys(JOB_STATUS).map(function (k) { return JOB_STATUS[k]; }).indexOf(j.status) === -1) j.status = JOB_STATUS.UNEMPLOYED;
    ['hireYear','years','salary','coolingUntil','pension','lastSalary'].forEach(function (k) {
      if (typeof j[k] !== 'number' || !isFinite(j[k])) j[k] = 0;
    });
    if (typeof j.retireAt !== 'number' || !isFinite(j.retireAt)) j.retireAt = C.retireAge || 60;
    ['company','position','level','lastCompany','lastPosition','lastLevel'].forEach(function (k) {
      if (typeof j[k] !== 'string') j[k] = '';
    });
    return j;
  }
  function isEmployed(state) { return ensureJob(state).status === JOB_STATUS.EMPLOYED; }
  function isSeeking(state) {
    var st = ensureJob(state).status;
    return st === JOB_STATUS.UNEMPLOYED || st === JOB_STATUS.COOLING;
  }
  function isRetired(state) { return ensureJob(state).status === JOB_STATUS.RETIRED; }
  function jobAllowed(ev, state) {
    var j = ensureJob(state);
    if (ev.requiresEmployed && j.status !== JOB_STATUS.EMPLOYED) return false;
    if (ev.requiresSeeking && j.status !== JOB_STATUS.UNEMPLOYED && j.status !== JOB_STATUS.COOLING) return false;
    if (ev.requiresRetired && j.status !== JOB_STATUS.RETIRED) return false;
    return true;
  }
  function jobLabelFrom(state, job) {
    var j = job || ensureJob(state);
    if (j.status === JOB_STATUS.EMPLOYED) {
      return '在职 · ' + (j.company || '未登记公司') + ' · ' + (j.level || '普通岗') +
        (j.position ? '（' + j.position + '）' : '') + ' · 年薪 ' + fmtWan(j.salary);
    }
    if (j.status === JOB_STATUS.COOLING) {
      return '离职冷静期（至 ' + (j.coolingUntil || 0) + ' 岁，暂不发工资，求职事件加权）';
    }
    if (j.status === JOB_STATUS.RETIRED) {
      return '退休 · 养老金 ' + fmtWan(j.pension || 0) + '/年' + (j.lastCompany ? '（原 ' + j.lastCompany + '）' : '');
    }
    return '无业';
  }
  function jobLabel(state) { return jobLabelFrom(state, ensureJob(state)); }
  function calcSalary(state, level, years) {
    var C = careerCfg();
    var base = (C.baseByLevel && C.baseByLevel[level]) || 50000;
    var w = C.attrWeight || { intel: 0.03, charm: 0.02 };
    var attrMul = 1 + (state.attr.intel || 0) * (w.intel || 0.03) + (state.attr.charm || 0) * (w.charm || 0.02);
    var sen = Math.min(C.seniorityCap || 2, 1 + Math.max(0, years || 0) * (C.seniorityRate || 0.03));
    return Math.round(base * attrMul * sen);
  }
  function salaryDetail(state, level, years) {
    var C = careerCfg();
    var base = (C.baseByLevel && C.baseByLevel[level]) || 50000;
    var w = C.attrWeight || { intel: 0.03, charm: 0.02 };
    var intel = state.attr.intel || 0, charm = state.attr.charm || 0;
    var attrMul = 1 + intel * (w.intel || 0.03) + charm * (w.charm || 0.02);
    var sen = Math.min(C.seniorityCap || 2, 1 + Math.max(0, years || 0) * (C.seniorityRate || 0.03));
    return { base: base, attrMul: attrMul, seniority: sen, intel: intel, charm: charm,
      gross: Math.round(base * attrMul * sen), years: years, level: level };
  }
  function pickFrom(state, list, fallback) {
    if (!list || !list.length) return fallback || '';
    return list[randInt(state, 0, list.length - 1)];
  }
  function jobLevels() { return careerCfg().levels || ['普通岗','技术岗','管理岗','高管']; }
  function levelUp(level, n) {
    var L = jobLevels(), i = L.indexOf(level);
    if (i === -1) i = 0;
    return L[Math.max(0, Math.min(L.length - 1, i + (n || 0)))];
  }
  function pickCompany(state) { return pickFrom(state, careerCfg().companies, '本地企业'); }
  function pickPosition(state, level) {
    var C = careerCfg();
    return pickFrom(state, C.positions && C.positions[level], level || '职员');
  }
  function pushCareerLog(state, o) {
    var isSalary = o.sysType === 'salary' || o.sysType === 'pension';
    var entry = {
      age: o.age, eventId: o.eventId, seed: null, stage: '职业', sys: true, sysType: o.sysType,
      eventTitle: o.eventTitle, optionId: o.sysType, optionLabel: o.optionLabel || o.eventTitle,
      tag: '职业', seedTag: '职业', check: null, text: o.text,
      delta: o.delta || {}, attrDelta: {}, newTags: o.newTags || [], flagsAdded: o.flagsAdded || [],
      flagsRemoved: o.flagsRemoved || [], rescues: [], jobChange: o.jobChange || null,
      jobStatusBefore: o.jobStatusBefore, jobStatusAfter: o.jobStatusAfter
    };
    if (isSalary) entry.salary = o.salary || null;
    state.history.push(entry);
    return entry;
  }
  function retireJob(state, reason) {
    var j = ensureJob(state), C = careerCfg();
    var last = j.salary || j.lastSalary || calcSalary(state, j.level || '普通岗', j.years || 0);
    var pension = Math.max(C.minPension || 12000, Math.round(last * (C.pensionRate || 0.35)));
    if (last > 0) pension = Math.min(pension, Math.max(1, Math.round(last * 0.9) - 1));
    j.lastSalary = last; j.lastCompany = j.company || j.lastCompany;
    j.lastPosition = j.position || j.lastPosition; j.lastLevel = j.level || j.lastLevel;
    j.status = JOB_STATUS.RETIRED; j.salary = 0; j.pension = pension; j.coolingUntil = 0;
    return { before: j.lastCompany, lastSalary: last, pension: pension, reason: reason || '退休' };
  }
  function applyJobChange(state, spec) {
    var j = ensureJob(state);
    if (!spec) return null;
    if (typeof spec === 'string') spec = { action: spec };
    var act = spec.action, before = j.status;
    if (act === 'hire') {
      if (j.status === JOB_STATUS.EMPLOYED && !spec.force) return null;
      var level = (careerCfg().baseByLevel && careerCfg().baseByLevel[spec.level] != null) ? spec.level : '普通岗';
      var company = spec.company || pickCompany(state);
      var position = spec.position || pickPosition(state, level);
      j.status = JOB_STATUS.EMPLOYED; j.company = company; j.position = position; j.level = level;
      j.hireYear = state.age; j.years = 0; j.salary = calcSalary(state, level, 0);
      j.coolingUntil = 0; j.pension = 0; j.retireAt = careerCfg().retireAge || 60;
      return { type: '入职', action: 'hire', from: before, to: JOB_STATUS.EMPLOYED, company: company,
        position: position, level: level, salary: j.salary, tags: ['入职'],
        label: '入职 · ' + company + ' · ' + level + '（' + position + '）· 年薪 ' + fmtWan(j.salary) };
    }
    if (act === 'jump') {
      // 跳槽成功：新公司、新职位/职位等级、入职年份与在职年数重新计算，年薪按公式重算
      var newLevel = (careerCfg().baseByLevel && careerCfg().baseByLevel[spec.level] != null)
        ? spec.level : levelUp(j.level || '普通岗', spec.bump || 0);
      var nc = spec.company || pickCompany(state);
      var np = spec.position || pickPosition(state, newLevel);
      var oldCompany = j.company;
      j.status = JOB_STATUS.EMPLOYED; j.company = nc; j.position = np; j.level = newLevel;
      j.hireYear = state.age; j.years = 0; j.salary = calcSalary(state, newLevel, 0);
      j.coolingUntil = 0; j.pension = 0; j.retireAt = careerCfg().retireAge || 60;
      return { type: '跳槽', action: 'jump', from: before, to: JOB_STATUS.EMPLOYED, fromCompany: oldCompany,
        company: nc, position: np, level: newLevel, salary: j.salary, tags: ['跳槽'],
        label: '跳槽成功 · ' + (oldCompany || '原公司') + ' → ' + nc + ' · ' + newLevel + '（' + np + '）· 年薪 ' + fmtWan(j.salary) };
    }
    if (act === 'promote') {
      if (j.status !== JOB_STATUS.EMPLOYED) return null;
      var oldLevel = j.level || '普通岗';
      j.level = spec.level && careerCfg().baseByLevel[spec.level] != null ? spec.level : levelUp(oldLevel, 1);
      if (spec.position) j.position = spec.position;
      else if (j.level !== oldLevel || !j.position) j.position = pickPosition(state, j.level);
      j.salary = calcSalary(state, j.level, j.years || 0);
      return { type: '升职', action: 'promote', from: oldLevel, to: j.level, company: j.company,
        position: j.position, level: j.level, salary: j.salary, tags: ['升职'],
        label: '升职 · ' + oldLevel + ' → ' + j.level + '（' + j.position + '）· 年薪调整为 ' + fmtWan(j.salary) };
    }
    if (act === 'leave') {
      if (j.status !== JOB_STATUS.EMPLOYED) return null;
      j.lastCompany = j.company; j.lastPosition = j.position; j.lastLevel = j.level;
      j.lastSalary = j.salary || calcSalary(state, j.level || '普通岗', j.years || 0);
      j.status = JOB_STATUS.COOLING;
      j.coolingUntil = state.age + (careerCfg().coolingYears || 2);
      j.company = ''; j.position = ''; j.level = ''; j.years = 0; j.salary = 0; j.pension = 0;
      return { type: '离职', action: 'leave', reason: spec.reason || '主动离职', from: '在职',
        to: JOB_STATUS.COOLING, coolingUntil: j.coolingUntil, lastCompany: j.lastCompany, tags: ['离职'],
        label: '主动离职 · 离开' + j.lastCompany + ' · 进入离职冷静期（至 ' + j.coolingUntil + ' 岁，暂不发工资）' };
    }
    if (act === 'fire') {
      if (j.status !== JOB_STATUS.EMPLOYED) return null;
      var reason = spec.reason || '被公司辞退';
      var cause = spec.cause || 'layoff';
      var C = careerCfg();
      j.lastCompany = j.company; j.lastPosition = j.position; j.lastLevel = j.level;
      j.lastSalary = j.salary || calcSalary(state, j.level || '普通岗', j.years || 0);
      j.status = JOB_STATUS.UNEMPLOYED; j.company = ''; j.position = ''; j.level = '';
      j.hireYear = 0; j.years = 0; j.salary = 0; j.coolingUntil = 0; j.pension = 0;
      var moodLoss = C.fireMoodLoss != null ? C.fireMoodLoss : 6;
      var cost = C.fireCost != null ? C.fireCost : 1500;
      state.res.mood = clamp((state.res.mood || 0) - moodLoss, 0, 100);
      state.res.money = (state.res.money || 0) - cost;
      state.tags['被离职'] = (state.tags['被离职'] || 0) + 1;
      return { type: '被离职', action: 'fire', cause: cause, reason: reason, from: '在职', to: JOB_STATUS.UNEMPLOYED,
        lastCompany: j.lastCompany, moodLoss: moodLoss, cost: cost, tags: ['被离职', '离职'],
        label: '被离职 · ' + reason + '（' + j.lastCompany + '，心情-' + moodLoss +
          '，空窗支出 ' + fmtYuan(cost) + '，进入无业并提高求职/负债事件权重）' };
    }
    if (act === 'retire') {
      if (j.status !== JOB_STATUS.EMPLOYED) return null;
      var r = retireJob(state, spec.reason || '办理退休');
      // 状态切换写入主事件日志条目的 jobChange，不重复生成独立系统条目
      return { type: '退休', action: 'retire', from: '在职', to: JOB_STATUS.RETIRED,
        company: r.before, lastSalary: r.lastSalary, pension: r.pension, tags: ['退休'],
        label: '退休 · 停发工资，改领养老金 ' + fmtWan(r.pension) + '/年' };
    }
    if (act === 'delay_retire') {
      if (j.status !== JOB_STATUS.EMPLOYED) return null;
      var C2 = careerCfg();
      var maxAt = C2.maxRetireAge || 63;
      j.retireAt = Math.min(maxAt, state.age + (spec.years || 2));
      return { type: '延迟退休', action: 'delay_retire', from: state.age, to: j.retireAt, tags: ['延迟退休'],
        label: '延迟退休 · 退休年龄调整为 ' + j.retireAt + ' 岁' };
    }
    return null;
  }
  // 年初状态维护：离职冷静期到期转无业；达到退休年龄且仍在职则自动退休（写日志）
  function tickJobYearStart(state) {
    var j = ensureJob(state);
    if (j.status === JOB_STATUS.COOLING && state.age >= (j.coolingUntil || 0)) {
      j.status = JOB_STATUS.UNEMPLOYED; j.coolingUntil = 0;
      pushCareerLog(state, {
        age: state.age, sysType: 'cool_end', eventId: 'sys_coolend_' + state.age,
        eventTitle: '离职冷静期结束', optionLabel: '恢复求职',
        text: '离职冷静期已满，你重新回到无业状态；求职与入职类事件权重提高。',
        jobStatusBefore: '离职冷静期', jobStatusAfter: '无业'
      });
    }
  }
  function settleRetirement(state) {
    var j = ensureJob(state);
    if (j.status === JOB_STATUS.EMPLOYED && state.age >= (j.retireAt || careerCfg().retireAge || 60)) {
      var r = retireJob(state, '到龄退休');
      pushCareerLog(state, {
        age: state.age, sysType: 'retire', eventId: 'sys_retire_' + state.age,
        eventTitle: '到龄退休', optionLabel: '退休',
        text: '到龄退休：在 ' + (r.before || '原单位') + ' 工作至 ' + state.age + ' 岁，办理退休手续；停发工资，改按养老金 '
          + fmtYuan(r.pension) + '/年结算（低于在职年薪 ' + fmtYuan(r.lastSalary) + '）。',
        jobStatusBefore: '在职', jobStatusAfter: '退休'
      });
      return true;
    }
    return false;
  }
  // 年度工资/养老金结算：唯一固定结算位，在 advance() 中每年调用一次
  function settleSalary(state) {
    var j = ensureJob(state), C = careerCfg();
    if (!Array.isArray(state.jobLedger)) state.jobLedger = [];
    var age = state.age, ledger = { age: age, status: j.status, paid: false, kind: 'none', gross: 0, net: 0 };
    function pay(kind, gross, sysType, eventId, eventTitle, extraText) {
      var net = gross, deduct = 0, dueInterest = 0, paidInterest = 0, paidCollection = 0;
      if ((state.res.money || 0) < 0) {
        // 负债状态：工资先扣当期利息与催收费用，剩余才进账
        dueInterest = Math.min(800, Math.max(20, Math.round(Math.abs(state.res.money) * 0.03)));
        var dueCollection = Math.min(800, (C.debtCollectMin != null ? C.debtCollectMin : 200) +
          Math.round(Math.abs(state.res.money) * (C.debtCollectRate != null ? C.debtCollectRate : 0.01)));
        deduct = Math.min(gross, dueInterest + dueCollection);
        paidInterest = Math.min(deduct, dueInterest);
        paidCollection = deduct - paidInterest;
        net = gross - deduct;
        state.salaryDebtPrepaid = { age: age, dueInterest: dueInterest, paidInterest: paidInterest, paidCollection: paidCollection };
      }
      state.res.money = (state.res.money || 0) + net;
      var s = extraText || {};
      var detail = '基础工资 ' + fmtYuan(s.base) + '（' + (s.level || '') + '）× 能力系数 ' + s.attrMul.toFixed(2) +
        '（智力 ' + s.intel + '×' + ((C.attrWeight && C.attrWeight.intel) || 0.03) + ' + 魅力 ' + s.charm + '×' +
        ((C.attrWeight && C.attrWeight.charm) || 0.02) + '）× 工龄系数 ' + s.seniority.toFixed(2) +
        '（在职第 ' + s.years + ' 年，每年+0.03，封顶2.0）';
      var text = (sysType === 'salary' ? '工资结算：' : '养老金结算：') + fmtYuan(gross) +
        (deduct > 0
          ? '，负债中先扣利息 ' + fmtYuan(paidInterest) + (paidCollection ? '、催收 ' + fmtYuan(paidCollection) : '') +
            '，实发 ' + fmtYuan(net) + '。计算依据：' + detail + '。'
          : ' 已到账。计算依据：' + detail + '。');
      if (sysType === 'pension') text = '养老金结算：' + fmtYuan(gross) +
        (deduct > 0 ? '，先扣利息 ' + fmtYuan(paidInterest) + (paidCollection ? '、催收 ' + fmtYuan(paidCollection) : '') +
          '，实发 ' + fmtYuan(net) : ' 已到账') + '（退休人员按原年薪的 ' +
        Math.round((C.pensionRate || 0.35) * 100) + '% 计发，低于在职工资）。';
      pushCareerLog(state, {
        age: age, sysType: sysType, eventId: eventId, eventTitle: eventTitle,
        optionLabel: sysType === 'salary' ? ('在职 · ' + j.company + ' · ' + j.level) : '退休 · 养老金',
        text: text, delta: { money: net }, jobStatusBefore: j.status, jobStatusAfter: j.status,
        salary: { gross: gross, net: net, deduct: deduct, paidInterest: paidInterest,
          paidCollection: paidCollection, dueInterest: dueInterest, base: s.base,
          attrMul: s.attrMul, seniority: s.seniority, years: s.years, level: s.level || '',
          company: j.company || j.lastCompany || '' }
      });
      return { net: net, gross: gross, deduct: deduct, paidInterest: paidInterest, paidCollection: paidCollection };
    }
    if (j.status === JOB_STATUS.EMPLOYED) {
      j.years = (j.years || 0) + 1; // 在职年数每年 +1
      var d = salaryDetail(state, j.level || '普通岗', j.years);
      j.salary = d.gross;
      var res = pay('salary', d.gross, 'salary', 'sys_salary_' + age, '年度工资结算', d);
      ledger = { age: age, status: j.status, paid: true, kind: 'salary', gross: d.gross, net: res.net,
        deduct: res.deduct, years: j.years, level: j.level };
    } else if (j.status === JOB_STATUS.RETIRED) {
      if (j.pension > 0) {
        // 养老金按退休时核定的年额发放；额度本身不随在职年数增长
        var pension = j.pension;
        var res2 = pay('pension', pension, 'pension', 'sys_pension_' + age, '养老金结算', {
          base: pension, level: '养老金', attrMul: 1, seniority: 1, intel: 0, charm: 0, years: 0
        });
        ledger = { age: age, status: j.status, paid: true, kind: 'pension', gross: pension, net: res2.net };
      }
    }
    state.jobLedger.push(ledger);
    return ledger;
  }
  function eventWeight(state, ev) {
    var w = ev.weight || 1;
    (ev.boost || []).forEach(function (b) {
      if (testCond(b.cond, state)) w += (b.weight || 0);
    });
    if (!state.legacyPool && ev.seed) {
      var m = talentMods(state);
      var stage = ev.stage || stageOf(state.age);
      (ev.tags || []).forEach(function (tg) {
        w += (m.weightBoost.tags[tg] || 0) - (m.weightPenalty.tags[tg] || 0);
      });
      w += (m.weightBoost.stages[stage] || 0) - (m.weightPenalty.stages[stage] || 0);
      // 属性与当前资源影响事件池
      if ((ev.tags || []).indexOf('学习') !== -1 && state.attr.intel >= 7) w += 2;
      if ((ev.tags || []).indexOf('体质') !== -1 && state.attr.body >= 7) w += 2;
      if ((ev.tags || []).indexOf('社交') !== -1 && state.attr.charm >= 7) w += 2;
      if ((ev.tags || []).indexOf('理财') !== -1 && state.res.money >= 10000) w += 3;
      if ((ev.tags || []).indexOf('健康') !== -1 && state.res.health <= 40) w += 4;
      if ((ev.tags || []).indexOf('压力') !== -1 && state.res.mood <= 40) w += 3;
      if ((ev.tags || []).indexOf('风险') !== -1 && state.res.money <= 0) w += 2;
      if (m.rareEventBoost && ['青年','中年','老年'].indexOf(stage) !== -1 && (ev.tags || []).indexOf('机会') !== -1) w += m.rareEventBoost;
      if (m.curseWeightBoost && ev.tags && ev.tags.indexOf('风险') !== -1) w += m.curseWeightBoost;
      // 已婚状态影响后续事件权重（家庭/关系/子女类更易出现），但不触发结局
      var married = isMarried(state);
      if (married && ev.tags) {
        if (ev.tags.indexOf('家庭') !== -1 || ev.tags.indexOf('关系') !== -1) w += 3;
        if (ev.tags.indexOf('生育') !== -1 || ev.tags.indexOf('房贷') !== -1) w += 3;
        if (ev.tags.indexOf('独处') !== -1) w -= 1;
        // 有子女后优先进入育儿/孩子教育类事件；无子女时提高生育类事件权重
        if (state.tags['有子女'] > 0 && ev.require && ev.require.tag === '有子女') w += 10;
        if (!(state.tags['有子女'] > 0) && (ev.tags.indexOf('生育') !== -1 || /孩子|生育|备孕/.test(ev.title || ''))) w += 6;
        // 已婚且到青年后期/中年以后：诱惑、出轨、坦白、被发现、离婚事件进入池并加权
        if (state.age >= 26 && ['出轨','婚外情','诱惑','坦白','离婚','婚姻'].some(function (t) {
          return ev.tags.indexOf(t) !== -1;
        })) w += 5;
      }
      // 未婚适婚年龄：结婚/婚礼事件优先于单纯催婚，避免用户被催婚却迟迟没有结婚路径
      if (!married && state.age >= 23 && state.age <= 34) {
        if (/结婚|婚礼|领证|登记/.test(ev.title || '')) w += 8;
        else if (/相亲|催婚|说媒|介绍对象|征婚/.test(ev.title || '')) w += 2;
      }
      // 负债状态：负债惩罚事件按负债年限明显加权
      if (isInDebt(state) && ev.requiresDebt) w += 7 + Math.min(10, state.debtYears || 0);
      // 职业状态权重：在职提高职场事件、降低求职；无业/冷静期提高求职与负债事件、降低职场事件
      var jst = ensureJob(state).status;
      if (jst === '在职') {
        if (ev.requiresEmployed || ev.jobTag === 'work' || ev.jobTag === 'jump' || ev.jobTag === 'layoff' || ev.jobTag === 'retire') w += 4;
        if (ev.requiresSeeking) w -= 20;
      } else if (jst === '无业' || jst === '离职冷静期') {
        if (ev.requiresSeeking || ev.jobTag === 'seek') w += (jst === '离职冷静期' ? 9 : 6);
        if (isInDebt(state)) w += 2;
        if (ev.requiresEmployed) w -= 20;
      } else if (jst === '退休') {
        if (ev.requiresEmployed) w -= 20;
        if (ev.requiresRetired) w += 2;
      }
      w += activeChainBoosts(state, ev).bonus;
    }
    return Math.max(0.2, w);
  }
  function seenEventIds(state) {
    var seen = {};
    (state.history || []).forEach(function (h) { if (h && h.eventId) seen[h.eventId] = true; });
    return seen;
  }
  /* ---------- 负债惩罚事件池（按年强制触发） ---------- */
  var DEBT_TYPES = [
    { key: 'interest', title: '利息滚进账单', tags: ['利息', '催收'],
      text: '还款日刚过，新一期账单又跳出来：利息、违约金和各色服务费层层叠上去，数字比上个月更沉。手机屏幕的光映在脸上，你算了三遍，越算越清楚——只还最低额度，这笔账永远追不上你。',
      options: [
        { id: 'a', label: '先挤出钱把本期利息还上', tag: '财富', seedTag: '财富', tags: ['财富', '信用'],
          success: { text: '你把能省的都省下来，先把利息填平，账单没有再往上滚。', money: 2200, mood: -3, tags: ['财富', '信用'] } },
        { id: 'b', label: '只还最低额度，先缓一口气', tag: '稳妥', seedTag: '稳妥', tags: ['稳妥', '压力'],
          success: { text: '当期勉强过关，可循环利息又悄悄并进了下一期，窟窿一点没小。', money: 400, mood: -2, tags: ['压力', '负债'] } },
        { id: 'c', label: '把头埋进沙子里，先不管', tag: '怠惰', seedTag: '怠惰', tags: ['怠惰', '风险'],
          success: { text: '你关掉提醒，账单却一夜之间多出一大截罚息，数字更刺眼了。', money: -2200, mood: -4, rel: -1, tags: ['负债', '风险'] } }
      ] },
    { key: 'collect', title: '催收电话响个不停', tags: ['催收', '压力'],
      text: '陌生号码一个接一个打进来，语气从提醒变成警告。对方把你的姓名、欠款和住址念得清清楚楚，还说下一步会联系你的亲友。你握着手机站在走廊里，连呼吸都放轻了。',
      options: [
        { id: 'a', label: '四处周转先还上一笔', tag: '财富', seedTag: '财富', tags: ['财富', '压力'],
          success: { text: '你东拼西凑堵上一笔，催收声小了些，人却像被抽掉一层力气。', money: 1800, mood: -3, rel: -2, tags: ['压力', '信用'] } },
        { id: 'b', label: '接电话说明情况，协商延期', tag: '稳妥', seedTag: '稳妥', tags: ['稳妥', '沟通'],
          success: { text: '你把难处一五一十说清，对方答应给几天缓冲，语气也缓了下来。', money: 300, mood: -2, fame: 1, tags: ['沟通', '规则'] } },
        { id: 'c', label: '拉黑号码，装作没看见', tag: '怠惰', seedTag: '怠惰', tags: ['怠惰', '风险'],
          success: { text: '世界清静了半天，亲友却陆续接到电话，你的脸一下子烧了起来。', money: -1800, mood: -5, rel: -5, fame: -2, tags: ['负债', '风险'] } }
      ] },
    { key: 'credit', title: '信用记录亮起红灯', tags: ['信用', '规则'],
      text: '查征信的页面转了很久，终于跳出一条逾期记录。那行小字安静地躺在屏幕上，却像一块石头压在胸口：往后想贷款、租房、办卡，都会有人先看见它。',
      options: [
        { id: 'a', label: '主动联系机构，设定还款计划', tag: '稳妥', seedTag: '稳妥', tags: ['稳妥', '信用'],
          success: { text: '你把还款日设了三道提醒，先按计划还上一笔，记录不再继续恶化。', money: 1200, mood: -2, tags: ['信用', '规则'] } },
        { id: 'b', label: '以卡养卡，先保住表面', tag: '冒险', seedTag: '冒险', tags: ['冒险', '风险'],
          success: { text: '新卡填了旧卡的洞，额度越刷越满，手续费又悄悄多出一截。', money: -1800, mood: -3, tags: ['风险', '负债'] } },
        { id: 'c', label: '认下逾期，先保住眼前生活', tag: '躺平', seedTag: '躺平', tags: ['躺平', '压力'],
          success: { text: '你不再拆东墙补西墙，只是那行记录要跟着你好一阵子。', money: 300, mood: -2, tags: ['压力', '信用'] } }
      ] },
    { key: 'mood', title: '半夜被账单惊醒', tags: ['压力', '情绪'],
      text: '凌晨三点，你又一次睁眼。脑子里自动跳出那些数字：本金、利息、还款日、还差多少。窗帘缝里透进一点路灯光，你翻了个身，心口像压着一块湿透的棉被。',
      options: [
        { id: 'a', label: '逼自己睡回去，明早再算', tag: '躺平', seedTag: '躺平', tags: ['躺平', '情绪'],
          success: { text: '你数着呼吸熬到天亮，脑子昏沉，心里那笔账却一分没少。', money: -200, mood: -3, health: -1, tags: ['压力', '情绪'] } },
        { id: 'b', label: '借酒消愁，先把今晚熬过去', tag: '享乐', seedTag: '享乐', tags: ['享乐', '风险'],
          success: { text: '酒劲上来时果然什么都不想，第二天头疼欲裂，账单还躺在枕边。', money: -600, mood: -2, health: -2, tags: ['健康', '压力'] } },
        { id: 'c', label: '索性起身，把账目逐笔重算', tag: '求道', seedTag: '求道', tags: ['求道', '冷静'],
          success: { text: '台灯亮了一夜，你终于把每一笔欠款列清，心里反倒有了点底。', money: 600, mood: -2, tags: ['冷静', '规则'] } }
      ] },
    { key: 'health', title: '身体开始报警', tags: ['健康', '压力'],
      text: '连着几个月为钱发愁，你开始整夜咳嗽，爬两层楼就心慌。体检单上几个箭头朝上，医生抬头看了你一眼，说这些毛病多半是累出来、愁出来的。',
      options: [
        { id: 'a', label: '请假去医院，把检查做完', tag: '稳妥', seedTag: '稳妥', tags: ['稳妥', '健康'],
          success: { text: '检查做完开了药，医生让你少熬夜；花钱不说，心里总算踏实。', money: -1200, health: 1, mood: -2, tags: ['健康'] } },
        { id: 'b', label: '硬扛着，多接点活先把钱挣上', tag: '财富', seedTag: '财富', tags: ['财富', '冒险'],
          success: { text: '你连着加了几个夜班，钱多了一点，身体却像被掏空了一截。', money: 900, health: -4, mood: -2, tags: ['健康', '风险'] } },
        { id: 'c', label: '先去药店拿点药顶着', tag: '躺平', seedTag: '躺平', tags: ['躺平', '健康'],
          success: { text: '药吃了一盒，症状压下去些，可拖着不查终究不是长久之计。', money: -500, health: -2, mood: -1, tags: ['健康'] } }
      ] },
    { key: 'family', title: '家里为钱起了争执', tags: ['家庭', '关系'],
      text: '晚饭桌上，一提到还款日，气氛立刻沉下来。有人怪你当初不该借，有人只是低头扒饭。话越说越重，碗筷碰在一起的声音都变得刺耳。',
      options: [
        { id: 'a', label: '把账摊开，一起定还款表', tag: '沟通', seedTag: '沟通', tags: ['家庭', '沟通'],
          success: { text: '你把每笔账写在纸上，两个人一条条排，争吵慢慢变成了商量。', rel: 2, money: -300, mood: -2, tags: ['家庭', '沟通'] } },
        { id: 'b', label: '谁也不让，先吵个痛快', tag: '冒险', seedTag: '冒险', tags: ['冒险', '冲突'],
          success: { text: '旧账新账一起翻出来，屋里静得吓人，谁都不肯先低头。', rel: -7, mood: -5, tags: ['冲突', '家庭'] } },
        { id: 'c', label: '瞒着家里，继续偷偷借', tag: '怠惰', seedTag: '怠惰', tags: ['怠惰', '风险'],
          success: { text: '你躲在阳台接电话，谎言越积越厚，连自己都快记不清。', rel: -4, money: -800, mood: -4, tags: ['隐瞒', '负债'] } }
      ] },
    { key: 'limit', title: '消费被限制', tags: ['限制消费', '规则'],
      text: '付款码扫了半天没有反应，收银员抬眼看了看你，说这张卡被暂停了。你默默把东西放回货架，走出店门时，才发现连手机里的额度也只剩个位数。',
      options: [
        { id: 'a', label: '退掉非必要开销，先把日子过紧', tag: '稳妥', seedTag: '稳妥', tags: ['稳妥', '规则'],
          success: { text: '你列了一张只保留吃住行的清单，花钱的门被关小，欠款却松了一点。', money: 900, mood: -3, tags: ['规则', '信用'] } },
        { id: 'b', label: '借用亲友账号继续消费', tag: '冒险', seedTag: '冒险', tags: ['冒险', '风险'],
          success: { text: '东西是买到了，人情账单却悄悄记在心里，见面都多了几分尴尬。', money: -1000, rel: -4, mood: -2, tags: ['风险', '关系'] } },
        { id: 'c', label: '能省则省，先保住吃饭', tag: '躺平', seedTag: '躺平', tags: ['躺平', '压力'],
          success: { text: '外卖停了，馆子不去了，日子紧巴巴，桌上的饭菜倒也没断。', money: 300, mood: -1, tags: ['压力'] } }
      ] },
    { key: 'legal', title: '传票送到手上', tags: ['法律', '风险'],
      text: '快递员递来一个牛皮纸信封，打开的瞬间，你看见了法院的印章。起诉状上写明了欠款金额和开庭日期。窗外的车流照旧，你却觉得整个屋子都安静下来。',
      options: [
        { id: 'a', label: '去法律援助中心咨询', tag: '求道', seedTag: '求道', tags: ['求道', '法律'],
          success: { text: '律师帮你逐条核对，指出有一笔费用算重了，你心里有了底。', money: -600, fame: 1, mood: -2, tags: ['法律', '规则'] } },
        { id: 'b', label: '按时应诉，争取调解分期', tag: '稳妥', seedTag: '稳妥', tags: ['稳妥', '法律'],
          success: { text: '你在调解书上签了字，利息减免了一部分，还款终于有了期限。', money: 1200, mood: -3, tags: ['法律', '信用'] } },
        { id: 'c', label: '拒收传票，不去出庭', tag: '怠惰', seedTag: '怠惰', tags: ['怠惰', '风险'],
          success: { text: '缺席审理之后，罚息和迟延履行金一并压下来，数字更吓人了。', money: -2400, fame: -4, mood: -4, tags: ['法律', '风险'] } }
      ] },
    { key: 'reloan', title: '又有人劝你以贷养贷', tags: ['负债', '风险'],
      text: '手机里弹出一条广告，说凭身份证就能借，到账快、门槛低。你盯着那行字看了很久，心里清楚这是拆东墙补西墙，可眼前的窟窿又实在绕不过去。',
      options: [
        { id: 'a', label: '拒绝再借，列出总欠款', tag: '求道', seedTag: '求道', tags: ['求道', '规则'],
          success: { text: '你把所有欠款写在同一张纸上，虽然总数吓人，却终于不再自欺。', money: 800, mood: -2, tags: ['规则', '信用'] } },
        { id: 'b', label: '再借一笔，先把这期填上', tag: '冒险', seedTag: '冒险', tags: ['冒险', '风险'],
          success: { text: '新账一到就把旧账盖住，月供又叠了一层，夜里心慌得更厉害。', money: -2200, mood: -4, health: -2, tags: ['负债', '风险'] } },
        { id: 'c', label: '向家人开口周转', tag: '关系', seedTag: '关系', tags: ['关系', '家庭'],
          success: { text: '电话那头的沉默让你难堪，但钱还是转了过来，人情也记下了。', money: 1500, rel: -3, mood: -3, tags: ['关系', '家庭'] } }
      ] },
    { key: 'asset', title: '值钱的东西挂上二手', tags: ['负债', '财富'],
      text: '你翻出柜子里的旧物件：一台相机、几件金饰、还有结婚时买的表。擦干净摆在一起，每一件都还能卖点钱。手机里的二手平台已经打开，光标停在发布键上。',
      options: [
        { id: 'a', label: '卖掉闲置物品先还债', tag: '财富', seedTag: '财富', tags: ['财富', '信用'],
          success: { text: '东西一件件打包寄出，钱到账那天，欠款终于往下掉了一块。', money: 1800, mood: -2, tags: ['财富', '信用'] } },
        { id: 'b', label: '抵押贵重物件周转', tag: '稳妥', seedTag: '稳妥', tags: ['稳妥', '风险'],
          success: { text: '东西暂时留在了别人柜子里，你拿到一笔周转钱，也记着赎回的期限。', money: 1200, mood: -3, tags: ['风险', '财富'] } },
        { id: 'c', label: '舍不得，继续硬撑', tag: '躺平', seedTag: '躺平', tags: ['躺平', '压力'],
          success: { text: '东西都还在原处，可下个月的账单也一分没少地等着你。', money: -900, mood: -4, tags: ['压力', '负债'] } }
      ] },
    { key: 'relatives', title: '亲戚朋友上门催债', tags: ['亲友催债', '关系'],
      text: '门铃响的时候你就知道是谁。几个亲戚坐在客厅里，脸上都带着为难和不满，有人拿出当初的转账记录，有人只是叹气。茶杯没人动，话却一句比一句重。',
      options: [
        { id: 'a', label: '一家家解释，先还一部分', tag: '沟通', seedTag: '沟通', tags: ['关系', '沟通'],
          success: { text: '你把难处说清，先转过去一点钱，气氛虽僵，总算没撕破脸。', money: 1200, rel: -1, mood: -3, tags: ['关系', '压力'] } },
        { id: 'b', label: '写下欠条，约定期限', tag: '稳妥', seedTag: '稳妥', tags: ['稳妥', '债务'],
          success: { text: '白纸黑字写清金额和日期，亲戚们收起纸条，脸色缓了些。', money: 200, rel: 1, mood: -2, tags: ['债务', '关系'] } },
        { id: 'c', label: '闭门不见，随他们说去', tag: '怠惰', seedTag: '怠惰', tags: ['怠惰', '关系'],
          success: { text: '你在屋里装作没人，门外的话越来越难听，人情也就散了大半。', rel: -6, money: -300, mood: -4, tags: ['关系', '负债'] } }
      ] }
  ];
  function buildDebtEvent(state, key, seq, ageForTitle) {
    var t = DEBT_TYPES[0];
    for (var i = 0; i < DEBT_TYPES.length; i++) if (DEBT_TYPES[i].key === key) { t = DEBT_TYPES[i]; break; }
    var age = ageForTitle != null ? Number(ageForTitle) : state.age;
    return {
      id: 'debt_' + t.key + '_' + age + '_' + seq, seed: null, stage: '负债', title: t.title + '（' + age + '岁）',
      minAge: 0, maxAge: Math.max(85, D.maxAge || 85), weight: 8,
      tags: ['负债', '惩罚'].concat(t.tags || []),
      requiresMarried: false, requiresSingle: false, requiresDebt: true, requiresNoDebt: false, require: null,
      text: t.text,
      options: t.options.map(function (o) {
        return { id: o.id, label: o.label, tag: o.tag, seedTag: o.seedTag, tags: o.tags.slice(), check: null, success: o.success };
      })
    };
  }
  function nextDebtFallback(state) {
    var seq = (state.debtFallbackSeq || 0) + 1;
    state.debtFallbackSeq = seq;
    var t = DEBT_TYPES[(seq - 1) % DEBT_TYPES.length];
    return buildDebtEvent(state, t.key, seq, state.age);
  }
  function debtEventFromId(state, id) {
    var m = /^debt_([a-z]+)_(\d+)_(\d+)$/.exec(String(id));
    if (!m) return null;
    return buildDebtEvent(state, m[1], Number(m[3]), Number(m[2]));
  }
  function pickEvent(state) {
    // 同一局同一事件最多出现一次；顺序硬过滤：年龄 -> 婚姻 -> 负债 -> 职业状态 -> 额外条件 -> 加权随机
    var seen = seenEventIds(state);
    function hardOk(ev) {
      return !seen[ev.id] && ageAllowed(ev, state.age) && marriageAllowed(ev, state) &&
        debtAllowed(ev, state) && jobAllowed(ev, state);
    }
    var pool = eventPool(state).filter(function (ev) { return hardOk(ev) && testCond(ev.require, state); });
    if (!pool.length) {
      pool = eventPool(state).filter(function (ev) { return hardOk(ev) && !ev.require; });
    }
    if (isInDebt(state)) {
      // 负债期间每年必定触发负债惩罚事件池；种子池用完后由当年唯一的动态惩罚事件接续
      var debtPool = pool.filter(function (ev) { return ev.requiresDebt; });
      if (debtPool.length) {
        return weightedPick(state, debtPool.map(function (ev) {
          return { value: ev, weight: eventWeight(state, ev) + Math.min(12, state.debtYears || 0) };
        }));
      }
      return nextDebtFallback(state);
    }
    if (!pool.length) return fallbackEvent(state);
    return weightedPick(state, pool.map(function (ev) {
      return { value: ev, weight: eventWeight(state, ev) };
    }));
  }
  function getEvent(state) {
    var seen = seenEventIds(state);
    var ev = findEventById(state, state.currentEventId);
    if (!ev || seen[state.currentEventId] || !ageAllowed(ev, state.age) || !jobAllowed(ev, state)) {
      ev = pickEvent(state);
      state.currentEventId = ev.id;
    }
    var opts = (ev.options || []).filter(function (o) { return testCond(o.showIf, state); })
      .map(function (o, idx) { return { o: o, idx: idx, p: o.priority || 0 }; })
      .sort(function (a, b) { return b.p - a.p || a.idx - b.idx; })
      .slice(0, 3).map(function (x) { return x.o; });
    if (opts.length < 2) {
      opts.push({
        id: 'drift', label: '不额外折腾，顺着日子往下走', tag: '躺平', seedTag: '躺平', tags: ['躺平'],
        check: null,
        success: { text: '这一年没什么大风大浪，日子平静地翻过了一页。', mood: 3, health: 1, tags: ['躺平'] }
      });
    }
    var title = pickVariant(ev.titleBy, state, ev.name || ev.title);
    var text = pickVariant(ev.textBy, state, ev.defaultText || ev.text);
    // 因果链进度真实改写事件文本（除权重外再给一层动态回响），且不改数据表正文
    var chainInfo = activeChainBoosts(state, ev);
    if (chainInfo.sources.length && !state.legacyPool) {
      text += '\n【因果回响·' + chainInfo.sources[0].split(' +')[0] + '】此前的选择让这段旧事重新找上了你。';
    }
    var hints = buildHints(state, ev, opts);
    return {
      id: ev.id, seed: ev.seed || null, stage: ev.stage || stageOf(state.age),
      minAge: ev.minAge, maxAge: ev.maxAge,
      requiresMarried: !!ev.requiresMarried, requiresSingle: !!ev.requiresSingle,
      requiresDebt: !!ev.requiresDebt, requiresNoDebt: !!ev.requiresNoDebt,
      requiresEmployed: !!ev.requiresEmployed, requiresSeeking: !!ev.requiresSeeking,
      requiresRetired: !!ev.requiresRetired, jobTag: ev.jobTag || '',
      title: title, text: text, tags: ev.tags || [], options: opts,
      hints: hints, weights: ev.seed ? opts.map(function (o) { return optionOdds(state, o, ev); }) : null
    };
  }

  /* ---------- 天赋信息类效果：真实影响界面与日志 ---------- */
  function optionOdds(state, opt, ev) {
    var m = talentMods(state);
    if (!opt.check) return null;
    var bonus = talentCheckBonus(state, opt.check.attr, opt.tag);
    var need = Math.max(1, Math.min(20, opt.check.dc - state.attr[opt.check.attr] - bonus));
    var pct = Math.round(clamp((21 - need) / 20, 0.05, 0.98) * 100);
    return { pct: pct, bonus: bonus, attrName: ATTR_NAMES[opt.check.attr] || opt.check.attr };
  }
  function buildHints(state, ev, opts) {
    var m = talentMods(state);
    var hints = [];
    if (m.showOdds) {
      opts.forEach(function (o) {
        var od = optionOdds(state, o, ev);
        if (od) hints.push({ type: 'odds', text: o.label + '：成功率约 ' + od.pct + '%（' + od.attrName + '修正 ' + (od.bonus >= 0 ? '+' : '') + od.bonus + '）' });
      });
    }
    if (m.hiddenHint) hints.push({ type: 'hidden', text: '直觉：这次选择的背后，似乎还藏着一条没写明的线索。' });
    if (m.resultTone) {
      var best = Math.max.apply(null, opts.map(function (o) {
        var od = optionOdds(state, o, ev); return od ? od.pct : 65;
      }));
      hints.push({ type: 'tone', text: '剧本倾向：' + (best >= 70 ? '好' : best >= 50 ? '未知' : '坏') });
    }
    if (m.showConditions) {
      var c = activeChainBoosts(state, ev);
      hints.push({ type: 'cond', text: '隐藏条件：' + (c.sources.length ? c.sources.join('、') : '本年无因果链加权') + '；阶段权重受属性与资源影响。' });
    }
    if (m.warning && (state.used.warningStage || '') !== stageOf(state.age)) {
      var risky = opts.some(function (o) { return o.check && o.check.dc >= 11; });
      if (risky) {
        hints.push({ type: 'warn', text: '危机直觉：这一年暗含风险，失败代价可能偏重（只提示，不免除伤害）。' });
        state.used.warningStage = stageOf(state.age);
      }
    }
    if (m.trendHint > 0 && (state.used.trendAge || -9) <= state.age - 2) {
      var topTag = (ev.tags || [])[0];
      hints.push({ type: 'trend', text: '重生记忆：未来两三年，「' + (topTag || '抉择') + '」方向的际遇会更密集。' });
      state.used.trendAge = state.age;
      state.used.trendHintLeft = (state.used.trendHintLeft == null ? m.trendHint : state.used.trendHintLeft) - 1;
    }
    if (m.nextTrend) {
      var nextTags = {};
      CHAINS.forEach(function (ch) {
        if (chainProgress(state, ch) > 0) {
          var nt = ch.steps[Math.min(chainProgress(state, ch), ch.steps.length - 1)].tag;
          nextTags[nt] = (nextTags[nt] || 0) + 1;
        }
      });
      var keys = Object.keys(nextTags).sort(function (a, b) { return nextTags[b] - nextTags[a]; });
      hints.push({ type: 'next', text: '事件预感：明年可能出现「' + (keys[0] || ev.tags[0] || '变化') + '」相关的趋势，但结果仍未定。' });
    }
    if (state.res.money < 0) {
      hints.push({ type: 'warn', text: '负债中：每年结算利息、催收压力、信用下降、心情与健康损耗、家庭矛盾；还清后解除并逐步修复信用。' });
      var lastDebt = (state.debtHistory || []).slice(-1)[0];
      if (lastDebt && lastDebt.age === state.age) hints.push({ type: 'warn', text: lastDebt.text });
    }
    return hints;
  }

  /* ---------- 检定与结算（保持年度循环骨架） ---------- */
  function performCheck(state, check, optTag, evTags) {
    if (!check) return null;
    var m = talentMods(state);
    var roll = randInt(state, 1, 10);
    var stat = state.attr[check.attr] || 1;
    var bonus = talentCheckBonus(state, check.attr, optTag);
    // 复盘大师：同类失败后下次同类检定 +2
    var review = 0;
    var key = optTag || (evTags && evTags[0]) || check.attr;
    if (m.reviewBonus && state.reviewFailures[key]) review = m.reviewBonus;
    var total = roll + stat + bonus + review;
    var dc = check.dc;
    var success = total >= dc;
    var criticalFail = false, luckySave = false, avoidedCritical = false;
    if (!success && roll === 1 && m.critFailAdd && nextRand(state) < m.critFailAdd) {
      criticalFail = true;
    }
    if (!success && m.avoidCritical > 0 && (state.used.avoidCritical || 0) < m.avoidCritical
        && (state.used.avoidStage || '') !== stageOf(state.age) && (total >= dc - 4 || criticalFail)) {
      success = true;
      avoidedCritical = true;
      state.used.avoidCritical = (state.used.avoidCritical || 0) + 1;
      state.used.avoidStage = stageOf(state.age);
    }
    if (!success && m.failRescue > 0 && (state.used.failRescue || 0) < m.failRescue
        && (!m.stageMaxRescue || (state.stageRescueUsed[stageOf(state.age)] || 0) < m.stageMaxRescue)) {
      success = true;
      luckySave = true;
      state.used.failRescue = (state.used.failRescue || 0) + 1;
      if (m.stageMaxRescue) state.stageRescueUsed[stageOf(state.age)] = (state.stageRescueUsed[stageOf(state.age)] || 0) + 1;
    }
    if (!success && m.critSave > 0 && (state.used.critSave || 0) < m.critSave && (criticalFail || total <= dc - 5)) {
      success = true;
      luckySave = true;
      state.used.critSave = (state.used.critSave || 0) + 1;
      if (m.critSaveCostAttr) {
        var ks = ATTR_KEYS.slice(); var k = ks[randInt(state, 0, ks.length - 1)];
        state.attr[k] = clamp(state.attr[k] - 1, 1, 10);
      }
    }
    var odds = { pct: Math.round(clamp((21 - Math.max(1, Math.min(20, dc - stat - bonus - review))) / 20, 0.05, 0.98) * 100), bonus: bonus };
    return {
      attr: check.attr, attrName: ATTR_NAMES[check.attr] || check.attr,
      roll: roll, stat: stat, bonus: bonus + review, review: review,
      total: total, dc: dc, success: success, luckySave: luckySave,
      criticalFail: criticalFail, avoidedCritical: avoidedCritical, odds: odds
    };
  }

  function applyOutcome(state, outcome, option, isFail, check) {
    var m = talentMods(state);
    var tags = (option.tags || []).concat(outcome.tags || []);
    var gainMul = 1;
    // 过目不忘/学习机器等：学习相关收益加成
    if (tags.indexOf('学习') !== -1 && m.expGain > 1) gainMul = Math.max(gainMul, m.expGain);
    var delta = {}, attrDelta = {};
    var rescues = [];
    RES_KEYS.forEach(function (k) {
      var v = outcome[k] || 0;
      if (v > 0) {
        v = Math.round(v * gainMul * (m.gainMul[k] || 1));
        if (v === 0 && (outcome[k] || 0) > 0) v = 1;
      } else if (v < 0) {
        var baseLoss = k === 'health' ? 0.85 : 1;
        v = Math.round(v * baseLoss * (m.lossMul[k] || 1));
      }
      if (v !== 0) {
        var before = state.res[k];
        var after = k === 'money' ? before + v : clamp(before + v, 0, m.healthCap || 100);
        if (m.floorGuard[k] != null && v < 0 && before < m.floorGuard[k]) after = Math.max(after, m.floorGuard[k]);
        if (k !== 'money' && before >= m.floorGuard[k] && after < m.floorGuard[k]) after = m.floorGuard[k];
        delta[k] = after - before;
        state.res[k] = after;
      }
    });
    if (outcome.attrs) {
      Object.keys(outcome.attrs).forEach(function (k) {
        var v = outcome.attrs[k] || 0;
        if (v > 0 && gainMul > 1) v = Math.max(v, Math.round(v * gainMul));
        if (v !== 0) {
          var before = state.attr[k];
          state.attr[k] = clamp(before + v, 1, 10);
          attrDelta[k] = state.attr[k] - before;
        }
      });
    }
    // 经验收益（快速成长/学得快等）：高检定成功后有小概率属性成长
    if (m.expGain > 1 && check && check.success && check.total >= check.dc + 4) {
      var ak = check.attr;
      var b = state.attr[ak];
      if (randInt(state, 1, 10) <= Math.round((m.expGain - 1) * 10)) {
        state.attr[ak] = clamp(b + 1, 1, 10);
        attrDelta[ak] = (attrDelta[ak] || 0) + (state.attr[ak] - b);
      }
    }
    // 风险免疫：每局一次免疫负面结果，随机属性 -1
    if (isFail && !check.luckySave && m.immunity > 0 && (state.used.immunity || 0) < m.immunity
        && (delta.health < 0 || delta.money < 0 || delta.mood < 0 || delta.fame < 0 || delta.rel < 0)) {
      RES_KEYS.forEach(function (k) {
        if (delta[k] < 0) { state.res[k] -= delta[k]; delta[k] = 0; }
      });
      state.used.immunity = (state.used.immunity || 0) + 1;
      var rk = ATTR_KEYS[randInt(state, 0, ATTR_KEYS.length - 1)];
      var rb = state.attr[rk];
      state.attr[rk] = clamp(rb - (m.immuneCostAttr || 1), 1, 10);
      attrDelta[rk] = (attrDelta[rk] || 0) + (state.attr[rk] - rb);
      rescues.push('风险免疫生效，随机属性 ' + ATTR_NAMES[rk] + ' -' + (m.immuneCostAttr || 1));
    }
    // 复盘大师记录失败类型
    if (isFail && m.reviewBonus) {
      var rkey = option.tag || (tags[0]) || (check && check.attr);
      state.reviewFailures[rkey] = true;
    }
    var uniqTags = [];
    tags.forEach(function (tg) { if (uniqTags.indexOf(tg) === -1) uniqTags.push(tg); });
    uniqTags.forEach(function (tg) { state.tags[tg] = (state.tags[tg] || 0) + 1; });
    var flagsAdded = (outcome.flags || []).filter(function (f) {
      if (state.flags.indexOf(f) !== -1) return false;
      state.flags.push(f); return true;
    });
    var flagsRemoved = (outcome.clearFlags || []).filter(function (f) {
      var idx = state.flags.indexOf(f);
      if (idx === -1) return false;
      state.flags.splice(idx, 1); return true;
    });
    // 生育结果以 flag「有子女」为准；同步为因果标签，保证 require:{tag:'有子女'} 的育儿/中年事件可进入事件池
    if (state.flags.indexOf('有子女') !== -1 && !state.tags['有子女']) {
      state.tags['有子女'] = 1;
      if (uniqTags.indexOf('有子女') === -1) uniqTags.push('有子女');
    }
    // 婚姻状态以权威 flag「已婚」为准：结婚写入、离婚清除，不再被永不清理的因果标签污染
    state.married = state.flags.indexOf('已婚') !== -1;
    // 职业状态变更（入职/跳槽/升职/离职/被离职/退休/延迟退休）
    var jobChange = null;
    if (outcome.job) {
      jobChange = applyJobChange(state, outcome.job);
      if (jobChange) {
        if (jobChange.cost) delta.money = (delta.money || 0) - jobChange.cost;
        if (jobChange.moodLoss) delta.mood = (delta.mood || 0) - jobChange.moodLoss;
      }
      if (jobChange && jobChange.tags) {
        jobChange.tags.forEach(function (tg) {
          if (uniqTags.indexOf(tg) === -1) uniqTags.push(tg);
          state.tags[tg] = (state.tags[tg] || 0) + 1;
        });
      }
    }
    return { delta: delta, attrDelta: attrDelta, newTags: uniqTags, flagsAdded: flagsAdded,
      flagsRemoved: flagsRemoved, rescues: rescues, jobChange: jobChange };
  }

  function chooseOption(state, optionId) {
    if (state.phase !== 'year') throw new Error('当前不在年度事件阶段');
    var ev = getEvent(state);
    if (ev.requiresDebt || String(ev.id || '').indexOf('debt_') === 0) {
      state.debtEventCount = (state.debtEventCount || 0) + 1;
    }
    if (ev.tags && ['出轨','婚外情','诱惑','离婚'].some(function (t) { return ev.tags.indexOf(t) !== -1; }) && ev.seed) {
      if (!Array.isArray(state.affairSeeds)) state.affairSeeds = [];
      if (state.affairSeeds.indexOf(ev.seed) === -1) state.affairSeeds.push(ev.seed);
    }
    var opt = null;
    ev.options.forEach(function (o) { if (o.id === optionId) opt = o; });
    if (!opt) throw new Error('选项不存在');

    // 命运改写：保留快照以便重选
    var jobBefore = ensureJob(state).status;
    state.lastSnapshot = JSON.stringify({ attr: state.attr, res: state.res, tags: state.tags, flags: state.flags,
      historyLen: state.history.length, used: state.used, stageRescueUsed: state.stageRescueUsed, reviewFailures: state.reviewFailures,
      credit: state.credit, debtYears: state.debtYears, debtPenalties: state.debtPenalties, totalDebtYears: state.totalDebtYears,
      debtEventCount: state.debtEventCount, inDebt: state.inDebt, married: state.married,
      job: JSON.parse(JSON.stringify(state.job)), jobLedgerLen: (state.jobLedger || []).length });

    var check = performCheck(state, opt.check, opt.tag, ev.tags);
    var isFail = check ? !check.success : false;
    var outcome = check ? (check.success ? opt.success : opt.fail) : opt.success;
    var applied = applyOutcome(state, outcome, opt, isFail, check);
    // 仅明确结局事件可通过 endingId 指定结局，普通事件不含此字段
    if (outcome.endingId) state.endingRequest = outcome.endingId;
    // 低值恢复（乐观等）
    var m = talentMods(state);
    Object.keys(m.lowRecovery).forEach(function (k) {
      if ((state.res[k] || 0) < 35) {
        var b = state.res[k];
        state.res[k] = clamp(b + m.lowRecovery[k], 0, m.healthCap || 100);
        applied.delta[k] = (applied.delta[k] || 0) + (state.res[k] - b);
      }
    });
    // 每年固定资源加成（路人缘等）
    Object.keys(m.resFlat).forEach(function (k) {
      var b = state.res[k] || 0;
      state.res[k] = k === 'money' ? b + m.resFlat[k] : clamp(b + m.resFlat[k], 0, m.healthCap || 100);
      applied.delta[k] = (applied.delta[k] || 0) + (state.res[k] - b);
    });
    // 金钱一旦小于 0 立即进入负债状态（当年不为负则保留到年度结算时按还清处理）
    state.inDebt = (state.res.money || 0) < 0;
    if (state.inDebt) pushFlag(state, '负债');

    var text = outcome.text;
    if (check && check.luckySave) text += '【贵人相助 / 险过】';
    if (check && check.avoidedCritical) text += '【危机预判：避开了大失败】';
    if (applied.rescues.length) text += '【' + applied.rescues.join('；') + '】';

    var entry = {
      age: state.age, eventId: ev.id, seed: ev.seed || null, stage: ev.stage || stageOf(state.age),
      eventTitle: ev.title, optionId: opt.id, optionLabel: opt.label,
      tag: opt.tag || (opt.seedTag || '抉择'), seedTag: opt.seedTag || opt.tag,
      check: check, text: text, delta: applied.delta, attrDelta: applied.attrDelta,
      newTags: applied.newTags, flagsAdded: applied.flagsAdded, flagsRemoved: applied.flagsRemoved,
      rescues: applied.rescues, hints: ev.hints,
      jobStatusBefore: jobBefore, jobStatusAfter: ensureJob(state).status,
      jobChange: applied.jobChange || null, jobLabelAfter: jobLabel(state)
    };
    state.history.push(entry);
    state.pendingResult = entry;
    state.hints = ev.hints;
    state.phase = 'result';
    return entry;
  }

  // 命运改写：回退本年度结算，重选关键选项（付出声望）
  function rerollKeyChoice(state) {
    var m = talentMods(state);
    if (state.phase !== 'result' || m.rerollKey <= 0 || (state.used.rerollKey || 0) >= m.rerollKey || !state.lastSnapshot) {
      throw new Error('本次没有可用的命运改写机会');
    }
    var snap = JSON.parse(state.lastSnapshot);
    state.attr = snap.attr; state.res = snap.res; state.tags = snap.tags; state.flags = snap.flags;
    state.history = state.history.slice(0, snap.historyLen);
    state.used = snap.used; state.stageRescueUsed = snap.stageRescueUsed; state.reviewFailures = snap.reviewFailures;
    ['credit','debtYears','debtPenalties','totalDebtYears','debtEventCount','inDebt','married'].forEach(function (k) {
      if (snap[k] !== undefined) state[k] = snap[k];
    });
    if (snap.job) state.job = JSON.parse(JSON.stringify(snap.job));
    if (snap.jobLedgerLen != null && Array.isArray(state.jobLedger)) state.jobLedger = state.jobLedger.slice(0, snap.jobLedgerLen);
    state.salaryDebtPrepaid = null;
    state.used.rerollKey = (state.used.rerollKey || 0) + 1;
    state.res.fame = clamp(state.res.fame - 8, 0, 100);
    state.phase = 'year';
    state.pendingResult = null;
    return getEvent(state);
  }

  // 额外行动（时间管理 / 时间富翁）：每年一次，不增加年度主事件
  function extraAction(state, kind) {
    var m = talentMods(state);
    if (m.extraAction <= 0 || (state.used.extraActionAge === state.age)) throw new Error('本年没有额外行动机会');
    state.used.extraActionAge = state.age;
    var eff = { mood: 0, health: 0, money: 0, fame: 0, rel: 0, text: '' };
    if (kind === 'rest') { eff.mood = 5; eff.health = 3; eff.text = '额外行动：你给自己留了半小时闭目养神，紧绷的肩松了下来。'; }
    else if (kind === 'study') { eff.fame = 2; eff.text = '额外行动：你多读了一章书，顺手记下三条能用上的想法。'; }
    else { eff.money = 200; eff.text = '额外行动：你把零碎时间用来整理账目，省出一小笔不必要的开销。'; }
    RES_KEYS.forEach(function (k) {
      if (eff[k]) state.res[k] = k === 'money' ? state.res[k] + eff[k] : clamp(state.res[k] + eff[k], 0, m.healthCap || 100);
    });
    state.history.push({
      age: state.age, eventId: 'extra', eventTitle: '额外行动', optionId: kind,
      optionLabel: eff.text, tag: '额外行动', seedTag: '额外行动', check: null,
      text: eff.text, delta: { mood: eff.mood, health: eff.health, money: eff.money, fame: eff.fame },
      attrDelta: {}, newTags: [], flagsAdded: [], flagsRemoved: [], rescues: []
    });
    if (state.pendingResult) {
      state.pendingResult.extraNote = eff.text;
    }
    return eff;
  }

  // 总结型结局：只在寿命上限或玩家主动结束时按优先级挑选，burnout 仅归健康归零
  function summaryEnding(state, sorted) {
    // 长期负债显著提高坏结局概率（只在寿命上限/主动结束时判定，绝不提前结束游戏）
    if (state.res.money < 0 && ((state.debtYears || 0) >= 12 || (state.totalDebtYears || 0) >= 15 || state.res.money < -40000)) {
      var debtEnding = sorted.filter(function (e) { return e.id === 'debt_ruin'; })[0];
      if (debtEnding) return debtEnding;
    }
    for (var i = 0; i < sorted.length; i++) {
      var e = sorted[i];
      if (!e.require || e.id === 'burnout') continue;
      if (e.minAge != null && state.age < e.minAge) continue;
      if (testCond(e.require, state)) return e;
    }
    return sorted.filter(function (e) { return !e.require; })[0];
  }
  function pushFlag(state, flag) { if (state.flags.indexOf(flag) === -1) state.flags.push(flag); }
  function dropFlag(state, flag) {
    var idx = state.flags.indexOf(flag);
    if (idx !== -1) state.flags.splice(idx, 1);
  }
  // 年度负债结算：利息、催收压力、信用、心情、健康、家庭矛盾、限制消费、法律风险
  // 不直接触发结局；还清后解除负债并逐年修复信用
  function settleDebt(state) {
    if (state.credit == null) state.credit = 100;
    if (state.debtYears == null) state.debtYears = 0;
    if (!Array.isArray(state.debtHistory)) state.debtHistory = [];
    var note = null;
    if (state.res.money < 0) {
      // 若当年工资/养老金已预扣利息，则年度负债结算不再重复扣同一笔利息
      var pre = (state.salaryDebtPrepaid && state.salaryDebtPrepaid.age === state.age) ? state.salaryDebtPrepaid : null;
      var dueInterest = pre ? pre.dueInterest : Math.min(800, Math.max(20, Math.round(Math.abs(state.res.money) * 0.03)));
      var paidInterest = pre ? Math.min(dueInterest, pre.paidInterest || 0) : 0;
      var interest = Math.max(0, dueInterest - paidInterest);
      state.res.money -= interest;
      state.credit = clamp(state.credit - 8, 0, 100);
      state.res.mood = clamp(state.res.mood - 3, 0, 100);
      state.res.health = clamp(state.res.health - 1, 0, state.healthCap || 100);
      state.res.rel = clamp(state.res.rel - 2, 0, 100);
      state.res.fame = clamp(state.res.fame - 1, 0, 100);
      state.debtYears += 1;
      state.totalDebtYears = (state.totalDebtYears || 0) + 1;
      state.debtPenalties = (state.debtPenalties || 0) + 1;
      state.tags['负债'] = (state.tags['负债'] || 0) + 1;
      state.inDebt = true;
      pushFlag(state, '负债');
      if (state.credit < 85) pushFlag(state, '催收压力');
      if (state.credit < 70) pushFlag(state, '信用受损');
      if (state.credit < 50) pushFlag(state, '限制消费');
      if (state.debtYears >= 3) pushFlag(state, '家庭矛盾');
      if (state.debtYears >= 5) pushFlag(state, '法律风险');
      note = {
        age: state.age, interest: dueInterest, prepaidInterest: paidInterest, remainingInterest: interest,
        credit: state.credit, debtYears: state.debtYears,
        text: '负债结算：利息 ' + dueInterest + ' 元' +
          (paidInterest > 0 ? '（其中 ' + paidInterest + ' 元已从当年工资/养老金中预扣，补扣 ' + interest + ' 元）' : '') +
          '，信用降至 ' + state.credit +
          '，催收与家庭压力累加（连续负债 ' + state.debtYears + ' 年）。'
      };
    } else {
      state.inDebt = false;
      if (state.flags.indexOf('负债') !== -1) {
        ['负债','催收压力','限制消费','法律风险','家庭矛盾'].forEach(function (f) { dropFlag(state, f); });
        state.debtYears = 0;
        note = { age: state.age, cleared: true, credit: state.credit, text: '已还清欠款，负债状态解除，信用开始逐年修复。' };
      }
      if (state.credit < 100) state.credit = clamp(state.credit + 4, 0, 100);
      if (state.credit >= 70) dropFlag(state, '信用受损');
    }
    state.salaryDebtPrepaid = null;
    if (note) {
      state.debtHistory.push(note);
      state.debtNotices = state.debtHistory.slice(-2);
    }
    return note;
  }

  // 唯一进入结局的四种情形：明确结局事件 / 健康归零 / 玩家主动结束 / 达到寿命上限
  // 结婚、家庭等只写因果标签，绝不提前终止游戏
  function checkEnding(state) {
    var sorted = D.endings.slice().sort(function (a, b) { return b.priority - a.priority; });
    if (state.endingRequest) {
      var req = sorted.filter(function (e) { return e.id === state.endingRequest; })[0];
      if (req) return req;
    }
    if ((state.res.health || 0) <= 0) {
      return sorted.filter(function (e) { return e.id === 'burnout'; })[0] || sorted[0];
    }
    if (state.endRequested || state.age > D.maxAge) return summaryEnding(state, sorted);
    return null;
  }
  // 玩家主动结束此生（设置页二次确认后调用），不改动年度循环骨架
  function requestEnd(state) {
    if (['year', 'result'].indexOf(state.phase) === -1) throw new Error('当前人生尚未开始或已结束');
    state.endRequested = true;
    var ending = checkEnding(state);
    if (ending) {
      state.endingId = ending.id;
      state.phase = 'ending';
      state.currentEventId = null;
      state.pendingResult = null;
    }
    return ending;
  }
  function advance(state) {
    if (state.phase !== 'result') throw new Error('请先完成本年度选择');
    var m = talentMods(state);
    state.pendingResult = null;
    state.age += 1;
    // 年度自然衰减（受天赋 decayMul 与低值保护影响）
    var decay = (state.age >= 35 ? Math.max(0, Math.round(1 * (m.decayMul.health || 1))) : 0);
    if (state.age >= 55) decay += Math.floor((state.age - 50) / 15);
    if (decay > 0 && state.res.health > (m.floorGuard.health || 0)) {
      state.res.health = clamp(state.res.health - decay, 0, m.healthCap || 100);
    }
    // 涅槃：健康归零时复活一次，健康上限降低
    if (state.res.health <= 0 && m.revive > 0 && (state.used.revive || 0) < m.revive) {
      state.used.revive = (state.used.revive || 0) + 1;
      state.healthCap = Math.max(40, (state.healthCap || 100) - (m.healthCapDrop || 15));
      state.res.health = Math.min(35, state.healthCap);
      state.history.push({
        age: state.age, eventId: 'revive', eventTitle: '涅槃', optionId: 'revive',
        optionLabel: '从重大打击中重新站起', tag: '逆商', seedTag: '逆商', check: null,
        text: '你从最深的低谷里醒过来，像把这一生重新点了一次火，只是身体再经不起从前那样折腾了。',
        delta: { health: 35 }, attrDelta: {}, newTags: ['逆商'], flagsAdded: [], flagsRemoved: [], rescues: ['涅槃生效']
      });
    }
    // 记录已完成的因果链
    CHAINS.forEach(function (ch) {
      if (state.chainCompleted.indexOf(ch.id) === -1 && chainProgress(state, ch) >= ch.steps.length) {
        state.chainCompleted.push(ch.id);
      }
    });
    // 职业系统年度固定结算：冷静期到期 -> 到龄退休 -> 工资/养老金结算 -> 负债结算
    tickJobYearStart(state);
    settleRetirement(state);
    settleSalary(state);
    settleDebt(state);
    var ending = checkEnding(state);
    if (ending) {
      state.endingId = ending.id;
      state.phase = 'ending';
      state.currentEventId = null;
      return null;
    }
    state.phase = 'year';
    state.currentEventId = pickEvent(state).id;
    return getEvent(state);
  }
  function endingOf(state) {
    for (var i = 0; i < D.endings.length; i++) if (D.endings[i].id === state.endingId) return D.endings[i];
    return null;
  }
  function lockChain(state, chainId) {
    var m = talentMods(state);
    if (!m.chainLock) throw new Error('未拥有因果律天赋');
    var ch = CHAINS.filter(function (c) { return c.id === chainId; })[0];
    if (!ch || chainProgress(state, ch) <= 0) throw new Error('该因果链尚未启动');
    state.chainLocked = chainId;
    return ch;
  }

  /* ---------- 存档：兼容 v1 与 v2 ---------- */
  function serialize(state) {
    return JSON.stringify({ app: 'life-restart', version: D.version, savedAt: Date.now(), state: state });
  }
  function validateState(s) {
    if (!s || typeof s !== 'object' || Array.isArray(s)) throw new Error('存档格式不正确');
    if (['home','talent','year','result','ending'].indexOf(s.phase) === -1) throw new Error('存档阶段无效');
    if (typeof s.age !== 'number' || !isFinite(s.age) || s.age < 0 || s.age > D.maxAge + 2) {
      throw new Error('存档年龄无效，无法兼容此存档');
    }
    // 缺字段一律补默认值，不因旧版缺键或手工编辑而崩溃
    if (typeof s.rng !== 'number' || !isFinite(s.rng)) s.rng = (Date.now() >>> 0) || 1;
    if (!s.attr || typeof s.attr !== 'object' || Array.isArray(s.attr)) s.attr = {};
    if (!s.res || typeof s.res !== 'object' || Array.isArray(s.res)) s.res = {};
    if (!s.tags || typeof s.tags !== 'object' || Array.isArray(s.tags)) s.tags = {};
    if (!Array.isArray(s.history)) s.history = [];
    if (!Array.isArray(s.flags)) s.flags = [];
    var DEFAULT_RES = { health: 60, mood: 60, rel: 50, fame: 0, money: 0 };
    ATTR_KEYS.forEach(function (k) {
      if (typeof s.attr[k] !== 'number' || !isFinite(s.attr[k])) s.attr[k] = 5;
      s.attr[k] = clamp(Math.round(s.attr[k]), 1, 10);
    });
    RES_KEYS.forEach(function (k) {
      if (typeof s.res[k] !== 'number' || !isFinite(s.res[k])) s.res[k] = DEFAULT_RES[k] != null ? DEFAULT_RES[k] : 0;
    });
    Object.keys(s.tags).forEach(function (k) {
      if (typeof s.tags[k] !== 'number' || !isFinite(s.tags[k]) || s.tags[k] < 0) delete s.tags[k];
    });
    // 过滤畸形日志条目，保证日志页与因果链计算不崩溃
    s.history = s.history.filter(function (h) { return h && typeof h === 'object' && !Array.isArray(h); });
    s.history.forEach(function (h) {
      if (typeof h.age !== 'number') h.age = s.age;
      if (!Array.isArray(h.newTags)) h.newTags = [];
      if (!Array.isArray(h.flagsAdded)) h.flagsAdded = [];
      if (!Array.isArray(h.flagsRemoved)) h.flagsRemoved = [];
      if (!h.delta || typeof h.delta !== 'object') h.delta = {};
      if (!h.attrDelta || typeof h.attrDelta !== 'object') h.attrDelta = {};
    });
    // v1 -> v3 增量迁移，保留原有进度与事件池
    s.version = D.version;
    if (s.credit == null || typeof s.credit !== 'number' || !isFinite(s.credit)) s.credit = 100;
    if (s.debtYears == null || typeof s.debtYears !== 'number') s.debtYears = 0;
    if (s.debtPenalties == null || typeof s.debtPenalties !== 'number') s.debtPenalties = 0;
    if (!Array.isArray(s.debtHistory)) s.debtHistory = [];
    if (!Array.isArray(s.debtNotices)) s.debtNotices = s.debtHistory.slice(-2);
    if (!Array.isArray(s.affairSeeds)) s.affairSeeds = [];
    if (typeof s.married !== 'boolean') s.married = (s.flags || []).indexOf('已婚') !== -1;
    if (typeof s.inDebt !== 'boolean') s.inDebt = (s.res.money || 0) < 0;
    if (typeof s.totalDebtYears !== 'number') s.totalDebtYears = 0;
    if (typeof s.debtEventCount !== 'number') s.debtEventCount = 0;
    if (typeof s.debtFallbackSeq !== 'number') s.debtFallbackSeq = 0;
    // 职业状态兼容：旧存档缺 job 时按年龄补默认（60 岁及以上视为已退休），不破坏既有进度
    if (!s.job || typeof s.job !== 'object' || Array.isArray(s.job)) {
      s.job = defaultJob();
      if (s.age >= (careerCfg().retireAge || 60)) {
        s.job.status = JOB_STATUS.RETIRED;
        s.job.pension = careerCfg().minPension || 12000;
        s.job.retireAt = careerCfg().retireAge || 60;
      }
    }
    ensureJob(s);
    if (!Array.isArray(s.jobLedger)) s.jobLedger = [];
    if (s.salaryDebtPrepaid == null || typeof s.salaryDebtPrepaid !== 'object') s.salaryDebtPrepaid = null;
    if (s.flags.indexOf('有子女') !== -1 && !s.tags['有子女']) s.tags['有子女'] = 1;
    if (!Array.isArray(s.talents)) s.talents = s.talentId ? [s.talentId] : [];
    if (s.rerollLeft == null) s.rerollLeft = 0;
    if (s.curseId == null) s.curseId = null;
    if (s.curseChosen == null) s.curseChosen = false;
    if (!Array.isArray(s.extraTalentChoices)) s.extraTalentChoices = [];
    if (!s.used || typeof s.used !== 'object' || Array.isArray(s.used)) s.used = {};
    if (!s.stageRescueUsed || typeof s.stageRescueUsed !== 'object') s.stageRescueUsed = {};
    if (!s.reviewFailures || typeof s.reviewFailures !== 'object') s.reviewFailures = {};
    if (!Array.isArray(s.chainCompleted)) s.chainCompleted = [];
    if (s.healthCap == null || typeof s.healthCap !== 'number') s.healthCap = 100;
    if (s.legacyPool == null) s.legacyPool = !(SEEDS && SEEDS.length);
    if (s.name == null) s.name = '无名氏';
    if (s.birthplace == null) s.birthplace = '南方小城';
    if (s.phase === 'result' && !s.pendingResult) s.phase = 'year';
    if (s.phase === 'ending') {
      var known = D.endings.filter(function (e) { return e.id === s.endingId; })[0];
      if (!known) s.endingId = 'ordinary';
    }
    if (s.phase === 'talent' && (!s.talentChoices || s.talentChoices.length !== 3)) {
      s.talentChoices = drawTalents(s, 3, []);
    }
    return s;
  }
  function deserialize(text) {
    var obj;
    try { obj = JSON.parse(text); } catch (e) { throw new Error('不是有效的 JSON 存档'); }
    if (!obj || obj.app !== 'life-restart') throw new Error('不是本游戏的存档');
    if (typeof obj.version !== 'number' || obj.version < 1 || obj.version > D.version) throw new Error('存档版本不兼容');
    var s = validateState(obj.state);
    if (s.phase === 'year') getEvent(s);
    return s;
  }
  function save(state) {
    try { global.localStorage.setItem(SAVE_KEY, serialize(state)); return true; }
    catch (e) { return false; }
  }
  function load() {
    try {
      var raw = global.localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      return deserialize(raw);
    } catch (e) { return null; }
  }
  function clearSave() { try { global.localStorage.removeItem(SAVE_KEY); } catch (e) {} }

  // 批量模拟（测试模式使用完全相同的引擎流程，不写 localStorage）
  function simulateBatch(count, seedBase) {
    var results = [];
    var styles = ['学习','社交','恋爱','财富','打工','创业','体质','艺术','躺平','家庭','冒险','理财'];
    for (var n = 0; n < count; n++) {
      var style = styles[n % styles.length];
      var s = createLife((seedBase || 98765) + n * 7919);
      // 从开局抽出的 3 个天赋中选 1 个（真实抽 3 选 1 流程）
      var mainId = s.talentChoices[randInt(s, 0, s.talentChoices.length - 1)];
      // 约 25% 概率带 1 个诅咒换 1 个额外天赋
      if (nextRand(s) < 0.25) {
        var curse = T.curses[randInt(s, 0, T.curses.length - 1)];
        chooseCurse(s, curse.id);
        chooseTalent(s, mainId);
        var extra = s.extraTalentChoices[randInt(s, 0, s.extraTalentChoices.length - 1)];
        chooseTalent(s, extra);
      } else {
        chooseTalent(s, mainId);
      }
      var guard = 0;
      s._stuck = false;
      while (s.phase === 'year' && guard++ < 150) {
        var ev = getEvent(s);
        var opts = ev.options;
        // 负债时模拟理性玩家优先选择能减债的选项，便于观察信用修复与多结局
        if (s.res.money < 0) {
          opts = opts.slice().sort(function (a, b) {
            return ((b.success && b.success.money) || 0) - ((a.success && a.success.money) || 0);
          });
        }
        // 每局按固定风格轮换选择偏好，模拟不同玩家的打法
        opts = opts.slice().sort(function (a, b) {
          var sa = (a.tag === style || (a.tags || []).indexOf(style) !== -1) ? 0 : 1;
          var sb = (b.tag === style || (b.tags || []).indexOf(style) !== -1) ? 0 : 1;
          if (sa !== sb) return sa - sb;
          var oa = optionOdds(s, a, ev), ob = optionOdds(s, b, ev);
          return (ob ? ob.pct : 70) - (oa ? oa.pct : 70);
        });
        chooseOption(s, opts[0].id);
        advance(s);
      }
      if (s.phase !== 'ending') {
        s._stuck = true;
        s.age = D.maxAge + 1;
        s.endingId = checkEnding(s).id;
      }
      results.push(s);
    }
    return results;
  }

  initEventRules();
  global.LIFE_ENGINE = {
    SAVE_KEY: SAVE_KEY,
    STAGE_SPEC: STAGE_SPEC, isMarried: isMarried, isInDebt: isInDebt,
    initEventRules: initEventRules,
    nextRand: nextRand, randInt: randInt, stageOf: stageOf,
    STAGE_LIMITS: STAGE_LIMITS, stageBounds: stageBounds, ageAllowed: ageAllowed,
    settleDebt: settleDebt, settleSalary: settleSalary, applyJobChange: applyJobChange,
    calcSalary: calcSalary, jobLabel: jobLabel, jobLabelFrom: jobLabelFrom, defaultJob: defaultJob,
    ensureJob: ensureJob, isEmployed: isEmployed, isSeeking: isSeeking, isRetired: isRetired, jobAllowed: jobAllowed,
    JOB_STATUS: JOB_STATUS,
    testCond: testCond, pickVariant: pickVariant,
    activeTalents: activeTalents, talentMods: talentMods, talentCheckBonus: talentCheckBonus,
    createLife: createLife, drawTalents: drawTalents, rerollTalents: rerollTalents,
    chooseCurse: chooseCurse, cancelCurse: cancelCurse, chooseTalent: chooseTalent,
    chainProgress: chainProgress, activeChainBoosts: activeChainBoosts,
    eventWeight: eventWeight, pickEvent: pickEvent, getEvent: getEvent,
    performCheck: performCheck, chooseOption: chooseOption, rerollKeyChoice: rerollKeyChoice,
    extraAction: extraAction, checkEnding: checkEnding, requestEnd: requestEnd,
    advance: advance, endingOf: endingOf,
    lockChain: lockChain, simulateBatch: simulateBatch,
    serialize: serialize, deserialize: deserialize, validateState: validateState,
    save: save, load: load, clearSave: clearSave
  };
})(window);
