/* 修仙模式数据生成：功法（约400）、天赋（150）、基础数据表。由种子清单生成，运行期只读数据。 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const techSeed = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_tech.json'), 'utf8'));
const talentSeed = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_talents.json'), 'utf8'));

/* ---------- 功法 ---------- */
const GRADES = { '黄': 0, '玄': 1, '地': 2, '天': 3, '仙': 4 };
const GRADE_MUL = [1.05, 1.10, 1.20, 1.30, 1.50];
const GRADE_COMBAT = [8, 16, 24, 33, 45];
const GRADE_RETREAT = [0.02, 0.04, 0.07, 0.10, 0.14];
const GRADE_LIFE = [0, 5, 15, 30, 80];
const SCHOOL_TAG = {
  '剑修': '剑', '刀修': '刀', '体修': '体', '拳修': '拳', '掌修': '掌', '指修': '指', '腿修': '腿',
  '丹修': '丹', '器修': '器', '符修': '符', '阵修': '阵', '御兽': '兽', '傀儡': '傀', '音修': '音',
  '毒修': '毒', '媚术': '媚', '鬼修': '鬼', '魔修': '魔', '佛修': '佛', '儒修': '儒', '雷修': '雷',
  '火修': '火', '冰修': '冰', '风修': '风', '土修': '土', '木修': '木', '水修': '水', '金修': '金',
  '空间': '空', '时间': '时', '因果': '因', '杀道': '杀', '血修': '血', '魂修': '魂', '幻术': '幻',
  '遁术': '遁', '卜算': '卜', '医修': '医', '双修': '双', '杂学': '杂'
};
const TENDENCY_DESC = {
  '正': '正道功法，遇魔修对手的概率更高，心魔增长较慢',
  '魔': '魔道功法，遇正道修士的概率更高，修炼更快但心魔易涨',
  '中': '中性功法，不偏正魔，对手随因果而定'
};
const usedTechNames = new Set();
const extraTechNames = ['太虚剑典·续篇', '玄天炼体诀', '太清丹经·外篇', '天罡符箓辑要', '九宫阵图残卷', '万灵御兽谱', '幽冥鬼道·别传', '魔道真解·补遗'];
let techIdx = 0;
const techniques = techSeed.map(t => {
  let name = t.name;
  if (usedTechNames.has(name)) {
    // 同名功法按流派与品阶改名，保留原有定位
    const alt = t.school + '·' + name + '·' + t.grade + '篇';
    name = alt;
    let k = 2;
    while (usedTechNames.has(name)) { name = t.school + '·' + t.name + '·别传' + k; k++; }
  }
  usedTechNames.add(name);
  const gi = GRADES[t.grade];
  const tendency = t.tendency === '正' ? '正' : t.tendency === '魔' ? '魔' : '中';
  const combat = GRADE_COMBAT[gi] + (tendency === '魔' ? 4 : 0);
  const retreat = GRADE_RETREAT[gi] + (tendency === '魔' ? 0.02 : 0);
  const demonResist = tendency === '正' ? 0.10 + gi * 0.03 : (tendency === '魔' ? -0.06 : 0.02);
  const life = GRADE_LIFE[gi] + (t.school === '体修' || t.school === '医修' || t.school === '丹修' ? 5 : 0);
  const reqRealm = Math.max(0, gi - 1);
  const desc = `【${t.school}】${t.grade}阶${tendency === '正' ? '正道' : t.tendency === '魔' ? '魔道' : '中性'}功法。` +
    `${TENDENCY_DESC[tendency]}。修习后修为倍率 ×${GRADE_MUL[gi].toFixed(2)}，战斗加成 +${combat}，闭关效率 +${Math.round(retreat * 100)}%，心魔抗性 ${demonResist >= 0 ? '+' : ''}${Math.round(demonResist * 100)}%` +
    (life ? `，寿元 +${life}` : '') +
    (t.grade === '仙' ? '。仙阶功法暗合天地，突破时另有玄机' : '') + '。';
  return {
    id: 'xt' + String(++techIdx).padStart(3, '0'),
    name, school: t.school, grade: t.grade, gradeIdx: gi, tendency,
    nameTag: SCHOOL_TAG[t.school] || '杂',
    mult: GRADE_MUL[gi], combat, retreat, demonResist, life, reqRealm, desc
  };
});
// 补足到 400 部：按已有流派扩充少量仙阶/天阶变体，保证流派与品阶分布合理
const extraDefs = [
  ['剑修', '天', '正', '太虚剑典·续篇'], ['体修', '地', '正', '玄天炼体诀'],
  ['丹修', '天', '正', '太清丹经·外篇'], ['符修', '地', '正', '天罡符箓辑要'],
  ['阵修', '地', '中', '九宫阵图残卷'], ['御兽', '天', '正', '万灵御兽谱'],
  ['鬼修', '天', '魔', '幽冥鬼道·别传'], ['魔修', '天', '魔', '魔道真解·补遗']
];
extraDefs.forEach((d, i) => {
  if (techniques.length >= 400) return;
  const gi = GRADES[d[1]];
  const tendency = d[2];
  const name = d[3] + (usedTechNames.has(d[3]) ? '·补' + i : '');
  usedTechNames.add(name);
  const combat = GRADE_COMBAT[gi] + (tendency === '魔' ? 4 : 0);
  const retreat = GRADE_RETREAT[gi] + (tendency === '魔' ? 0.02 : 0);
  const demonResist = tendency === '正' ? 0.10 + gi * 0.03 : (tendency === '魔' ? -0.06 : 0.02);
  const life = GRADE_LIFE[gi];
  techniques.push({
    id: 'xt' + String(++techIdx).padStart(3, '0'),
    name, school: d[0], grade: d[1], gradeIdx: gi, tendency,
    nameTag: SCHOOL_TAG[d[0]] || '杂',
    mult: GRADE_MUL[gi], combat, retreat, demonResist, life,
    reqRealm: Math.max(0, gi - 1),
    desc: `【${d[0]}】${d[1]}阶${tendency === '正' ? '正道' : tendency === '魔' ? '魔道' : '中性'}功法。${TENDENCY_DESC[tendency]}。修习后修为倍率 ×${GRADE_MUL[gi].toFixed(2)}，战斗加成 +${combat}，闭关效率 +${Math.round(retreat * 100)}%，心魔抗性 ${demonResist >= 0 ? '+' : ''}${Math.round(demonResist * 100)}%` +
      (life ? `，寿元 +${life}` : '') + '。'
  });
});

