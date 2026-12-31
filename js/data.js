/* 纯文字人生重启模拟器 - 数据表（无硬编码流程，全部由引擎解析） */
(function (global) {
  'use strict';

  var DATA = {
    version: 3,
    startAge: 1,
    maxAge: 85,
    // 总结型结局只在超过寿命上限（maxAge）时判定；此前只有健康归零、
    // 玩家主动结束或事件明确指定结局才会结束游戏，结婚只写因果标签
    endingCheckAge: 86,

    surnames: ['林', '陈', '周', '苏', '许', '沈', '江', '陆', '顾', '叶', '唐', '宋', '程', '何', '方', '夏', '秦', '温', '白', '孟'],
    givenNames: ['知远', '清和', '明澈', '见山', '予安', '星禾', '书言', '望舒', '时雨', '景行', '南乔', '亦舟', '云舒', '怀瑾', '朝夕', '子墨', '听澜', '临风', '思齐', '若谷', '长宁', '初夏', '远舟', '昭月'],
    birthplaces: ['南方小城', '北方老街', '江边小镇', '山脚村落', '省城郊区', '海边县城'],

    // 六维属性
    attrs: [
      { key: 'body', name: '体质', desc: '身体底子与抗压能力' },
      { key: 'intel', name: '智力', desc: '学习与判断力' },
      { key: 'charm', name: '魅力', desc: '表达与人缘' },
      { key: 'family', name: '家境', desc: '出身与初始资源' },
      { key: 'luck', name: '运气', desc: '际遇与意外偏移' },
      { key: 'will', name: '意志', desc: '坚持与抉择定力' }
    ],

    // 五项资源
    resources: [
      { key: 'money', name: '金钱', unit: '元' },
      { key: 'health', name: '健康', unit: '' },
      { key: 'mood', name: '心情', unit: '' },
      { key: 'fame', name: '声望', unit: '' },
      { key: 'rel', name: '关系', unit: '' }
    ],

    // 职业系统数据表（职业硬状态与工资公式均由引擎读取本表计算）
    career: {
      retireAge: 60,
      maxRetireAge: 63,
      coolingYears: 2,
      pensionRate: 0.35,
      minPension: 12000,
      // 职位等级基础工资（游戏内金钱/年）
      levels: ['普通岗', '技术岗', '管理岗', '高管'],
      baseByLevel: { '普通岗': 50000, '技术岗': 100000, '管理岗': 200000, '高管': 500000 },
      attrWeight: { intel: 0.03, charm: 0.02 },
      seniorityRate: 0.03,
      seniorityCap: 2.0,
      debtCollectMin: 200,
      debtCollectRate: 0.01,
      fireMoodLoss: 6,
      fireCost: 1500,
      companies: ['星河科技', '远山制造', '青禾传媒', '恒泰金融', '云帆物流', '明远咨询', '长川医药',
        '北辰实业', '南风设计', '启明教育', '海岳贸易', '禾木食品', '锦程建筑', '安澜保险', '知行软件',
        '鼎新电子', '和光能源', '万青零售', '云梯网络', '正衡会计'],
      positions: {
        '普通岗': ['行政专员', '业务专员', '客服专员', '门店主管'],
        '技术岗': ['研发工程师', '数据分析师', '设计师', '技术主管'],
        '管理岗': ['部门经理', '项目经理', '区域总监', '运营负责人'],
        '高管': ['副总经理', '总经理', '执行总裁', '合伙人']
      },
      civilCompany: '市直机关',
      civilPosition: '科员',
      jobStatusLabels: { '无业': '无业', '在职': '在职', '离职冷静期': '离职冷静期', '退休': '退休' }
    },

    // 倾向标签与因果标签释义
    tagInfo: {
      '学习': '把时间押在书本与考场上的选择',
      '打工': '用劳动换取现金与社会经验',
      '社交': '主动经营人与人之间的连接',
      '锻炼': '投资身体、耐力与竞技状态',
      '恋爱': '把情感与亲密关系放在台前',
      '躺平': '降低欲望，回避竞争与消耗',
      '家庭': '把家人与责任置于个人之前',
      '创业': '承担风险，试图自己掌控命运',
      '冒险': '在信息不足时押注高波动机会',
      '竞赛获奖': '曾有赛场战绩，会被后来的学业事件提及',
      '近视': '长期苦读留下的身体印记',
      '社会经验': '吃过亏也见过世面，能识破部分套路',
      '被骗': '一次代价不轻的教训',
      '人脉': '若干年后仍可调用的旧日关系',
      '运动员': '体能被认可，通往训练与受伤的分支',
      '旧伤': '年轻时透支留下的隐患',
      '恋人': '一段正在进行的感情',
      '已婚': '与某人结为伴侣',
      '分手': '一段感情体面或不体面地结束',
      '名校': '学历敲门砖已经握在手里',
      '创业起步': '你拥有了自己的第一摊事业',
      '合伙背叛': '曾被信任的人辜负',
      '事业有成': '时代风口被你抓住',
      '扛起家计': '为家庭承担过实际压力',
      '入职': '正式进入一家公司或单位任职',
      '离职': '主动离开岗位，进入离职冷静期',
      '被离职': '被裁员、公司倒闭或跳槽失败后被辞退',
      '跳槽': '换到新公司、新职位重新开始',
      '升职': '职位等级获得提升',
      '退休': '办理退休手续，改领养老金'
    },

    // 5 个天赋：checkBonus 直接参与检定，mods 直接改写结算
    talents: [
      {
        id: 'eidetic',
        name: '过目不忘',
        desc: '智力检定 +2；学习、竞赛类正收益提升 30%。',
        checkBonus: { intel: 2 },
        mods: { tagGainMul: { '学习': 1.3, '竞赛获奖': 1.3 } },
        startup: { attrs: { intel: 1 } }
      },
      {
        id: 'ironbody',
        name: '天生体魄',
        desc: '体质 +2，体质检定 +2；健康损失减半。',
        checkBonus: { body: 2 },
        mods: { healthLossMul: 0.5 },
        startup: { attrs: { body: 2 }, res: { health: 8 } }
      },
      {
        id: 'charmer',
        name: '人间烟火',
        desc: '魅力 +2，魅力检定 +2；社交、恋爱成功时关系额外 +2。',
        checkBonus: { charm: 2 },
        mods: { relGainBonus: { '社交': 2, '恋爱': 2 } },
        startup: { attrs: { charm: 2 }, res: { rel: 5 } }
      },
      {
        id: 'lucky',
        name: '锦鲤体质',
        desc: '运气 +2，所有检定 +2；检定失败时 35% 概率改为险过。',
        checkBonus: { all: 2 },
        mods: { luckySave: 0.35 },
        startup: { attrs: { luck: 2 } }
      },
      {
        id: 'grit',
        name: '逆境求生',
        desc: '意志 +2，意志检定 +2；失败时的负面结算减半，低谷有保护。',
        checkBonus: { will: 2 },
        mods: { failPenaltyMul: 0.5, floorGuard: { health: 25, mood: 25 } },
        startup: { attrs: { will: 2 }, res: { mood: 6 } }
      }
    ],

    /* 条件语法（由 engine.js 统一求值，事件表只声明规则）：
       { tag:'学习', min:2 }  因果标签次数 >= min
       { attr:'intel', min:6 } 属性 >= min
       { res:'money', min:1000 } 资源 >= min
       { flag:'恋人' } 因果标记存在；{ notFlag:'已婚' }
       { talent:'eidetic' }
       { ageMin:6, ageMax:18 }
       { all:[cond,...] } / { any:[cond,...] } / { not:cond }
    */

    // 15 个年度主事件，每年只抽取 1 个
    events: [
      {
        id: 'exam_pressure',
        name: '考场与排名',
        minAge: 6,
        maxAge: 18,
        weight: 3,
        boost: [
          { cond: { tag: '学习', min: 2 }, weight: 3 },
          { cond: { tag: '躺平', min: 2 }, weight: 1 }
        ],
        titleBy: [
          { cond: { ageMax: 11 }, value: '测验本上的红叉' },
          { cond: { ageMin: 12, ageMax: 15 }, value: '月考排名贴出来了' },
          { cond: { ageMin: 16 }, value: '模拟考前的深夜' }
        ],
        textBy: [
          { cond: { tag: '学习', min: 4 }, value: '你已经连续几年把夜晚交给了习题册。这次成绩单贴出来时，前排有人低声念出了你的名字，也有人在悄悄比较谁退步得更多。' },
          { cond: { tag: '躺平', min: 2 }, value: '这段时间你交的卷子大多空着半页。老师把成绩单放在桌上，没有多说话，只问你接下来想怎么过。' },
          { cond: { ageMax: 11 }, value: '小学的测验发下来了，红笔圈出的错题比上次少了一些。放学前的教室很吵，公布排名时你忽然有点在意那个数字。' }
        ],
        defaultText: '又到考试季。教室里只剩翻纸的声音，黑板上写着倒计时，你握着笔，心里盘算这一年到底要怎么过。',
        options: [
          {
            id: 'study',
            label: '把错题一道道啃下来',
            tag: '学习',
            tags: ['学习'],
            check: { attr: 'intel', dc: 10 },
            success: { text: '你摸清了出题的路数，成绩往前挪了一大截，连老师都记住了你的名字。', mood: 3, fame: 2, attrs: { intel: 1 }, tags: ['学习'] },
            fail: { text: '熬了几个通宵，分数却没怎么动。你有点疲惫，但至少知道自己的边界在哪。', health: -5, mood: -5, tags: ['学习'] }
          },
          {
            id: 'group',
            label: '拉上同学组队复习',
            tag: '社交',
            tags: ['社交', '学习'],
            check: { attr: 'charm', dc: 9 },
            success: { text: '几个人在教室后排互相讲题，进度反而比一个人快。你顺手攒下了几位能说真话的朋友。', rel: 6, mood: 4, fame: 1, tags: ['社交', '人脉'] },
            fail: { text: '队伍越聊越散，最后只剩你一个人在整理笔记。好在没有耽误太多。', mood: -3, rel: -2, tags: ['学习'] }
          },
          {
            id: 'skip',
            label: '不争了，先放过自己',
            tag: '躺平',
            tags: ['躺平'],
            check: null,
            success: { text: '你把卷子塞进抽屉，去操场吹了整个下午的风。分数平平，但胸口松快了许多。', mood: 8, health: 4, fame: -1, tags: ['躺平'] }
          }
        ]
      },
      {
        id: 'childhood_field',
        name: '放学后的空地',
        minAge: 6,
        maxAge: 14,
        weight: 3,
        boost: [
          { cond: { tag: '锻炼', min: 1 }, weight: 3 },
          { cond: { tag: '社交', min: 1 }, weight: 2 }
        ],
        titleBy: [
          { cond: { tag: '锻炼', min: 2 }, value: '空地上的赛跑又开始了' },
          { cond: { tag: '社交', min: 2 }, value: '街角那群人又喊你一起去' }
        ],
        textBy: [
          { cond: { tag: '锻炼', min: 2 }, value: '这几年的奔跑让腿脚变得结实，巷口那帮孩子已经默认你是队里跑得最稳的一个。今天他们提议加一场障碍赛。' }
        ],
        defaultText: '放学铃响过，操场还没人收球，街角有人招呼着一起玩。夏天的风把衬衫吹得鼓起来，这一年似乎可以随便选一个方向。',
        options: [
          {
            id: 'run',
            label: '加入奔跑和爬杆',
            tag: '锻炼',
            tags: ['锻炼'],
            check: { attr: 'body', dc: 9 },
            success: { text: '你一路没掉队，落地时稳稳站住，连路过的体育老师都多看了一眼。', health: 6, mood: 5, attrs: { body: 1 }, tags: ['锻炼'] },
            fail: { text: '膝盖擦破了一块皮，回家路上你一瘸一拐，却还是笑得很开心。', health: -3, mood: 3, tags: ['锻炼'] }
          },
          {
            id: 'organize',
            label: '张罗大家分队玩游戏',
            tag: '社交',
            tags: ['社交'],
            check: { attr: 'charm', dc: 9 },
            success: { text: '你把规则讲得清清楚楚，谁都不肯先走。回家时好几个人约好明天还来。', rel: 6, mood: 4, tags: ['社交', '人脉'] },
            fail: { text: '为谁先挑人吵了半天，游戏没玩成，你只好一个人踢石子回家。', mood: -3, tags: ['社交'] }
          },
          {
            id: 'home',
            label: '早点回家帮着做饭',
            tag: '家庭',
            tags: ['家庭'],
            check: null,
            success: { text: '灶台边热气腾腾，饭桌上没人提成绩，只问你今天累不累。', rel: 5, mood: 4, health: 2, tags: ['家庭'] }
          }
        ]
      },
      {
        id: 'sports_day',
        name: '运动会与体测',
        minAge: 10,
        maxAge: 20,
        weight: 2,
        boost: [
          { cond: { tag: '锻炼', min: 1 }, weight: 4 },
          { cond: { attr: 'body', min: 7 }, weight: 2 },
          { cond: { flag: '运动员' }, weight: 2 }
        ],
        titleBy: [
          { cond: { flag: '运动员' }, value: '这一次，所有人都等着你上场' },
          { cond: { tag: '锻炼', min: 2 }, value: '报名表递到了你手里' }
        ],
        textBy: [
          { cond: { flag: '运动员' }, value: '上回的成绩还挂在公告栏里。这次接力赛缺一个压轴的，班长把报名表推到你面前，看台上已经有人在喊你的名字。' },
          { cond: { tag: '锻炼', min: 1 }, value: '这一年你没断过晨跑，跑道上风从耳边过去时，你第一次觉得自己能撑得比别人久一点。' }
        ],
        defaultText: '运动会要开始了。喇叭里一遍遍念着检录名单，有人跃跃欲试，有人把报名表往桌角一塞。',
        options: [
          {
            id: 'race',
            label: '报名长跑，拼一次名次',
            tag: '锻炼',
            tags: ['锻炼'],
            check: { attr: 'body', dc: 11 },
            success: { text: '最后两百米你咬着牙超了两个人，冲线时全场都在鼓掌。奖状被你压进书夹里，从此有人叫你「运动员」。', fame: 8, mood: 8, health: 3, attrs: { body: 1 }, tags: ['锻炼', '运动员'], flags: ['运动员'] },
            fail: { text: '跑到后半程岔了气，你还是挪到了终点。名次靠后，但肺活量确实比去年好。', health: -6, mood: -2, tags: ['锻炼'] }
          },
          {
            id: 'support',
            label: '去做后勤，给队友递水记账',
            tag: '社交',
            tags: ['社交'],
            check: { attr: 'charm', dc: 8 },
            success: { text: '你在场边忙了一整天，谁的水没拿、谁要换鞋都记得清楚，赛后大家拉着你去合影。', rel: 6, mood: 4, tags: ['社交', '人脉'] },
            fail: { text: '忙中出错把号码牌放混了，好在没人计较，只是自己有点懊恼。', mood: -2, tags: ['社交'] }
          },
          {
            id: 'absent',
            label: '借口身体不舒服，躲开人群',
            tag: '躺平',
            tags: ['躺平'],
            check: null,
            success: { text: '你躺在宿舍听完了广播里的加油声，安静是安静，就是傍晚有点空落落。', mood: 3, health: 2, rel: -2, tags: ['躺平'] }
          }
        ]
      },
      {
        id: 'first_parttime',
        name: '第一份兼职',
        minAge: 11,
        maxAge: 22,
        weight: 2,
        boost: [
          { cond: { tag: '打工', min: 1 }, weight: 3 },
          { cond: { res: 'money', max: 1200 }, weight: 3 },
          { cond: { flag: '社会经验' }, weight: -1 }
        ],
        titleBy: [
          { cond: { tag: '打工', min: 2 }, value: '熟门熟路的新活儿' },
          { cond: { res: 'money', max: 800 }, value: '钱包见底之后' }
        ],
        textBy: [
          { cond: { tag: '打工', min: 2 }, value: '这已经不是你第一次靠自己挣钱了。老板愿意把晚班交给你，也顺口提了个更来钱的门路：周末去夜市摆摊。' },
          { cond: { res: 'money', max: 800 }, value: '想买的东西买不起，家里也不好再多开口。街边小店贴着招聘，时薪不算高，但当天就能结。' }
        ],
        defaultText: '周末的街上人来人往。小店老板在门口擦玻璃，问你要不要来帮忙；同学则约你一起倒点小货赚差价。',
        options: [
          {
            id: 'shop',
            label: '去小店踏实打工',
            tag: '打工',
            tags: ['打工', '社会经验'],
            check: { attr: 'will', dc: 8 },
            success: { text: '你一站就是一整天，月底数着攒下的零钱，第一次明白钱是怎么一点点磨出来的。', money: 900, health: -3, mood: 1, tags: ['打工', '社会经验'], flags: ['社会经验'] },
            fail: { text: '手脚还不熟练，打碎了两只杯子，工资扣掉一截。但你也记牢了柜台上的规矩。', money: 300, mood: -4, tags: ['打工', '社会经验'], flags: ['社会经验'] }
          },
          {
            id: 'trade',
            label: '进货摆摊，赌一把差价',
            tag: '创业',
            tags: ['创业', '打工', '冒险'],
            check: { attr: 'luck', dc: 11 },
            success: { text: '进的小玩意儿意外受学生欢迎，两天就清空了货箱，你还摸到了一点挑货的门道。', money: 1800, fame: 2, mood: 5, tags: ['创业', '社会经验'], flags: ['社会经验'] },
            fail: { text: '雨下了一整周，货压在手里卖不动，本钱只回来一半。你第一次尝到亏钱的滋味。', money: -400, mood: -6, tags: ['创业', '社会经验'], flags: ['社会经验'] }
          },
          {
            id: 'save_energy',
            label: '不折腾，把周末留给自己',
            tag: '躺平',
            tags: ['躺平'],
            check: null,
            success: { text: '你睡到自然醒，在旧书店翻了一下午。钱没多，心却定下来了。', mood: 6, health: 3, tags: ['躺平'] }
          }
        ]
      },
      {
        id: 'social_clique',
        name: '社团与人脉',
        minAge: 12,
        maxAge: 24,
        weight: 2,
        boost: [
          { cond: { tag: '社交', min: 1 }, weight: 4 },
          { cond: { attr: 'charm', min: 6 }, weight: 2 },
          { cond: { flag: '人脉' }, weight: 2 }
        ],
        titleBy: [
          { cond: { flag: '人脉' }, value: '旧关系发来了一条消息' },
          { cond: { tag: '社交', min: 2 }, value: '你成了那个牵头的人' }
        ],
        textBy: [
          { cond: { flag: '人脉' }, value: '前几年认识的朋友忽然联系你，说有几个人想攒个局，问你能不能把大家凑起来。名单上有几张你很久没见过的面孔。' },
          { cond: { tag: '社交', min: 1 }, value: '因为爱张罗，你已经被默认成圈子里的联络人。这次活动办得好不好，多半要看你怎么安排。' }
        ],
        defaultText: '社团招新摆在走廊两侧，热闹得让人有点犹豫。加入、帮忙，还是继续当个路人，全在这一年的选择里。',
        options: [
          {
            id: 'host',
            label: '牵头办一场聚会，把人拢起来',
            tag: '社交',
            tags: ['社交'],
            check: { attr: 'charm', dc: 10 },
            success: { text: '场地、时间、谁和谁合得来都被你安排得妥帖。散场时有人说：「以后有事就找你。」', rel: 9, fame: 4, mood: 4, tags: ['社交', '人脉'], flags: ['人脉'] },
            fail: { text: '到场的人比预想少了一半，气氛有点尴尬，但你还是认识了两个聊得来的人。', rel: 2, mood: -3, tags: ['社交'] }
          },
          {
            id: 'helper',
            label: '不抢风头，默默帮人收拾摊子',
            tag: '社交',
            tags: ['社交', '家庭'],
            check: null,
            success: { text: '活动结束后你留下来擦桌子、搬椅子。负责人记下了你的名字，回头把一份稳妥的差事交给了你。', rel: 5, fame: 1, health: -1, tags: ['社交'] }
          },
          {
            id: 'alone',
            label: '谢绝所有邀约，回家待着',
            tag: '躺平',
            tags: ['躺平'],
            check: null,
            success: { text: '你推掉了两场聚会，一个人看书、煮面、早睡。清静是真的，消息也确实少了几条。', mood: 5, health: 3, rel: -3, tags: ['躺平'] }
          }
        ]
      },
      {
        id: 'campus_contest',
        name: '竞赛的邀请',
        minAge: 13,
        maxAge: 19,
        weight: 1,
        require: { tag: '学习', min: 2 },
        boost: [
          { cond: { tag: '学习', min: 4 }, weight: 5 },
          { cond: { flag: '竞赛获奖' }, weight: 3 },
          { cond: { talent: 'eidetic' }, weight: 2 }
        ],
        titleBy: [
          { cond: { flag: '竞赛获奖' }, value: '再战一次赛场' },
          { cond: { tag: '学习', min: 4 }, value: '老师把参赛名单一递到了你桌上' }
        ],
        textBy: [
          { cond: { flag: '竞赛获奖' }, value: '上次的奖状还贴在书桌前。指导老师问你还要不要冲更高一级的赛场，语气里带着期待，也带着对熬夜的提醒。' },
          { cond: { tag: '学习', min: 3 }, value: '连续几年的积累让老师盯上了你。备赛要占掉整个假期，而名次一旦拿下来，履历就会完全不同。' }
        ],
        defaultText: '一张竞赛通知贴在公告栏最显眼的位置。报名截止日期在三天后，你要不要再往深水里走一步？',
        options: [
          {
            id: 'go',
            label: '全力备赛，冲一个名次',
            tag: '学习',
            tags: ['学习', '冒险'],
            check: { attr: 'intel', dc: 12 },
            success: { text: '最后一道题解出来时，考场只剩你一个人还在写。几天后名单公布，你的名字排在前排，学校为你挂了横幅。', fame: 12, mood: 7, attrs: { intel: 1, will: 1 }, tags: ['学习', '竞赛获奖'], flags: ['竞赛获奖'] },
            fail: { text: '题目比想象中刁钻，你卡在最后一道题上。没拿到奖，眼睛却因为连夜刷题更涩了。', health: -7, mood: -6, tags: ['学习', '近视'], flags: ['近视'] }
          },
          {
            id: 'steady',
            label: '只做常规准备，不顺没把握的险',
            tag: '学习',
            tags: ['学习'],
            check: { attr: 'will', dc: 8 },
            success: { text: '你按部就班过完了基础题，虽没出挑，也没把身体熬垮。', mood: 2, health: 1, tags: ['学习'] },
            fail: { text: '临场还是乱了节奏，成绩平平。你记住了「准备得不够扎实」这五个字。', mood: -3, tags: ['学习'] }
          },
          {
            id: 'decline',
            label: '放下资料，这个假期不参加了',
            tag: '躺平',
            tags: ['躺平'],
            check: null,
            success: { text: '你把报名表留在了抽屉里，整个假期睡得踏实。老师惋惜地叹了口气，却没有责怪。', mood: 7, health: 5, fame: -2, tags: ['躺平'] }
          }
        ]
      },
      {
        id: 'nearsighted',
        name: '黑板变模糊了',
        minAge: 13,
        maxAge: 22,
        weight: 1,
        require: { any: [{ tag: '学习', min: 3 }, { flag: '竞赛获奖' }, { flag: '近视' }] },
        boost: [
          { cond: { tag: '学习', min: 5 }, weight: 5 },
          { cond: { flag: '竞赛获奖' }, weight: 3 },
          { cond: { tag: '躺平', min: 2 }, weight: -2 }
        ],
        titleBy: [
          { cond: { flag: '近视' }, value: '镜片又该换了' },
          { cond: { tag: '学习', min: 5 }, value: '坐在倒数第二排，字开始重影' }
        ],
        textBy: [
          { cond: { flag: '竞赛获奖' }, value: '备赛那阵子你常常熬到凌晨。如今坐在教室里，黑板上的公式总像蒙了一层雾，医生说是长期近距离用眼造成的。' },
          { cond: { tag: '学习', min: 4 }, value: '这几年的书摞起来快到窗台，字迹开始发虚。你在眼镜店门口站了很久，考虑要不要承认这件事。' }
        ],
        defaultText: '看远处时总要眯一会儿眼。母亲提醒你去验光，你嘴上应着，心里却盘算该不该为这件事停下节奏。',
        options: [
          {
            id: 'glasses',
            label: '配副眼镜，继续按节奏读书',
            tag: '学习',
            tags: ['学习', '近视'],
            check: null,
            success: { text: '镜片一戴上，世界重新清晰起来。你花掉一小笔钱，换回继续向前的时间。', money: -350, mood: 3, tags: ['学习', '近视'], flags: ['近视'] }
          },
          {
            id: 'endure',
            label: '硬扛着不戴，怕被人说闲话',
            tag: '意志',
            tags: ['学习', '近视'],
            check: { attr: 'will', dc: 11 },
            success: { text: '你靠记忆和坐姿硬撑了半年，成绩没掉，只是头痛的次数多了起来。', health: -4, mood: -1, attrs: { will: 1 }, tags: ['学习', '近视'], flags: ['近视'] },
            fail: { text: '看不清题目又不好意思开口，几次测验接连失误，夜里太阳穴跳得发疼。', health: -9, mood: -7, tags: ['学习', '近视'], flags: ['近视'] }
          },
          {
            id: 'slowdown',
            label: '借机把书合上，少熬点夜',
            tag: '躺平',
            tags: ['躺平', '近视'],
            check: null,
            success: { text: '你减少了夜读，眼睛舒服了不少，成绩退到中上游，人也重新有了精神。', health: 8, mood: 6, fame: -2, tags: ['躺平', '近视'], flags: ['近视'] }
          }
        ]
      },
      {
        id: 'first_crush',
        name: '心动信号',
        minAge: 14,
        maxAge: 28,
        weight: 2,
        boost: [
          { cond: { tag: '恋爱', min: 1 }, weight: 4 },
          { cond: { attr: 'charm', min: 6 }, weight: 2 },
          { cond: { res: 'rel', min: 55 }, weight: 2 },
          { cond: { flag: '恋人' }, weight: -3 }
        ],
        titleBy: [
          { cond: { tag: '恋爱', min: 2 }, value: '又有人让你心里一跳' },
          { cond: { flag: '分手' }, value: '分开之后，新的名字出现' }
        ],
        textBy: [
          { cond: { flag: '分手' }, value: '上一段感情过去有些日子了。有人在你必经的路口等了一回，笑着说「要不要一起喝杯东西」。' },
          { cond: { tag: '恋爱', min: 1 }, value: '你已经不是第一次面对这种心跳，只是这一次，对方看向你的眼神格外认真。' }
        ],
        defaultText: '有人总在你需要时递来一张纸条，或把伞往你这边偏了半寸。这份心意摆在面前，回应与否都由你决定。',
        options: [
          {
            id: 'confess',
            label: '认真开口，把心意说清楚',
            tag: '恋爱',
            tags: ['恋爱'],
            check: { attr: 'charm', dc: 10 },
            success: { text: '话刚说完，对方就笑了。那天回去的路好像短了一半，你们正式走在了一起。', rel: 10, mood: 9, tags: ['恋爱', '恋人'], flags: ['恋人'], clearFlags: ['分手'] },
            fail: { text: '对方愣了一下，委婉地说「先做朋友吧」。你没有纠缠，只是把那句话收好了。', mood: -6, rel: 1, tags: ['恋爱'] }
          },
          {
            id: 'friend',
            label: '先慢慢相处，不急着表态',
            tag: '社交',
            tags: ['社交', '恋爱'],
            check: { attr: 'intel', dc: 9 },
            success: { text: '你们聊了很久，从课程聊到以后想去哪里。关系没被贴上标签，却比谁都稳。', rel: 6, mood: 4, tags: ['社交', '恋人'], flags: ['恋人'] },
            fail: { text: '相处越久越发现节奏合不上，那份小心意慢慢淡了下去。', mood: -2, tags: ['社交'] }
          },
          {
            id: 'ignore',
            label: '装作没察觉，把心思收回去',
            tag: '躺平',
            tags: ['躺平'],
            check: null,
            success: { text: '你礼貌地岔开了话题。安静是安静，只是后来偶尔会想起那把偏向自己的伞。', mood: 1, rel: -2, tags: ['躺平'] }
          }
        ]
      },
      {
        id: 'family_trouble',
        name: '家里的急事',
        minAge: 14,
        maxAge: 55,
        weight: 2,
        boost: [
          { cond: { tag: '家庭', min: 2 }, weight: 4 },
          { cond: { res: 'money', max: 1500 }, weight: 2 },
          { cond: { flag: '已婚' }, weight: 1 }
        ],
        titleBy: [
          { cond: { flag: '扛起家计' }, value: '又一次，家里需要你拿主意' },
          { cond: { flag: '已婚' }, value: '两边老人都挂念着' },
          { cond: { tag: '家庭', min: 2 }, value: '电话在深夜响起' }
        ],
        textBy: [
          { cond: { flag: '扛起家计' }, value: '这几年家里但凡有大小事，第一个打的总是你的电话。这一次要垫的钱比上次多，你握着手机沉默了很久。' },
          { cond: { tag: '家庭', min: 1 }, value: '你一直是那个被交代「家里有我」的人。这回轮到你把这句话说出口了。' }
        ],
        defaultText: '一通电话打乱了原本平静的周末。家里需要一笔钱，也需要有人出面拿主意，而你手头并不宽裕。',
        options: [
          {
            id: 'take_on',
            label: '把担子接过来，钱和事都自己扛',
            tag: '家庭',
            tags: ['家庭', '打工'],
            check: { attr: 'will', dc: 9 },
            success: { text: '你东拼西凑把事办妥，家里人红着眼说辛苦了。那阵子你瘦了一圈，但心里很稳。', money: -1200, rel: 10, mood: 3, health: -4, attrs: { will: 1 }, tags: ['家庭', '扛起家计'], flags: ['扛起家计'] },
            fail: { text: '钱不够，事办得勉强，你也累到病了一场。家人没埋怨，却更让你觉得沉。', money: -1500, health: -9, mood: -6, rel: 4, tags: ['家庭', '扛起家计'], flags: ['扛起家计'] }
          },
          {
            id: 'borrow',
            label: '找朋友周转，先把眼前这关过了',
            tag: '社交',
            tags: ['社交', '家庭'],
            check: { attr: 'charm', dc: 10 },
            success: { text: '两个朋友二话没说转了钱，还嘱咐你别急。你记下了这份情，也记下了以后要还的人情。', money: -600, rel: 6, mood: -1, tags: ['社交', '家庭', '人脉'], flags: ['人脉'] },
            fail: { text: '开口比想象中难，最后只凑到一小部分，剩下的还得自己慢慢填。', money: -900, rel: -2, mood: -5, tags: ['家庭'] }
          },
          {
            id: 'step_back',
            label: '先顾好自己，暂时不卷进去',
            tag: '躺平',
            tags: ['躺平'],
            check: null,
            success: { text: '你隔着一段距离处理了这件事，存款保住了，电话却好几天没再响。', money: -150, rel: -8, mood: -3, tags: ['躺平'] }
          }
        ]
      },
      {
        id: 'high_stakes',
        name: '毕业岔路口',
        minAge: 17,
        maxAge: 19,
        weight: 5,
        titleBy: [
          { cond: { tag: '学习', min: 3 }, value: '分数出来那天，选择摆在桌上' },
          { cond: { tag: '打工', min: 2 }, value: '是继续读书，还是先去挣钱' }
        ],
        textBy: [
          { cond: { flag: '竞赛获奖' }, value: '凭借竞赛经历，你手里多了一张旁人没有的推荐表。去顶尖学府，还是选一条更稳当的路，突然成了真问题。' },
          { cond: { tag: '打工', min: 2 }, value: '这些年打工攒下的钱够交第一年学费，也够你先去社会里闯一闯。家里人把两份表格并排放在桌上。' },
          { cond: { tag: '学习', min: 3 }, value: '成绩单不算差，老师劝你再往上够一够，而另一条「先就业」的路也一直有人替你铺着。' }
        ],
        defaultText: '毕业季的风很急。填报志愿的截止日期和招聘会的日期撞在了一起，你必须在这一年选一个方向。',
        options: [
          {
            id: 'top_school',
            label: '冲刺更好的学校，再赌一次',
            tag: '学习',
            tags: ['学习'],
            showIf: { any: [{ tag: '学习', min: 2 }, { flag: '竞赛获奖' }] },
            check: { attr: 'intel', dc: 12 },
            success: { text: '录取通知书送到时，整条巷子都知道了。你带着行李去往更大的城市，名字被记进了名校名录。', fame: 12, mood: 8, money: -1500, attrs: { intel: 1 }, tags: ['学习', '名校'], flags: ['名校'] },
            fail: { text: '差了几分，最后进了普通院校。失落了几天，你还是把行李收拾好了。', money: -1000, mood: -5, fame: 2, tags: ['学习'] }
          },
          {
            id: 'work_now',
            label: '先去工作，把现金流握在手里',
            tag: '打工',
            tags: ['打工', '社会经验'],
            showIf: { any: [{ tag: '打工', min: 1 }, { res: 'money', max: 3000 }] },
            check: { attr: 'will', dc: 8 },
            success: { text: '你签下第一份正式合同，拿到工资那天给家里转了一笔。社会这门课，你开始自己交学费了。', money: 2600, rel: 4, mood: 2, tags: ['打工', '社会经验'], flags: ['社会经验'] },
            fail: { text: '找到的活儿又累又琐碎，试用期没过就换了地方，但兜里总算没断过进账。', money: 900, health: -5, mood: -3, tags: ['打工', '社会经验'] }
          },
          {
            id: 'normal_school',
            label: '读一所稳妥的学校，不冒大险',
            tag: '学习',
            tags: ['学习'],
            check: null,
            success: { text: '你填了一所离家不远的学校，课业不紧不慢，日子因此可以过得从容些。', money: -800, mood: 4, fame: 2, tags: ['学习'] }
          }
        ]
      },
      {
        id: 'street_scam',
        name: '街边的「好机会」',
        minAge: 16,
        maxAge: 32,
        weight: 2,
        boost: [
          { cond: { tag: '打工', min: 2 }, weight: 3 },
          { cond: { res: 'money', min: 2000 }, weight: 2 },
          { cond: { tag: '冒险', min: 1 }, weight: 2 },
          { cond: { flag: '社会经验' }, weight: -2 }
        ],
        titleBy: [
          { cond: { flag: '被骗' }, value: '又有人递来一份「稳赚」的计划书' },
          { cond: { flag: '社会经验' }, value: '一眼看穿的套路' }
        ],
        textBy: [
          { cond: { flag: '社会经验' }, value: '对方把收益说得天花乱坠，可你前几年在柜台和夜市见过的把戏一幕幕浮上来，合同条款里全是坑。' },
          { cond: { tag: '打工', min: 2 }, value: '你攒了一笔钱，正想让它生点钱。有人拍着胸脯介绍「内部渠道」，说名额只剩今天。' }
        ],
        defaultText: '街角有人拦住你，摊开一份看起来相当诱人的合作方案，催你当场表态。',
        options: [
          {
            id: 'jump_in',
            label: '掏钱试一把，说不定真是机会',
            tag: '冒险',
            tags: ['冒险', '打工'],
            check: { attr: 'luck', dc: 12 },
            success: { text: '这次竟真的赶上了风口，本金连同分红一起回到账上。你庆幸之余，也知道运气不该被当成本事。', money: 2400, mood: 6, tags: ['冒险', '社会经验'], flags: ['社会经验'] },
            fail: { text: '对方收了钱就再没露面。你在派出所坐了半下午，把「天下没有稳赚」这几个字刻进了记性。', money: -2600, mood: -10, health: -3, tags: ['冒险', '被骗', '社会经验'], flags: ['被骗', '社会经验'] }
          },
          {
            id: 'verify',
            label: '拉上懂行的朋友逐条核实',
            tag: '社交',
            tags: ['社交', '打工'],
            check: { attr: 'intel', dc: 9 },
            success: { text: '朋友一眼指出资金流向的漏洞，你们没掏一分钱，反倒把这套路拆得明明白白。', rel: 4, mood: 3, tags: ['社交', '社会经验'], flags: ['社会经验'] },
            fail: { text: '查来查去没查出硬伤，也没敢下注，最后不了了之，只当交了点时间成本。', mood: -1, tags: ['社交'] }
          },
          {
            id: 'walk_away',
            label: '钱握在自己手里，转身就走',
            tag: '躺平',
            tags: ['躺平'],
            check: null,
            success: { text: '你没回头。阳光照在存折上，这比任何「机会」都让人安心。', mood: 3, tags: ['躺平', '社会经验'], flags: ['社会经验'] }
          }
        ]
      },
      {
        id: 'partner_offer',
        name: '老友的合伙邀约',
        minAge: 18,
        maxAge: 50,
        weight: 1,
        require: { any: [{ tag: '社交', min: 2 }, { flag: '人脉' }, { tag: '创业', min: 1 }] },
        boost: [
          { cond: { flag: '人脉' }, weight: 5 },
          { cond: { tag: '创业', min: 1 }, weight: 4 },
          { cond: { tag: '打工', min: 2 }, weight: 3 },
          { cond: { res: 'money', min: 4000 }, weight: 2 }
        ],
        titleBy: [
          { cond: { flag: '合伙背叛' }, value: '那个人又来了，带着新的计划书' },
          { cond: { flag: '创业起步' }, value: '第二摊生意找上门' },
          { cond: { tag: '社交', min: 3 }, value: '老朋友约你一起干点事' }
        ],
        textBy: [
          { cond: { flag: '合伙背叛' }, value: '上次分道扬镳后，你发誓不再和人合股。可这次他带着一份算得极细的账本，还说这次把财务完全交给你。' },
          { cond: { tag: '打工', min: 2 }, value: '多年打工攒下的经验，让你在圈子里有了点分量。一位旧识提议合伙开间小店，出钱出力各占一半。' }
        ],
        defaultText: '一顿饭吃到一半，老友摊开手绘的草图：店面、进货、分工都写了，只差你点头。',
        options: [
          {
            id: 'join',
            label: '答应合伙，把店开起来',
            tag: '创业',
            tags: ['创业', '社交'],
            check: { attr: 'will', dc: 11 },
            success: { text: '头半年忙得脚不沾地，年底盘账居然有盈余。小店站住了脚，你也第一次有了「自己事业」的说法。', money: 5200, fame: 8, mood: 6, health: -4, tags: ['创业', '创业起步', '人脉'], flags: ['创业起步'] },
            fail: { text: '账目越理越乱，分红那天对方迟迟不露面。你赔了钱，也看清了某些交情的成色。', money: -3000, mood: -10, rel: -6, tags: ['创业', '合伙背叛'], flags: ['合伙背叛'] }
          },
          {
            id: 'fund_only',
            label: '只投钱不插手经营',
            tag: '创业',
            tags: ['创业', '冒险'],
            check: { attr: 'luck', dc: 11 },
            success: { text: '你没管日常，年底却按时收到一笔分红。放手有时候比亲自上阵更难。', money: 1600, mood: 3, tags: ['创业'], flags: ['创业起步'] },
            fail: { text: '经营细节你一概不知，等消息时才被告知亏空。钱回不来，教训却很清晰。', money: -2200, mood: -6, tags: ['创业', '合伙背叛'], flags: ['合伙背叛'] }
          },
          {
            id: 'refuse',
            label: '笑着婉拒，不拿交情冒险',
            tag: '躺平',
            tags: ['躺平'],
            check: null,
            success: { text: '你把方案夸了一遍，再温和地推了回去。饭照吃，钱不动，关系也还算体面。', rel: -1, mood: 2, tags: ['躺平'] }
          }
        ]
      },
      {
        id: 'training_injury',
        name: '拼过头的代价',
        minAge: 16,
        maxAge: 45,
        weight: 1,
        require: { any: [{ tag: '锻炼', min: 2 }, { flag: '运动员' }] },
        boost: [
          { cond: { tag: '锻炼', min: 4 }, weight: 5 },
          { cond: { flag: '运动员' }, weight: 4 },
          { cond: { flag: '旧伤' }, weight: 2 }
        ],
        titleBy: [
          { cond: { flag: '旧伤' }, value: '老地方又疼起来了' },
          { cond: { flag: '运动员' }, value: '赛前最后一次加练' }
        ],
        textBy: [
          { cond: { flag: '旧伤' }, value: '这几年一直靠意志压着旧伤，可天气一转凉，关节就开始发酸。队医把训练表推回来，让你自己决定要不要继续加量。' },
          { cond: { flag: '运动员' }, value: '成绩还能再往前挪一点，只要这一冬把量顶上去。只是膝盖已经连着疼了三天。' }
        ],
        defaultText: '训练量越堆越高，身体开始发出不轻不重的警告。咬牙顶过去，还是就此收一收？',
        options: [
          {
            id: 'push',
            label: '带伤顶上去，不想断掉状态',
            tag: '锻炼',
            tags: ['锻炼', '冒险'],
            check: { attr: 'body', dc: 12 },
            success: { text: '你硬是撑完了整季，成绩稳住了，身体也侥幸没塌。只是从此知道这副底子经得起多少。', fame: 6, mood: 4, health: -5, tags: ['锻炼'], flags: ['运动员'] },
            fail: { text: '一次发力过猛，旧伤彻底被惹醒，躺在床上的那两周，你听见时间从窗外慢慢走过去。', health: -16, mood: -7, fame: -3, tags: ['锻炼', '旧伤'], flags: ['旧伤'] }
          },
          {
            id: 'rest',
            label: '听医生的，先把身体养回来',
            tag: '躺平',
            tags: ['躺平', '家庭'],
            check: null,
            success: { text: '你停了训练，按时吃饭睡觉。成绩单上少了名字，但后来很多年你都感激这次停手。', health: 12, mood: 5, fame: -3, tags: ['躺平'], clearFlags: ['旧伤'] }
          },
          {
            id: 'coach',
            label: '退到场边，改带新人',
            tag: '社交',
            tags: ['社交', '锻炼'],
            check: { attr: 'charm', dc: 9 },
            success: { text: '你把经验一点点拆给年轻队员，场上换人跑动时，有人抬头冲你喊了声「教练」。', rel: 7, fame: 5, mood: 5, tags: ['社交', '锻炼'], flags: ['人脉'] },
            fail: { text: '带人比自己上场费神得多，头几周没人服气，你慢慢才摸到说话的分寸。', mood: -3, rel: 1, tags: ['社交', '锻炼'] }
          }
        ]
      },
      {
        id: 'breakup_or_vow',
        name: '感情的岔路口',
        minAge: 20,
        maxAge: 52,
        weight: 1,
        require: { flag: '恋人' },
        boost: [
          { cond: { flag: '恋人' }, weight: 6 },
          { cond: { tag: '恋爱', min: 3 }, weight: 3 },
          { cond: { flag: '已婚' }, weight: -4 }
        ],
        titleBy: [
          { cond: { flag: '已婚' }, value: '结婚纪念日这一天' },
          { cond: { res: 'rel', min: 65 }, value: '有人把戒指盒放在了桌上' },
          { cond: { res: 'rel', max: 35 }, value: '沉默比争吵更常出现' }
        ],
        textBy: [
          { cond: { flag: '已婚' }, value: '这些年一起还过债、熬过夜，也吵到摔过门。今天桌上摆着两杯热茶，你忽然想认真问一句往后怎么过。' },
          { cond: { res: 'rel', max: 35 }, value: '消息回得越来越慢，见面总在赶时间。你心里清楚，这段关系已经到了要给它一个说法的时候。' },
          { cond: { flag: '恋人' }, value: '从第一次递伞到现在，一晃好几年。对方没催你，只在吃饭时轻轻问了一句：「我们接下来呢？」' }
        ],
        options: [
          {
            id: 'marry',
            label: '给出承诺，与对方结为伴侣',
            tag: '恋爱',
            tags: ['恋爱', '家庭'],
            showIf: { notFlag: '已婚' },
            check: { attr: 'will', dc: 9 },
            success: { text: '你们去拍了证件照，简单办了两桌酒。从此「我们」这个词，有了更沉的分量。', rel: 14, mood: 10, money: -1000, tags: ['恋爱', '已婚', '家庭'], flags: ['已婚'], clearFlags: ['分手'] },
            fail: { text: '话到嘴边又迟疑了。对方点点头说「不急」，可那晚两个人各自看着天花板到很晚。', rel: -4, mood: -5, tags: ['恋爱'] }
          },
          {
            id: 'break',
            label: '承认走不下去，体面分开',
            tag: '恋爱',
            tags: ['恋爱', '躺平'],
            showIf: { notFlag: '已婚' },
            check: null,
            success: { text: '你们把各自的东西分好，没有谁红着脸指责谁。门关上的时候，心里空了一块，却也轻了一块。', rel: -10, mood: -7, health: 2, tags: ['恋爱', '分手'], flags: ['分手'], clearFlags: ['恋人', '已婚'] }
          },
          {
            id: 'career_first',
            label: '先把事业站稳，感情先放一放',
            tag: '创业',
            tags: ['创业', '恋爱'],
            check: { attr: 'will', dc: 10 },
            success: { text: '对方理解你的执念，你们约好各自先往前跑。那几年消息不多，但没断过。', money: 1500, fame: 5, rel: -3, mood: -1, tags: ['创业', '恋爱'] },
            fail: { text: '一忙起来就忘了回消息，等想起时，关系已经冷得接不上了。', money: 600, rel: -9, mood: -6, tags: ['创业', '分手'], flags: ['分手'], clearFlags: ['恋人'] }
          }
        ]
      },
      {
        id: 'life_turn',
        name: '时代风口',
        minAge: 23,
        maxAge: 50,
        weight: 3,
        boost: [
          { cond: { tag: '创业', min: 2 }, weight: 4 },
          { cond: { flag: '名校' }, weight: 2 },
          { cond: { tag: '打工', min: 3 }, weight: 3 },
          { cond: { res: 'money', min: 10000 }, weight: 2 },
          { cond: { tag: '躺平', min: 4 }, weight: 2 }
        ],
        titleBy: [
          { cond: { flag: '事业有成' }, value: '风口又换了一个方向' },
          { cond: { tag: '躺平', min: 4 }, value: '所有人都劝你再拼一次' },
          { cond: { flag: '创业起步' }, value: '把手里的摊子做大，还是收手' }
        ],
        textBy: [
          { cond: { tag: '躺平', min: 4 }, value: '这些年你一直在往回退，日子清淡安稳。可身边的旧同学纷纷递来邀约，问你要不要趁这波机会再押一次注。' },
          { cond: { flag: '创业起步' }, value: '小店已经站稳，外面却起了新的浪。扩张意味着借钱、招人和连续的失眠；不扩张，则很可能被后来者挤到边上。' },
          { cond: { tag: '打工', min: 3 }, value: '多年一线经验让你比谁都清楚行业往哪边走。一个机会摆在面前，代价是要放弃已经稳定的收入。' }
        ],
        defaultText: '这一年，风口来得又快又猛。旧日的选择一层层叠到今天：要不要再往上冲一次，还是守着眼前的生活？',
        options: [
          {
            id: 'all_in',
            label: '押上积蓄，正式下场搏一把',
            tag: '创业',
            tags: ['创业', '冒险'],
            check: { attr: 'will', dc: 13 },
            success: { text: '最难的那几个月过去后，单子一份接一份地来。你终于把年轻时那些零散的选择，拧成了一件像样的事。', money: 12000, fame: 18, mood: 8, health: -6, tags: ['创业', '事业有成'], flags: ['事业有成'] },
            fail: { text: '现金流断在第三个季度。你清了货、退了租，账务归零，人也瘦了一圈，但账本上每一笔都记得清清楚楚。', money: -6000, mood: -12, health: -6, tags: ['创业', '冒险'], clearFlags: ['事业有成'] }
          },
          {
            id: 'steady_job',
            label: '守住稳定，把日子过扎实',
            tag: '打工',
            tags: ['打工', '家庭'],
            check: null,
            success: { text: '你没去凑那场热闹，按时上下班，周末回家吃饭。窗外风起风落，桌上的茶一直是温的。', money: 1800, health: 2, mood: 4, rel: 4, tags: ['打工', '家庭'] }
          },
          {
            id: 'move_away',
            label: '换一座城市，从零开始',
            tag: '冒险',
            tags: ['冒险', '躺平'],
            check: { attr: 'luck', dc: 11 },
            success: { text: '新城市没人认识你，反倒给了重新写开头的自由。一份不那么耀眼却合适的工作，让你睡得很好。', money: 800, mood: 9, health: 4, rel: -3, tags: ['冒险'] },
            fail: { text: '搬家、找房、求职接连碰壁，半年后你退回原来的城市，只是行李箱多了几道划痕。', money: -1500, mood: -6, tags: ['冒险', '躺平'] }
          },
          {
            id: 'opt_out',
            label: '谁也不跟，继续按自己的节奏过',
            tag: '躺平',
            tags: ['躺平'],
            priority: 5,
            showIf: { tag: '躺平', min: 3 },
            check: null,
            success: { text: '你把邀约一条条回绝，给窗台换了盆新土。别人追风口，你只追今天的太阳。', mood: 10, health: 6, tags: ['躺平'] }
          }
        ]
      }
    ],

    // 结局表：按 priority 从高到低判定，最后一条为兜底
    endings: [
      {
        id: 'legend',
        name: '纵横一生',
        priority: 100,
        require: { all: [
          { any: [{ res: 'fame', min: 55 }, { flag: '事业有成' }] },
          { any: [{ attr: 'intel', min: 8 }, { attr: 'will', min: 8 }, { attr: 'body', min: 8 }] },
          { res: 'money', min: 10000000 }   // 职业年薪系统上线后按新经济量级校准
        ] },
        title: '纵横一生',
        text: function (s) {
          return s.name + ' 这一生，从 ' + s.birthplace + ' 走到更宽的地方。声望、积蓄与一身磨出来的本事，让当年那些选择题都像伏笔一样连成了线。有人写你的故事，你只笑笑说：不过是每次都选了当时最想走的那条路。';
        },
        epitaph: '标签：主动、积累、时代'
      },
      {
        id: 'career',
        name: '功成名就',
        priority: 90,
        require: { any: [
          { flag: '事业有成' },
          { all: [{ res: 'money', min: 5000000 }, { res: 'fame', min: 25 }] }
        ] },
        title: '功成名就',
        text: function (s) {
          return '多年以后，' + s.name + ' 的名字常被人放在「做成过事」那一栏里。账上的数字和门前的招牌都实实在在，只是偶尔翻到旧日志，还会想起那个在巷口空地上跑得气喘吁吁的自己。';
        },
        epitaph: '标签：事业、承担、冒险'
      },
      {
        id: 'warm_home',
        name: '烟火余生',
        priority: 60,
        require: { all: [{ any: [{ flag: '已婚' }, { tag: '已婚', min: 1 }, { tag: '伴侣关系', min: 1 }, { tag: '家庭', min: 5 }] }, { res: 'mood', min: 50 }, { res: 'rel', min: 55 }] },
        title: '烟火余生',
        text: function (s) {
          return s.name + ' 没有站上多高的位置，却把日子过成了有人等我回家、我也等人回来的样子。饭桌常热，旧友常来，日志里最重的几个字不是「赢」，而是「在一起」。';
        },
        epitaph: '标签：关系、家庭、相守'
      },
      {
        id: 'quiet_life',
        name: '自在人间',
        priority: 70,
        require: { all: [{ tag: '躺平', min: 2 }, { res: 'health', min: 30 }] },
        title: '自在人间',
        text: function (s) {
          return s.name + ' 很早就学会了不跟着人群跑。别人追名次、追风口，你把觉睡足、把饭吃热，保留了一小块不被打扰的地方。回头看，这一生没赢过谁，也没输给谁。';
        },
        epitaph: '标签：松弛、自洽、低频'
      },
      {
        id: 'scholar',
        name: '书卷长明',
        priority: 76,
        require: { all: [{ tag: '学习', min: 3 }, { attr: 'intel', min: 7 }, { any: [{ flag: '名校' }, { flag: '竞赛获奖' }, { tag: '名校', min: 1 }] }] },
        title: '书卷长明',
        text: function (s) {
          return s.name + ' 的书架从一面墙长到另一面墙。那些年落在习题册上的夜，后来变成讲台上、书房里、以及别人人生里的一句「原来还能这样想」。';
        },
        epitaph: '标签：学习、积累、清醒'
      },
      {
        id: 'burnout',
        name: '折戟归途',
        priority: 101,
        // 仅健康归零时触发，欠债或心情低落只作为状态，不提前终止人生
        require: { res: 'health', max: 0 },
        title: '折戟归途',
        text: function (s) {
          return '这一生 ' + s.name + ' 走得太用力，也摔得太实。账本、身体或心气，总有一样先撑不住了。所幸重启键一直在：同样的六维，换一个天赋，换几次选择，故事完全可以另写一遍。';
        },
        epitaph: '标签：代价、失衡、重来'
      },
      {
        id: 'business_tycoon',
        name: '商界巨擘',
        priority: 94,
        require: { all: [{ res: 'money', min: 8000000 }, { any: [{ tag: '创业起步', min: 1 }, { tag: '财富', min: 6 }] }] },
        title: '商界巨擘',
        text: function (s) {
          return '从攥着几枚硬币的孩童，到签下大单的掌舵人，' + s.name + ' 把一次次押注熬成了实打实的产业。账本翻到最后仍写着当年那句：钱要慢慢挣，路要自己选。';
        },
        epitaph: '标签：财富、创业、格局'
      },
      {
        id: 'art_life',
        name: '艺术人生',
        priority: 82,
        require: { all: [{ tag: '艺术', min: 2 }, { res: 'fame', min: 30 }] },
        title: '艺术人生',
        text: function (s) {
          return s.name + ' 一生都没放下笔与歌。那些不被看好的热爱，后来成了别人墙上的画、耳机里的旋律。名利来得或早或晚，创作者却始终保有最初那点不退的光。';
        },
        epitaph: '标签：艺术、表达、热爱'
      },
      {
        id: 'easy_joy',
        name: '清风自在',
        priority: 81,
        require: { all: [{ tag: '享乐', min: 2 }, { res: 'health', min: 40 }, { res: 'mood', min: 50 }] },
        title: '清风自在',
        text: function (s) {
          return '别人忙着往上走，' + s.name + ' 把日子过成了慢慢品的一杯茶。爱吃的菜、爱晒的太阳、说走就走的慢车，一样也没落下。活得久、活得松，本身就是一种答案。';
        },
        epitaph: '标签：享乐、松弛、健康'
      },
      {
        id: 'public_storm',
        name: '聚光灯下',
        priority: 79,
        require: { all: [{ res: 'fame', min: 35 }, { any: [{ res: 'rel', max: 38 }, { tag: '隐私', min: 1 }] }] },
        title: '聚光灯下',
        text: function (s) {
          return s.name + ' 的名字被很多人记得，也被很多人议论。掌声与镜头带来过机会，也挤走了一些安静的晚饭。暮年回望，最怀念的竟是还没被认出时那条普通的小巷。';
        },
        epitaph: '标签：声望、代价、围观'
      },
      {
        id: 'peaceful_old',
        name: '晚景安然',
        priority: 40,
        require: { all: [{ ageMin: 60 }, { res: 'health', min: 30 }, { res: 'mood', min: 35 }, { res: 'rel', min: 35 }] },
        title: '晚景安然',
        text: function (s) {
          return '到 ' + s.age + ' 岁这年，' + s.name + ' 的药盒摆得整齐，门口常有老友敲门，饭桌上总留着一副碗筷。没有惊天动地的收尾，只有一屋子温热的寻常，已足够让人安心。';
        },
        epitaph: '标签：长寿、关系、平常心'
      },
      {
        id: 'debt_ruin',
        name: '债台高筑',
        priority: 110,
        require: { res: 'money', max: -1 },
        title: '债台高筑',
        text: function (s) {
          return '催款单叠满了 ' + s.name + ' 的抽屉，信用早已见底，连出门都要盘算车费。那些年借来的钱像滚雪球一样把日子压弯，临到最后，桌上只剩一叠还没能还清的旧账。';
        },
        epitaph: '标签：负债、催收、代价'
      },
      {
        id: 'affair_price',
        name: '一念之失',
        priority: 74,
        require: { all: [{ tag: '出轨', min: 2 }, { any: [{ tag: '离婚', min: 1 }, { res: 'rel', max: 35 }] }] },
        title: '一念之失',
        text: function (s) {
          return s.name + ' 曾在心动与责任之间反复摇摆，那些没说出口的坦白最终变成饭桌上长久的沉默。年到暮色才明白，有些门推开只需一瞬，关上却要花掉许多年。';
        },
        epitaph: '标签：诱惑、隐瞒、关系'
      },
      {
        id: 'late_weather',
        name: '晚晴',
        priority: 58,
        require: { all: [{ ageMin: 66 }, { tag: '沟通', min: 2 }, { res: 'health', min: 35 }] },
        title: '晚晴',
        text: function (s) {
          return s.age + ' 岁的 ' + s.name + ' 把旧账与旧怨都慢慢说开，和身边人重新学会好好说话。午后的光落在阳台上，茶还温着，晚来的晴天也算晴天。';
        },
        epitaph: '标签：和解、沟通、晚晴'
      },
      {
        id: 'ordinary',
        name: '平凡一生',
        priority: 1,
        require: null,
        title: '平凡一生',
        text: function (s) {
          return s.name + ' 活成了大多数人的样子：上过学、打过工、遇过几个人，有过亮堂的日子，也有过难捱的年头。没有轰轰烈烈的结局，但每一年的选择都真实发生过。';
        },
        epitaph: '标签：普通、真实、完整'
      }
    ]
  };

  global.LIFE_DATA = DATA;
})(window);
