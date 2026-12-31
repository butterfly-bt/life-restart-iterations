/* 由 tools/gen_xx_core.js 根据数据种子生成，运行期只读数据表；界面不展示数据表 */
(function (global) {
  global.LIFE_XX_DATA = {
  "mode": "xiuxian",
  "version": 1,
  "saveKey": "life_xiuxian_save_v1",
  "startAge": 0,
  "stages": [
    {
      "name": "幼年",
      "min": 0,
      "max": 10
    },
    {
      "name": "少年",
      "min": 11,
      "max": 18
    },
    {
      "name": "青年",
      "min": 19,
      "max": 35
    },
    {
      "name": "壮年",
      "min": 36,
      "max": 60
    },
    {
      "name": "中年",
      "min": 61,
      "max": 120
    },
    {
      "name": "老年",
      "min": 121,
      "max": 300
    },
    {
      "name": "高龄",
      "min": 301,
      "max": 1000
    }
  ],
  "realms": [
    {
      "name": "淬体",
      "threshold": 100,
      "lifespan": 100,
      "difficulty": 26,
      "fail": {
        "cult": 20,
        "label": "轻伤",
        "body": -1,
        "mood": -4
      }
    },
    {
      "name": "炼气",
      "threshold": 500,
      "lifespan": 150,
      "difficulty": 48,
      "fail": {
        "cult": 80,
        "lifespan": 5,
        "label": "寿元受损"
      }
    },
    {
      "name": "筑基",
      "threshold": 2000,
      "lifespan": 250,
      "difficulty": 80,
      "fail": {
        "cult": 300,
        "label": "重伤",
        "body": -2
      }
    },
    {
      "name": "金丹",
      "threshold": 8000,
      "lifespan": 400,
      "difficulty": 120,
      "fail": {
        "cult": 1000,
        "lifespan": 20,
        "label": "重伤"
      }
    },
    {
      "name": "元婴",
      "threshold": 25000,
      "lifespan": 650,
      "difficulty": 175,
      "fail": {
        "cult": 3000,
        "demon": 12,
        "label": "心魔劫"
      }
    },
    {
      "name": "化神",
      "threshold": 80000,
      "lifespan": 1000,
      "difficulty": 240,
      "fail": {
        "cult": 10000,
        "dao": -2,
        "demon": 8,
        "label": "道心受损"
      }
    }
  ],
  "attrs": [
    {
      "key": "body",
      "name": "体质",
      "desc": "肉身根基，影响气血与近身搏杀"
    },
    {
      "key": "spirit",
      "name": "神识",
      "desc": "神魂强弱，影响术法与探查"
    },
    {
      "key": "charm",
      "name": "魅力",
      "desc": "仪态气度，影响人缘与情缘"
    },
    {
      "key": "family",
      "name": "家境",
      "desc": "出身底蕴，影响初始资源与功法"
    },
    {
      "key": "luck",
      "name": "运气",
      "desc": "冥冥气运，影响机缘与检定"
    },
    {
      "key": "dao",
      "name": "道心",
      "desc": "求道之心，抵御心魔与突破关隘"
    },
    {
      "key": "comp",
      "name": "悟性",
      "desc": "领悟之资，影响修炼与功法参悟"
    },
    {
      "key": "bone",
      "name": "根骨",
      "desc": "先天根骨，影响修为积累与寿元"
    },
    {
      "key": "apt",
      "name": "资质",
      "desc": "灵根资质，影响闭关效率与突破"
    }
  ],
  "resources": [
    {
      "key": "stones",
      "name": "灵石",
      "desc": "修仙界通行货币"
    },
    {
      "key": "lifespan",
      "name": "寿元",
      "desc": "剩余寿数，归零即寿尽"
    },
    {
      "key": "mood",
      "name": "心情",
      "desc": "心境起伏，影响心魔"
    },
    {
      "key": "fame",
      "name": "声望",
      "desc": "修仙界名声"
    },
    {
      "key": "rel",
      "name": "关系",
      "desc": "人情牵绊与道侣情缘"
    },
    {
      "key": "demon",
      "name": "心魔",
      "desc": "心魔值，过高则遭反噬"
    },
    {
      "key": "align",
      "name": "正魔值",
      "desc": "正负代表正道与魔道倾向"
    }
  ],
  "retreatYears": [
    1,
    3,
    5,
    10,
    30,
    50,
    100
  ],
  "endings": [
    {
      "id": "ascend",
      "name": "飞升",
      "priority": 120,
      "title": "白日飞升",
      "text": "天门开于云海之上，霞光垂落千里。你回望此世山河与旧人，拂去肩上尘霜，一步踏出此界。仙乐渐远，只余人间传说。",
      "epitaph": "大道已成，飞升上界"
    },
    {
      "id": "demon",
      "name": "心魔噬体",
      "priority": 115,
      "title": "心魔噬体",
      "text": "心魔在识海中化作你的模样，笑着替你做了最后一个决定。那一日你气息尽乱，道基崩毁，只剩一地无人敢近的魔气。",
      "epitaph": "心魔未除，反噬其身"
    },
    {
      "id": "fall",
      "name": "道消",
      "priority": 112,
      "title": "道消身陨",
      "text": "道心碎裂时没有雷声，只有一瞬间的寂静。你握了半生的道，终究没能握住自己，临终前想起的却是很久以前的一缕晨雾。",
      "epitaph": "道心已碎，身死道消"
    },
    {
      "id": "lifespan",
      "name": "寿尽",
      "priority": 100,
      "title": "油尽灯枯",
      "text": "寿元耗尽的那一刻，你坐在洞府门前看完最后一场落日。修行路上争过、求过、悔过，到头来天地依旧，只是不再有你。",
      "epitaph": "寿元归零，坐化洞府"
    },
    {
      "id": "demonic",
      "name": "魔化",
      "priority": 90,
      "title": "堕入魔道",
      "text": "你以鲜血铺路，以因果为薪，终于走到无人敢拦之处。可镜中人眼中再无当年的清亮，只剩一片翻涌不息的魔焰。",
      "epitaph": "正魔值尽负，魔化此身"
    },
    {
      "id": "siege",
      "name": "被正道围剿",
      "priority": 86,
      "title": "正道围剿",
      "text": "山门外钟声连响九遍，正道修士结阵而来。你负手立于崖前，身后是滔天魔气，身前是千夫所指。此战没有退路。",
      "epitaph": "群起攻之，身死道消"
    },
    {
      "id": "backlash",
      "name": "被魔道反噬",
      "priority": 84,
      "title": "魔道反噬",
      "text": "你收下的魔功在某个夜里苏醒，万千厉魂从丹田反扑上来。你曾以为驾驭得了它，直到它张口叫出你的名字。",
      "epitaph": "魔功噬主，尸骨无存"
    },
    {
      "id": "karma",
      "name": "因果缠身",
      "priority": 80,
      "title": "因果缠身",
      "text": "旧年的恩怨、欠下的承诺、结下的仇与债，在最后几年一并找上门来。你躲得开一个人，却躲不开自己种下的因。",
      "epitaph": "因果未清，劫数难逃"
    },
    {
      "id": "sect",
      "name": "宗门之主",
      "priority": 70,
      "title": "执掌宗门",
      "text": "宗门大殿的长明灯为你亮到天明。你接过掌门印时，山门内外万人俯首，昔年那个站在灵田边的小孩，终于成了别人的参天树。",
      "epitaph": "声望极盛，执掌一宗"
    },
    {
      "id": "duet",
      "name": "双修圆满",
      "priority": 68,
      "title": "双修圆满",
      "text": "你与他（她）并肩走过雷劫与长夜。后来有人问起大道何在，你们只指了指彼此，又指了指远处的山与云。",
      "epitaph": "道侣同心，双修圆满"
    },
    {
      "id": "hermit",
      "name": "隐居",
      "priority": 60,
      "title": "归隐青山",
      "text": "你在无名青山结庐，种药、听风、看云。偶有后辈寻来求道，你只递上一壶茶，说大道不在远处，就在你手中这杯茶里。",
      "epitaph": "洗尽铅华，归隐青山"
    },
    {
      "id": "wander",
      "name": "散修终老",
      "priority": 58,
      "title": "散修终老",
      "text": "一生无门无派，来去由心。你在人间坊市留下几段传闻，也在荒山野岭埋过几坛旧酒。临终时无人送行，却有满山松风。",
      "epitaph": "无门无派，散修一生"
    },
    {
      "id": "mortal",
      "name": "凡俗一生",
      "priority": 55,
      "title": "凡俗一生",
      "text": "你没能踏上更高的仙途，只守着几亩灵田、一间老屋过完此生。子孙绕膝时你偶尔想起那年测灵根的光，笑了笑，也没有遗憾。",
      "epitaph": "仙缘浅薄，凡俗终老"
    },
    {
      "id": "battle",
      "name": "兵解",
      "priority": 52,
      "title": "兵解归天",
      "text": "最后一战里你散了元婴，以一身修为换得对手同退。有人说你傻，你却说修行一场，能自己选个收场，已是难得。",
      "epitaph": "战力耗尽，兵解归天"
    }
  ]
};
})(window);