/* ---------- 天赋：把描述解析为真实生效模板 ---------- */
function parseTalentEffects(desc, cat, rarity) {
  const e = { attr: {}, schoolPct: {}, eventBoost: {} };
  let matched = false;
  const addAttr = (k, v) => { e.attr[k] = (e.attr[k] || 0) + v; matched = true; };
  const ATTR_MAP = { '根骨': 'bone', '体质': 'body', '神识': 'spirit', '魅力': 'charm', '家境': 'family', '幸运': 'luck', '道心': 'dao', '悟性': 'comp', '资质': 'apt', '气运': 'luck' };
  // 属性直接加成
  Object.keys(ATTR_MAP).forEach(cn => {
    const re = new RegExp(cn + '([+-]\\d+)', 'g');
    let m;
    while ((m = re.exec(desc))) addAttr(ATTR_MAP[cn], parseInt(m[1], 10));
  });
  // 寿元
  let m = desc.match(/寿元([+-]\d+)/);
  if (m) { e.lifespanFlat = (e.lifespanFlat || 0) + parseInt(m[1], 10); matched = true; }
  // 通用百分比
  const pct = (re, key, mul) => {
    const mm = desc.match(re);
    if (mm) { e[key] = (e[key] || 0) + Math.round(parseInt(mm[1], 10) * (mul || 1)); matched = true; }
  };
  pct(/修炼([+-]\d+)%/, 'cultivationPct');
  pct(/闭关([+-]\d+)%/, 'retreatPct');
  pct(/突破([+-]\d+)%/, 'breakthroughPct');
  pct(/突破成功率([+-]\d+)%/, 'breakthroughPct');
  pct(/学习功法([+-]\d+)%/, 'learnPct');
  pct(/功法领悟([+-]\d+)%/, 'learnPct');
  pct(/心魔抗([+-]\d+)%/, 'demonResistPct');
  pct(/心魔增长([+-]\d+)%/, 'demonGainPct');
  pct(/灵石([+-]\d+)%/, 'stonePct');
  pct(/受伤([+-]\d+)%/, 'injuryReducePct');
  pct(/失败损失([+-]\d+)%/, 'failLossReduce');
  pct(/突破失败惩罚([+-]\d+)%/, 'failPenaltyReduce');
  pct(/期待|声望([+-]\d+)%/, 'famePct');
  pct(/社交([+-]\d+)%/, 'socialPct');
  pct(/交易([+-]\d+)%/, 'tradePct');
  pct(/丹药效果([+-]\d+)%/, 'pillPct');
  pct(/修炼效率([+-]\d+)%/, 'cultivationPct');
  pct(/全功法([+-]\d+)%/, 'allSchoolPct');
  // 心魔/正魔/声望固定值
  m = desc.match(/心魔\+(\d+)%/); // 心魔+10% 视作抗性下降
  if (m) { e.demonResistPct = (e.demonResistPct || 0) - parseInt(m[1], 10); matched = true; }
  m = desc.match(/正魔值([+-]\d+)/);
  if (m) { e.alignFlat = (e.alignFlat || 0) + parseInt(m[1], 10); matched = true; }
  m = desc.match(/声望([+-]\d+)(?!%)/);
  if (m) { e.fameFlat = (e.fameFlat || 0) + parseInt(m[1], 10); matched = true; }
  m = desc.match(/大失败\+(\d+)%/);
  if (m) { e.critFailPct = (e.critFailPct || 0) + parseInt(m[1], 10); matched = true; }
  // 流派加成
  const SCHOOLS = Object.keys(SCHOOL_TAG);
  SCHOOLS.forEach(sc => {
    const re = new RegExp(sc + '\\+(\\d+)%', 'g');
    let mm;
    while ((mm = re.exec(desc))) { e.schoolPct[sc] = (e.schoolPct[sc] || 0) + parseInt(mm[1], 10); matched = true; }
  });
  // 事件类别权重
  const evMap = [
    [/奇遇\+(\d+)%/, 'encounter'], [/秘境\+(\d+)%/, 'secret'], [/稀有事件\+(\d+)%/, 'rare'],
    [/随机事件\+(\d+)%/, 'random'], [/天劫威力\+(\d+)%/, 'tribulation'],
    [/灾劫事件\+(\d+)%/, 'disaster'], [/贵人事件[+-](\d+)%/, null], [/因果负面\+(\d+)%/, 'karmaBad'],
    [/因果正面\+(\d+)%/, 'karmaGood'], [/秘境事件[+-](\d+)%/, null], [/灾劫[+-](\d+)%/, 'disasterReduce']
  ];
  evMap.forEach(([re, k]) => {
    const mm = desc.match(re);
    if (mm && k) { e.eventBoost[k] = (e.eventBoost[k] || 0) + parseInt(mm[1], 10); matched = true; }
  });
  // 特殊关键词
  const flags = [
    [/每局2次失败补救/, 'rescue', 2], [/每局1次致命改险胜/, 'lifesave', 1],
    [/概率顿悟/, 'enlighten', 15], [/顿悟概率\+(\d+)%/, 'enlighten', null],
    [/心情稳定/, 'moodStable', 1], [/低心情恢复\+(\d+)%/, 'moodRegenPct', null],
    [/心情恢复-(\d+)%/, 'moodRegenPct', null], [/心情损失\+(\d+)%/, 'moodLossPct', null],
    [/压力损失-(\d+)%/, 'stressReduce', null], [/忍辱负重收益\+(\d+)%/, 'endurePct', null],
    [/选项成功率\+(\d+)%/, 'choicePct', null], [/选项成功率-(\d+)%/, 'choicePct', null],
    [/冒险事件\+(\d+)%/, 'eventBoost.risky', null], [/冲突事件\+(\d+)%/, 'eventBoost.conflict', null],
    [/独处\+(\d+)%/, 'eventBoost.solo', null], [/关系\+(\d+)%/, 'relPct', null], [/关系-(\d+)%/, 'relPct', null],
    [/被骗\+(\d+)%/, 'eventBoost.deceive', null], [/警惕\+(\d+)%/, 'vigilance', null],
    [/抗毒\+(\d+)%/, 'poisonResist', null], [/抗寒\+(\d+)%/, 'coldResist', null], [/抗火\+(\d+)%/, 'fireResist', null],
    [/恢复\+(\d+)%/, 'recoverPct', null], [/防御\+(\d+)%/, 'defensePct', null], [/身法\+(\d+)%/, 'dodgePct', null],
    [/近战\+(\d+)%/, 'meleePct', null], [/术法类\+(\d+)%/, 'spellPct', null],
    [/丹药效果\+(\d+)%/, 'pillPct', null], [/抽奖\+(\d+)%/, 'luckDrawPct', null],
    [/洞府加成\+(\d+)%/, 'cavePct', null], [/法宝获取\+(\d+)%/, 'treasurePct', null],
    [/丹药事件\+(\d+)%/, 'eventBoost.pill', null], [/灵石事件\+(\d+)%/, 'eventBoost.stone', null],
    [/功法适应性\+(\d+)/, 'schoolFlex', null], [/功法通晓/, 'allSchoolPct', 15],
    [/心魔抗\+(\d+)%/g, 'demonResistPct', null], [/每10年幸运\+1/, 'luckPer10', 1],
    [/因果事件可预知/, 'karmaPreview', 1], [/卜算抗性\+(\d+)%/, 'divineResist', null],
    [/天机屏蔽/, 'divineResist', 20], [/气运回流/, 'luckPer10', 1]
  ];
  flags.forEach(([re, key, val]) => {
    const mm = desc.match(re);
    if (!mm) return;
    if (val != null) {
      if (key.indexOf('.') !== -1) { const [a, b] = key.split('.'); e[a] = e[a] || {}; e[a][b] = (e[a][b] || 0) + val; }
      else e[key] = (e[key] || 0) + val;
      matched = true;
    } else if (key.indexOf('.') !== -1) {
      const [a, b] = key.split('.'); e[a] = e[a] || {};
      e[a][b] = (e[a][b] || 0) + parseInt(mm[1] || 10, 10); matched = true;
    } else {
      e[key] = (e[key] || 0) + parseInt(mm[1] || 10, 10); matched = true;
    }
  });
  // 未匹配兜底：按类别给出小效果，保证每个天赋都真实生效
  if (!matched) {
    if (cat === '道体') e.attr.body = (e.attr.body || 0) + 1;
    else if (cat === '悟性') e.cultivationPct = (e.cultivationPct || 0) + 8;
    else if (cat === '气运') e.attr.luck = (e.attr.luck || 0) + 1;
    else if (cat === '功法') e.allSchoolPct = (e.allSchoolPct || 0) + 10;
    else e.cultivationPct = (e.cultivationPct || 0) + 6;
  }
  // 诅咒类必须带至少一项真实负面
  if (rarity === '诅咒') {
    const hasNeg = (e.cultivationPct || 0) < 0 || (e.breakthroughPct || 0) < 0 || (e.demonResistPct || 0) < 0 ||
      (e.stonePct || 0) < 0 || (e.attr.luck || 0) < 0 || (e.critFailPct || 0) > 0 || (e.demonGainPct || 0) > 0 ||
      (e.failPenaltyReduce || 0) < 0 || (e.famePct || 0) < 0 || (e.relPct || 0) < 0;
    if (!hasNeg) { e.cultivationPct = (e.cultivationPct || 0) - 8; e.demonGainPct = (e.demonGainPct || 0) + 10; }
  }
  return e;
}
const talentList = talentSeed.map(t => ({
  id: 'xtl' + String(t.no).padStart(3, '0'),
  no: t.no, name: t.name, category: t.cat, rarity: t.rarity,
  curse: t.rarity === '诅咒', desc: t.desc,
  effects: parseTalentEffects(t.desc, t.cat, t.rarity)
}));

