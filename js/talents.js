/* 108 个天赋数据表（45普通 / 30稀有 / 18史诗 / 10传说 / 5诅咒）
   所有效果由 engine.js 统一解析，字段说明见 engine.js 的 applyTalentEffects */
(function (global) {
  'use strict';

  var TALENTS = [
    /* ===== 普通 45 ===== */
    { no:1, id:'t001', rarity:'普通', name:'早睡早起', desc:'健康衰减降低，意志+1', effects:{ decayMul:{health:0.85}, attrStart:{will:1} } },
    { no:2, id:'t002', rarity:'普通', name:'好记性', desc:'学习检定+1', effects:{ checkBonus:{tag:{'学习':1}} } },
    { no:3, id:'t003', rarity:'普通', name:'嘴甜', desc:'社交检定+1，关系收益略增', effects:{ checkBonus:{attr:'charm',tag:{'社交':1}}, gainMul:{rel:1.1} } },
    { no:4, id:'t004', rarity:'普通', name:'手巧', desc:'动手技能检定+1', effects:{ checkBonus:{tag:{'动手':1,'体质':1}} } },
    { no:5, id:'t005', rarity:'普通', name:'小强体质', desc:'患病概率降低，健康损失降低', effects:{ lossMul:{health:0.82}, weightPenalty:{tags:{'患病':2}} } },
    { no:6, id:'t006', rarity:'普通', name:'路人缘', desc:'初次见面关系+5', effects:{ resStart:{rel:5}, resFlat:{rel:1} } },
    { no:7, id:'t007', rarity:'普通', name:'数字敏感', desc:'理财收益略增', effects:{ gainMul:{money:1.12}, weightBoost:{tags:{'理财':2}} } },
    { no:8, id:'t008', rarity:'普通', name:'专注', desc:'学习工作收益略增，社交事件权重略降', effects:{ gainMul:{fame:1.08}, resFlat:{fame:1}, weightPenalty:{tags:{'社交':1}} } },
    { no:9, id:'t009', rarity:'普通', name:'乐观', desc:'低心情恢复更快', effects:{ lowRecovery:{mood:4}, lossMul:{mood:0.88} } },
    { no:10, id:'t010', rarity:'普通', name:'整洁', desc:'居住卫生类事件更容易', effects:{ weightBoost:{tags:{'健康':2,'家庭':1}} } },
    { no:11, id:'t011', rarity:'普通', name:'方向感', desc:'出行迷路类检定+1', effects:{ checkBonus:{tag:{'冒险':1,'出行':1}} } },
    { no:12, id:'t012', rarity:'普通', name:'耐心', desc:'重复任务收益略增，急躁事件略增', effects:{ gainMul:{money:1.06}, weightBoost:{tags:{'冲突':1}} } },
    { no:13, id:'t013', rarity:'普通', name:'饭量好', desc:'健康+1，体型类事件略增', effects:{ attrStart:{body:1}, weightBoost:{tags:{'体质':2}} } },
    { no:14, id:'t014', rarity:'普通', name:'腿脚快', desc:'逃跑运动类检定+1', effects:{ checkBonus:{attr:'body',tag:{'体质':1,'冒险':1}} } },
    { no:15, id:'t015', rarity:'普通', name:'耳朵灵', desc:'情报类事件更容易，噪音事件更敏感', effects:{ weightBoost:{tags:{'社交':1,'冲突':1}}, hiddenHint:true } },
    { no:16, id:'t016', rarity:'普通', name:'眼尖', desc:'发现细节检定+1', effects:{ checkBonus:{tag:{'检查':1,'理财':1}} } },
    { no:17, id:'t017', rarity:'普通', name:'会讲故事', desc:'社交声望类事件略增', effects:{ weightBoost:{tags:{'表达':2,'社交':1}}, gainMul:{fame:1.08} } },
    { no:18, id:'t018', rarity:'普通', name:'爱笑', desc:'初次关系+3', effects:{ resStart:{rel:3}, gainMul:{rel:1.05} } },
    { no:19, id:'t019', rarity:'普通', name:'守时', desc:'可靠类标签更容易', effects:{ weightBoost:{tags:{'职业':2,'规则':1}}, checkBonus:{attr:'will'} } },
    { no:20, id:'t020', rarity:'普通', name:'会砍价', desc:'交易省钱略增', effects:{ gainMul:{money:1.1}, lossMul:{money:0.9} } },
    { no:21, id:'t021', rarity:'普通', name:'记路', desc:'出行安全略增', effects:{ lossMul:{health:0.92}, checkBonus:{tag:{'冒险':1}} } },
    { no:22, id:'t022', rarity:'普通', name:'爱整理', desc:'找东西类事件更容易', effects:{ weightBoost:{tags:{'学习':1,'理财':1}}, gainMul:{money:1.05} } },
    { no:23, id:'t023', rarity:'普通', name:'不挑食', desc:'健康恢复略增', effects:{ gainMul:{health:1.15} } },
    { no:24, id:'t024', rarity:'普通', name:'胆子大', desc:'冒险检定+1，风险事件权重略增', effects:{ checkBonus:{tag:{'冒险':1}}, weightBoost:{tags:{'冒险':2}} } },
    { no:25, id:'t025', rarity:'普通', name:'心细', desc:'检查类检定+1', effects:{ checkBonus:{tag:{'检查':1,'理财':1}} } },
    { no:26, id:'t026', rarity:'普通', name:'手稳', desc:'精细操作检定+1', effects:{ checkBonus:{tag:{'动手':1,'艺术':1}} } },
    { no:27, id:'t027', rarity:'普通', name:'爱提问', desc:'学习收益略增，社交打扰略增', effects:{ gainMul:{fame:1.06}, weightBoost:{tags:{'冲突':1}}, weightPenalty:{tags:{'社交':1}} } },
    { no:28, id:'t028', rarity:'普通', name:'会道歉', desc:'关系修复更容易', effects:{ gainMul:{rel:1.15}, checkBonus:{attr:'charm',tag:{'关系':1}} } },
    { no:29, id:'t029', rarity:'普通', name:'肯认错', desc:'冲突缓和更容易，声望增长略慢', effects:{ gainMul:{fame:0.88}, lossMul:{rel:0.85} } },
    { no:30, id:'t030', rarity:'普通', name:'爱运动', desc:'体质+1', effects:{ attrStart:{body:1}, weightBoost:{tags:{'体质':2}} } },
    { no:31, id:'t031', rarity:'普通', name:'会做饭', desc:'健康家庭类事件更容易', effects:{ weightBoost:{tags:{'家庭':2,'健康':1}}, gainMul:{health:1.08} } },
    { no:32, id:'t032', rarity:'普通', name:'会修小东西', desc:'动手类事件更容易', effects:{ weightBoost:{tags:{'动手':2}}, gainMul:{money:1.06} } },
    { no:33, id:'t033', rarity:'普通', name:'爱读书', desc:'学习收益略增，社交权重略降', effects:{ gainMul:{fame:1.08}, weightBoost:{tags:{'学习':2}}, weightPenalty:{tags:{'社交':2}} } },
    { no:34, id:'t034', rarity:'普通', name:'会画画', desc:'艺术类事件更容易', effects:{ weightBoost:{tags:{'艺术':3}}, checkBonus:{tag:{'艺术':1}} } },
    { no:35, id:'t035', rarity:'普通', name:'会唱歌', desc:'社交表演类事件更容易', effects:{ weightBoost:{tags:{'艺术':2,'表达':2}}, checkBonus:{attr:'charm'} } },
    { no:36, id:'t036', rarity:'普通', name:'爱种东西', desc:'耐心健康略增', effects:{ gainMul:{health:1.08,mood:1.06}, attrStart:{will:1} } },
    { no:37, id:'t037', rarity:'普通', name:'会照顾人', desc:'家庭关系类事件更容易', effects:{ weightBoost:{tags:{'家庭':2,'关系':1}}, gainMul:{rel:1.08} } },
    { no:38, id:'t038', rarity:'普通', name:'会存钱', desc:'金钱留存略增，享乐事件权重略降', effects:{ lossMul:{money:0.85}, weightPenalty:{tags:{'享乐':2}} } },
    { no:39, id:'t039', rarity:'普通', name:'不晕车', desc:'出行检定+1', effects:{ checkBonus:{tag:{'冒险':1,'出行':1}} } },
    { no:40, id:'t040', rarity:'普通', name:'睡得好', desc:'健康恢复略增', effects:{ gainMul:{health:1.12}, decayMul:{health:0.92} } },
    { no:41, id:'t041', rarity:'普通', name:'反应快', desc:'危机类检定+1', effects:{ checkBonus:{tag:{'冒险':1,'检查':1}}, warning:0 } },
    { no:42, id:'t042', rarity:'普通', name:'会模仿', desc:'学习社交技能略增', effects:{ gainMul:{fame:1.06,rel:1.05}, expGain:1.1 } },
    { no:43, id:'t043', rarity:'普通', name:'爱干净', desc:'健康略增，社交略增', effects:{ resStart:{health:3,rel:2}, gainMul:{health:1.05} } },
    { no:44, id:'t044', rarity:'普通', name:'不怕生', desc:'社交检定+1', effects:{ checkBonus:{attr:'charm'} } },
    { no:45, id:'t045', rarity:'普通', name:'会排队', desc:'耐心略增，机会型事件权重略降', effects:{ attrStart:{will:1}, weightPenalty:{tags:{'冒险':2}} } },

    /* ===== 稀有 30 ===== */
    { no:46, id:'eidetic', rarity:'稀有', name:'过目不忘', desc:'学习收益增加，考试检定+2', effects:{ checkBonus:{attr:'intel',tag:{'学习':2}}, gainMul:{fame:1.25}, expGain:1.2, weightBoost:{tags:{'学习':2}} } },
    { no:47, id:'charmer', rarity:'稀有', name:'天生丽质', desc:'魅力+2，外貌类事件成功率增加，关注类事件变多', effects:{ attrStart:{charm:2}, checkBonus:{attr:'charm',tag:{'恋爱':1}}, gainMul:{rel:1.2}, weightBoost:{tags:{'恋爱':3,'表达':2}} } },
    { no:48, id:'t048', rarity:'稀有', name:'商业嗅觉', desc:'投资创业收益增加，亏损风险略增', effects:{ gainMul:{money:1.3}, lossMul:{money:1.12}, weightBoost:{tags:{'财富':3,'创业':2}} } },
    { no:49, id:'t049', rarity:'稀有', name:'贵人缘', desc:'每局2次失败补救，每阶段最多1次', effects:{ failRescue:2, stageMaxRescue:1 } },
    { no:50, id:'t050', rarity:'稀有', name:'危机直觉', desc:'每阶段1次危险预警，只提示不直接免伤', effects:{ warning:1 } },
    { no:51, id:'t051', rarity:'稀有', name:'复盘大师', desc:'同类失败后下次检定+2，只对同类事件生效', effects:{ reviewBonus:2 } },
    { no:52, id:'t052', rarity:'稀有', name:'谈判专家', desc:'薪资交易结果+15%', effects:{ gainMul:{money:1.15}, checkBonus:{tag:{'职业':1,'财富':1}} } },
    { no:53, id:'t053', rarity:'稀有', name:'铁胃', desc:'健康负面效果降低', effects:{ lossMul:{health:0.6}, weightPenalty:{tags:{'患病':2}} } },
    { no:54, id:'t054', rarity:'稀有', name:'运动细胞', desc:'运动类检定+2', effects:{ checkBonus:{attr:'body',tag:{'体质':2}}, attrStart:{body:1} } },
    { no:55, id:'t055', rarity:'稀有', name:'音乐细胞', desc:'表演社交类事件更容易', effects:{ weightBoost:{tags:{'艺术':3,'表达':2}}, checkBonus:{tag:{'艺术':1}} } },
    { no:56, id:'t056', rarity:'稀有', name:'语言天赋', desc:'外语学习收益增加', effects:{ gainMul:{fame:1.18}, expGain:1.15, checkBonus:{tag:{'学习':1}} } },
    { no:57, id:'t057', rarity:'稀有', name:'数理直觉', desc:'理科学习收益增加', effects:{ checkBonus:{attr:'intel',tag:{'学习':1}}, gainMul:{fame:1.15}, expGain:1.15 } },
    { no:58, id:'t058', rarity:'稀有', name:'空间感', desc:'方向建造类检定+1', effects:{ checkBonus:{tag:{'冒险':1,'动手':1}} } },
    { no:59, id:'t059', rarity:'稀有', name:'共情力', desc:'关系修复更容易，情绪事件更敏感', effects:{ gainMul:{rel:1.2}, lossMul:{mood:0.82}, weightBoost:{tags:{'关系':2,'情绪':2}} } },
    { no:60, id:'t060', rarity:'稀有', name:'领导气质', desc:'团队管理类事件更容易，独处事件权重略降', effects:{ weightBoost:{tags:{'领导':3,'职业':2}}, weightPenalty:{tags:{'独处':3}}, checkBonus:{attr:'charm'} } },
    { no:61, id:'t061', rarity:'稀有', name:'手速快', desc:'操作打工类事件更容易', effects:{ weightBoost:{tags:{'打工':3,'动手':2}}, gainMul:{money:1.12} } },
    { no:62, id:'t062', rarity:'稀有', name:'抗压', desc:'压力损失降低', effects:{ lossMul:{mood:0.7,health:0.9}, floorGuard:{mood:20} } },
    { no:63, id:'t063', rarity:'稀有', name:'理财手感', desc:'投资稳健收益略增', effects:{ gainMul:{money:1.16}, lossMul:{money:0.88}, weightBoost:{tags:{'理财':3}} } },
    { no:64, id:'t064', rarity:'稀有', name:'人脉磁铁', desc:'社交事件权重增加', effects:{ weightBoost:{tags:{'社交':4,'关系':2}}, gainMul:{rel:1.1} } },
    { no:65, id:'t065', rarity:'稀有', name:'考试运', desc:'考试检定+1，大失败概率略增', effects:{ checkBonus:{tag:{'学习':1}}, critFailAdd:0.05 } },
    { no:66, id:'t066', rarity:'稀有', name:'手气好', desc:'抽奖随机事件更容易', effects:{ weightBoost:{tags:{'冒险':3,'机会':2}}, checkBonus:{attr:'luck'} } },
    { no:67, id:'t067', rarity:'稀有', name:'直觉准', desc:'隐藏信息提示，不显示具体数值', effects:{ hiddenHint:true } },
    { no:68, id:'t068', rarity:'稀有', name:'学得快', desc:'技能学习收益增加', effects:{ expGain:1.3, gainMul:{fame:1.12} } },
    { no:69, id:'t069', rarity:'稀有', name:'恢复快', desc:'健康恢复增加', effects:{ gainMul:{health:1.4}, decayMul:{health:0.9} } },
    { no:70, id:'t070', rarity:'稀有', name:'会藏拙', desc:'被针对概率降低，声望增长略慢', effects:{ weightPenalty:{tags:{'冲突':3}}, gainMul:{fame:0.85}, lossMul:{rel:0.9} } },
    { no:71, id:'t071', rarity:'稀有', name:'察言观色', desc:'社交检定+1', effects:{ checkBonus:{attr:'charm',tag:{'社交':1}}, hiddenHint:true } },
    { no:72, id:'t072', rarity:'稀有', name:'守口如瓶', desc:'秘密类事件更安全，社交机会略降', effects:{ lossMul:{rel:0.85,fame:0.85}, weightPenalty:{tags:{'社交':2}}, hiddenHint:true } },
    { no:73, id:'t073', rarity:'稀有', name:'执行力', desc:'计划任务收益增加，创意事件略降', effects:{ gainMul:{money:1.15,fame:1.12}, weightPenalty:{tags:{'创意':2}} } },
    { no:74, id:'t074', rarity:'稀有', name:'创意脑', desc:'创意类事件更容易，执行类略降', effects:{ weightBoost:{tags:{'创意':4,'艺术':2}}, weightPenalty:{tags:{'职业':2}}, checkBonus:{tag:{'艺术':1}} } },
    { no:75, id:'t075', rarity:'稀有', name:'稳心态', desc:'心情下限提高', effects:{ floorGuard:{mood:35}, lossMul:{mood:0.8} } },

    /* ===== 史诗 18 ===== */
    { no:76, id:'t076', rarity:'史诗', name:'重生记忆', desc:'每局3次未来倾向提示，只给倾向不给完整结果', effects:{ trendHint:3 } },
    { no:77, id:'t077', rarity:'史诗', name:'逆商', desc:'失败心情损失减半，经验+1', effects:{ lossMul:{mood:0.5}, expGain:1.25, reviewBonus:1 } },
    { no:78, id:'t078', rarity:'史诗', name:'时间管理', desc:'每年多1个行动机会，健康衰减略增', effects:{ extraAction:1, decayMul:{health:1.12} } },
    { no:79, id:'t079', rarity:'史诗', name:'系统面板', desc:'显示隐藏成功率和属性修正，不直接加数值', effects:{ showOdds:true } },
    { no:80, id:'ironbody', rarity:'史诗', name:'铁人', desc:'健康下限提高，受伤恢复增加，心情恢复略慢', effects:{ floorGuard:{health:35}, gainMul:{health:1.35}, lossMul:{health:0.55}, attrStart:{body:2}, resStart:{health:8} } },
    { no:81, id:'grit', rarity:'史诗', name:'钢铁意志', desc:'意志检定+2，社交柔性略降', effects:{ checkBonus:{attr:'will'}, gainMul:{rel:0.9}, floorGuard:{mood:25}, lossMul:{mood:0.7} } },
    { no:82, id:'t082', rarity:'史诗', name:'超强恢复', desc:'健康恢复×1.5', effects:{ gainMul:{health:1.5}, decayMul:{health:0.85} } },
    { no:83, id:'t083', rarity:'史诗', name:'社交直觉', desc:'社交事件成功率增加，独处收益略降', effects:{ checkBonus:{attr:'charm',tag:{'社交':2}}, gainMul:{fame:0.9}, weightBoost:{tags:{'社交':3}} } },
    { no:84, id:'t084', rarity:'史诗', name:'财富直觉', desc:'投资成功率增加，亏损幅度略增', effects:{ checkBonus:{tag:{'财富':2,'理财':2}}, gainMul:{money:1.25}, lossMul:{money:1.15} } },
    { no:85, id:'t085', rarity:'史诗', name:'危机预判', desc:'每阶段1次避免大失败', effects:{ avoidCritical:1 } },
    { no:86, id:'t086', rarity:'史诗', name:'学习机器', desc:'学习收益×1.3，社交权重略降', effects:{ gainMul:{fame:1.3}, expGain:1.3, weightBoost:{tags:{'学习':3}}, weightPenalty:{tags:{'社交':2}} } },
    { no:87, id:'t087', rarity:'史诗', name:'天生领导', desc:'团队管理事件更容易，独处事件权重略降', effects:{ weightBoost:{tags:{'领导':4,'职业':3}}, weightPenalty:{tags:{'独处':4}}, checkBonus:{attr:'charm',tag:{'职业':1}} } },
    { no:88, id:'t088', rarity:'史诗', name:'记忆宫殿', desc:'学习考试检定+2，精神压力略增', effects:{ checkBonus:{attr:'intel',tag:{'学习':2}}, lossMul:{mood:1.1} } },
    { no:89, id:'t089', rarity:'史诗', name:'情绪稳定', desc:'心情损失降低，共情事件略降', effects:{ lossMul:{mood:0.6}, floorGuard:{mood:30}, weightPenalty:{tags:{'情绪':2}} } },
    { no:90, id:'t090', rarity:'史诗', name:'资源整合', desc:'多资源事件收益增加，精力消耗略增', effects:{ gainMul:{money:1.2,rel:1.15,fame:1.15}, lossMul:{health:1.1} } },
    { no:91, id:'t091', rarity:'史诗', name:'事件预感', desc:'提前1年看到趋势，不显示完整结果', effects:{ nextTrend:true } },
    { no:92, id:'t092', rarity:'史诗', name:'快速成长', desc:'经验收益增加，健康衰减略增', effects:{ expGain:1.5, decayMul:{health:1.18} } },
    { no:93, id:'t093', rarity:'史诗', name:'风险免疫', desc:'每局1次免疫负面结果，随机属性-1', effects:{ immunity:1, immuneCostAttr:1 } },

    /* ===== 传说 10 ===== */
    { no:94, id:'t094', rarity:'传说', name:'天选之人', desc:'每局1次致命失败改险胜，随机属性-1', effects:{ critSave:1, critSaveCostAttr:1, checkBonus:{all:1} } },
    { no:95, id:'lucky', rarity:'传说', name:'气运之子', desc:'幸运+3，稀有事件权重增加，诅咒天赋权重增加', effects:{ attrStart:{luck:3}, checkBonus:{all:2}, weightBoost:{tags:{'机会':3,'冒险':2}}, rareEventBoost:2, curseWeightBoost:2 } },
    { no:96, id:'t096', rarity:'传说', name:'涅槃', desc:'死亡或重大失败后复活一次，健康上限降低', effects:{ revive:1, healthCapDrop:15, lossMul:{health:0.7} } },
    { no:97, id:'t097', rarity:'传说', name:'剧本感知', desc:'显示结果倾向好/坏/未知，不显示数值', effects:{ resultTone:true } },
    { no:98, id:'t098', rarity:'传说', name:'商业帝王', desc:'创业投资收益×1.5，亏损风险增加', effects:{ gainMul:{money:1.5}, lossMul:{money:1.3}, weightBoost:{tags:{'财富':4,'创业':3}} } },
    { no:99, id:'t099', rarity:'传说', name:'魅力光环', desc:'社交检定+2，关注类事件增加', effects:{ checkBonus:{attr:'charm',tag:{'社交':2}}, weightBoost:{tags:{'恋爱':3,'表达':3,'社交':2}}, attrStart:{charm:1} } },
    { no:100, id:'t100', rarity:'传说', name:'命运改写', desc:'每局1次重选关键选项，付出声望代价', effects:{ rerollKey:1 } },
    { no:101, id:'t101', rarity:'传说', name:'时间富翁', desc:'每年额外1行动且健康衰减降低，金钱收益略降', effects:{ extraAction:1, decayMul:{health:0.8}, gainMul:{money:0.9} } },
    { no:102, id:'t102', rarity:'传说', name:'全知视角', desc:'显示隐藏条件，心情易受真相影响', effects:{ showConditions:true, lossMul:{mood:1.2}, hiddenHint:true } },
    { no:103, id:'t103', rarity:'传说', name:'因果律', desc:'可锁定一条因果链强化，其他因果链弱化', effects:{ chainLock:true } },

    /* ===== 诅咒 5 ===== */
    { no:104, id:'curse_socialphobia', rarity:'诅咒', curse:true, name:'社恐', desc:'社交检定-2，独处学习收益略增', effects:{ checkPenalty:{attr:'charm',tag:{'社交':2}}, gainMul:{fame:1.1}, weightPenalty:{tags:{'社交':3}}, weightBoost:{tags:{'独处':2}} } },
    { no:105, id:'curse_unlucky', rarity:'诅咒', curse:true, name:'倒霉蛋', desc:'大失败概率增加，幸运-2', effects:{ attrStart:{luck:-2}, critFailAdd:0.14, lossMul:{money:1.15} } },
    { no:106, id:'curse_fragile', rarity:'诅咒', curse:true, name:'玻璃心', desc:'心情损失增加30%，共情+1', effects:{ lossMul:{mood:1.3}, checkBonus:{tag:{'关系':1}} } },
    { no:107, id:'curse_sickly', rarity:'诅咒', curse:true, name:'体弱多病', desc:'健康衰减增加20%，患病概率增加', effects:{ decayMul:{health:1.2}, lossMul:{health:1.2}, weightBoost:{tags:{'患病':3}} } },
    { no:108, id:'curse_spendthrift', rarity:'诅咒', curse:true, name:'冲动消费', desc:'金钱留存降低15%，享乐事件权重增加', effects:{ lossMul:{money:1.15}, gainMul:{money:0.85}, weightBoost:{tags:{'享乐':4}} } }
  ];

  // 兼容 v1 存档的旧天赋 ID 映射（v1 的五个 ID 直接复用同名升级版）
  var LEGACY_TALENT_IDS = ['eidetic', 'ironbody', 'charmer', 'lucky', 'grit'];

  global.LIFE_TALENTS = {
    list: TALENTS,
    normal: TALENTS.filter(function (t) { return t.rarity === '普通'; }),
    rare: TALENTS.filter(function (t) { return t.rarity === '稀有'; }),
    epic: TALENTS.filter(function (t) { return t.rarity === '史诗'; }),
    legendary: TALENTS.filter(function (t) { return t.rarity === '传说'; }),
    curses: TALENTS.filter(function (t) { return t.curse; }),
    legacyIds: LEGACY_TALENT_IDS,
    byId: function (id) {
      for (var i = 0; i < TALENTS.length; i++) if (TALENTS[i].id === id) return TALENTS[i];
      return null;
    },
    rarityWeight: function (rarity) {
      return { '普通': 100, '稀有': 42, '史诗': 16, '传说': 6, '诅咒': 10 }[rarity] || 10;
    }
  };
})(window);