/* ---------- 基础数据 ---------- */
const data = {
  mode: 'xiuxian',
  version: 1,
  saveKey: 'life_xiuxian_save_v1',
  startAge: 0,
  stages: [
    { name: '幼年', min: 0, max: 10 }, { name: '少年', min: 11, max: 18 },
    { name: '青年', min: 19, max: 35 }, { name: '壮年', min: 36, max: 60 },
    { name: '中年', min: 61, max: 120 }, { name: '老年', min: 121, max: 300 },
    { name: '高龄', min: 301, max: 1000 }
  ],
  realms: [
    { name: '淬体', threshold: 100, lifespan: 100, difficulty: 26, fail: { cult: 20, label: '轻伤', body: -1, mood: -4 } },
    { name: '炼气', threshold: 500, lifespan: 150, difficulty: 48, fail: { cult: 80, lifespan: 5, label: '寿元受损' } },
    { name: '筑基', threshold: 2000, lifespan: 250, difficulty: 80, fail: { cult: 300, label: '重伤', body: -2 } },
    { name: '金丹', threshold: 8000, lifespan: 400, difficulty: 120, fail: { cult: 1000, lifespan: 20, label: '重伤' } },
    { name: '元婴', threshold: 25000, lifespan: 650, difficulty: 175, fail: { cult: 3000, demon: 12, label: '心魔劫' } },
    { name: '化神', threshold: 80000, lifespan: 1000, difficulty: 240, fail: { cult: 10000, dao: -2, demon: 8, label: '道心受损' } }
  ],
  attrs: [
    { key: 'body', name: '体质', desc: '肉身根基，影响气血与近身搏杀' },
    { key: 'spirit', name: '神识', desc: '神魂强弱，影响术法与探查' },
    { key: 'charm', name: '魅力', desc: '仪态气度，影响人缘与情缘' },
    { key: 'family', name: '家境', desc: '出身底蕴，影响初始资源与功法' },
    { key: 'luck', name: '运气', desc: '冥冥气运，影响机缘与检定' },
    { key: 'dao', name: '道心', desc: '求道之心，抵御心魔与突破关隘' },
    { key: 'comp', name: '悟性', desc: '领悟之资，影响修炼与功法参悟' },
    { key: 'bone', name: '根骨', desc: '先天根骨，影响修为积累与寿元' },
    { key: 'apt', name: '资质', desc: '灵根资质，影响闭关效率与突破' }
  ],
  resources: [
    { key: 'stones', name: '灵石', desc: '修仙界通行货币' },
    { key: 'lifespan', name: '寿元', desc: '剩余寿数，归零即寿尽' },
    { key: 'mood', name: '心情', desc: '心境起伏，影响心魔' },
    { key: 'fame', name: '声望', desc: '修仙界名声' },
    { key: 'rel', name: '关系', desc: '人情牵绊与道侣情缘' },
    { key: 'demon', name: '心魔', desc: '心魔值，过高则遭反噬' },
    { key: 'align', name: '正魔值', desc: '正负代表正道与魔道倾向' }
  ],
  retreatYears: [1, 3, 5, 10, 30, 50, 100],
  endings: [
    { id: 'ascend', name: '飞升', priority: 120, title: '白日飞升', text: '天门开于云海之上，霞光垂落千里。你回望此世山河与旧人，拂去肩上尘霜，一步踏出此界。仙乐渐远，只余人间传说。', epitaph: '大道已成，飞升上界' },
    { id: 'demon', name: '心魔噬体', priority: 115, title: '心魔噬体', text: '心魔在识海中化作你的模样，笑着替你做了最后一个决定。那一日你气息尽乱，道基崩毁，只剩一地无人敢近的魔气。', epitaph: '心魔未除，反噬其身' },
    { id: 'fall', name: '道消', priority: 112, title: '道消身陨', text: '道心碎裂时没有雷声，只有一瞬间的寂静。你握了半生的道，终究没能握住自己，临终前想起的却是很久以前的一缕晨雾。', epitaph: '道心已碎，身死道消' },
    { id: 'lifespan', name: '寿尽', priority: 100, title: '油尽灯枯', text: '寿元耗尽的那一刻，你坐在洞府门前看完最后一场落日。修行路上争过、求过、悔过，到头来天地依旧，只是不再有你。', epitaph: '寿元归零，坐化洞府' },
    { id: 'demonic', name: '魔化', priority: 90, title: '堕入魔道', text: '你以鲜血铺路，以因果为薪，终于走到无人敢拦之处。可镜中人眼中再无当年的清亮，只剩一片翻涌不息的魔焰。', epitaph: '正魔值尽负，魔化此身' },
    { id: 'siege', name: '被正道围剿', priority: 86, title: '正道围剿', text: '山门外钟声连响九遍，正道修士结阵而来。你负手立于崖前，身后是滔天魔气，身前是千夫所指。此战没有退路。', epitaph: '群起攻之，身死道消' },
    { id: 'backlash', name: '被魔道反噬', priority: 84, title: '魔道反噬', text: '你收下的魔功在某个夜里苏醒，万千厉魂从丹田反扑上来。你曾以为驾驭得了它，直到它张口叫出你的名字。', epitaph: '魔功噬主，尸骨无存' },
    { id: 'karma', name: '因果缠身', priority: 80, title: '因果缠身', text: '旧年的恩怨、欠下的承诺、结下的仇与债，在最后几年一并找上门来。你躲得开一个人，却躲不开自己种下的因。', epitaph: '因果未清，劫数难逃' },
    { id: 'sect', name: '宗门之主', priority: 70, title: '执掌宗门', text: '宗门大殿的长明灯为你亮到天明。你接过掌门印时，山门内外万人俯首，昔年那个站在灵田边的小孩，终于成了别人的参天树。', epitaph: '声望极盛，执掌一宗' },
    { id: 'duet', name: '双修圆满', priority: 68, title: '双修圆满', text: '你与他（她）并肩走过雷劫与长夜。后来有人问起大道何在，你们只指了指彼此，又指了指远处的山与云。', epitaph: '道侣同心，双修圆满' },
    { id: 'hermit', name: '隐居', priority: 60, title: '归隐青山', text: '你在无名青山结庐，种药、听风、看云。偶有后辈寻来求道，你只递上一壶茶，说大道不在远处，就在你手中这杯茶里。', epitaph: '洗尽铅华，归隐青山' },
    { id: 'wander', name: '散修终老', priority: 58, title: '散修终老', text: '一生无门无派，来去由心。你在人间坊市留下几段传闻，也在荒山野岭埋过几坛旧酒。临终时无人送行，却有满山松风。', epitaph: '无门无派，散修一生' },
    { id: 'mortal', name: '凡俗一生', priority: 55, title: '凡俗一生', text: '你没能踏上更高的仙途，只守着几亩灵田、一间老屋过完此生。子孙绕膝时你偶尔想起那年测灵根的光，笑了笑，也没有遗憾。', epitaph: '仙缘浅薄，凡俗终老' },
    { id: 'battle', name: '兵解', priority: 52, title: '兵解归天', text: '最后一战里你散了元婴，以一身修为换得对手同退。有人说你傻，你却说修行一场，能自己选个收场，已是难得。', epitaph: '战力耗尽，兵解归天' }
  ]
};

const outHead = '/* 由 tools/gen_xx_core.js 根据数据种子生成，运行期只读数据表；界面不展示数据表 */\n';
fs.writeFileSync(path.join(ROOT, 'js/xx-data.js'), outHead + '(function (global) {\n  global.LIFE_XX_DATA = ' + JSON.stringify(data, null, 2) + ';\n})(window);\n');
fs.writeFileSync(path.join(ROOT, 'js/xx-techniques.js'), outHead + '(function (global) {\n  global.LIFE_XX_TECHNIQUES = ' + JSON.stringify(techniques) + ';\n})(window);\n');
fs.writeFileSync(path.join(ROOT, 'js/xx-talents.js'), outHead + '(function (global) {\n  global.LIFE_XX_TALENTS = ' + JSON.stringify(talentList) + ';\n})(window);\n');
console.log('tech', techniques.length, 'talents', talentList.length);
// 校验
const empty = talentList.filter(t => !t.effects || !Object.keys(t.effects).length);
const noBad = talentList.filter(t => t.curse && !((t.effects.cultivationPct || 0) < 0 || (t.effects.breakthroughPct || 0) < 0 || (t.effects.demonResistPct || 0) < 0 || (t.effects.stonePct || 0) < 0 || (t.effects.attr && Object.values(t.effects.attr).some(v => v < 0)) || (t.effects.critFailPct || 0) > 0 || (t.effects.demonGainPct || 0) > 0 || (t.effects.failPenaltyReduce || 0) < 0 || (t.effects.famePct || 0) < 0 || (t.effects.relPct || 0) < 0));
console.log('empty effects', empty.length, 'curse no negative', noBad.map(t => t.name));
console.log('grade dist', techniques.reduce((m, t) => { m[t.grade] = (m[t.grade] || 0) + 1; return m; }, {}));
console.log('tendency dist', techniques.reduce((m, t) => { m[t.tendency] = (m[t.tendency] || 0) + 1; return m; }, {}));
console.log('school dist', Object.keys(techniques.reduce((m, t) => { m[t.school] = 1; return m; }, {})).length);
