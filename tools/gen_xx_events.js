/* 修仙模式 1000 年度事件生成：按种子清单扩写为 80-150 字正文，标题全局唯一，选项带倾向/因果标签与真实数值效果 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const seeds = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_events.json'), 'utf8'));

const STAGE_INFO = {
  '幼年': { min: 0, max: 10, label: '幼年' }, '少年': { min: 11, max: 18, label: '少年' },
  '青年': { min: 19, max: 35, label: '青年' }, '壮年': { min: 36, max: 60, label: '壮年' },
  '中年': { min: 61, max: 120, label: '中年' }, '老年': { min: 121, max: 300, label: '老年' },
  '高龄': { min: 301, max: 1000, label: '高龄' }
};
const STAGE_ATMO = {
  '幼年': ['灵田边的晨雾还没散尽', '老宅檐下挂着晒干的灵草', '村口古槐又抽了新芽', '祠堂前的青石还带着露水', '溪边水声清亮，山雀落在篱上'],
  '少年': ['外门晨钟刚敲过三遍', '山道两旁的青竹被风压低', '练功场的石砖还留着夜露', '坊市开门的吆喝漫过长街', '宗门后山的云海正在翻涌'],
  '青年': ['洞府外的松涛一阵紧似一阵', '山门外的雨下了整整半夜', '坊市灯火映着往来的修士', '秘境入口的光幕忽明忽暗', '丹田里的灵气正缓缓流转'],
  '壮年': ['霜风掠过山门，带来远方的血腥气', '宗门大殿的长明灯彻夜未熄', '洞府石壁被岁月磨得温润', '灵脉深处的雾气比往日更浓', '四下无人时，你听见自己心跳如鼓'],
  '中年': ['山巅的云聚了又散，已是数百个春秋', '旧伤在阴雨天隐隐作痛', '洞府前的灵药开了又谢', '宗门新一代弟子已唤你师祖', '长夜静坐，识海深处偶有魔念低语'],
  '老年': ['寿元将尽的凉意顺着经脉慢慢爬上来', '山谷里的枫叶红了一年又一年', '你鬓边早已染霜，眼底却仍有少年光', '后辈们来来去去，山门还是那座山门', '夜深时，旧人旧事总在眼前翻涌'],
  '高龄': ['千载光阴不过弹指，天地间只剩大道与你', '云海之上雷声隐隐，似有天门将启', '每一缕呼吸都牵动着四方灵机', '昔年故人尽归尘土，唯你仍坐此间', '识海如镜，照见前尘种种因果']
};
const STAGE_CLOSE = {
  '幼年': ['小小的你还说不清缘由，只觉得心里那根弦被轻轻拨动了一下。', '院里的大人没有替你拿主意，这一回要你自己选。', '你仰头望着，许多年后仍会记得这个午后。'],
  '少年': ['少年人的心性像山间云气，这一步会跟着你走很久。', '同龄人各有各的主意，而你只能替自己作一次决定。', '你握紧拳头，隐约觉得此后的路会因今日不同。'],
  '青年': ['你正值气血最盛的年岁，迈出这一步便不必再回头。', '热血与顾虑在胸口撞了个来回，最终总要落在一个「选」字上。', '你知道修行路上从无两全，选了便要认下它的果。'],
  '壮年': ['你已不是冲动的年纪，可肩上的风霜让每一步都格外沉重。', '身后有要护的人，身前有未走完的路，你沉默了很久。', '成败未必在今朝，可这一刻的念头会记进因果里。'],
  '中年': ['修行百载，你早明白机缘与劫数往往同来，只在一念之间。', '见惯了生死起落，你反倒更清楚：有些路不能绕。', '你望着天边流云，把权衡压回心底，只等自己开口。'],
  '老年': ['寿元渐短，你知道这样的抉择已不会太多，反倒格外沉静。', '旧伤、旧人、旧账一并涌来，你轻轻吐出一口气。', '走过这么长的路，你终于懂得取舍二字比什么都重。'],
  '高龄': ['千载岁月如掌中流沙，到了这般境界，每一次心动都牵动大道。', '大道当前，因果如网，你闭目片刻才缓缓睁眼。', '天地无声，仿佛也在等你落下这一子。']
};
const CAT = [
  [/飞升|仙门|天门/, '飞升'], [/情缘|情劫|道侣|双修|婚|媚/, '情缘'],
  [/突破|破境|筑基丹|结丹|元婴|化神/, '突破'], [/心魔|走火|魔念|惑/, '心魔'],
  [/秘境|洞府|遗迹|试炼/, '秘境'], [/宗门|同门|长老|掌门|师尊|大比|任务|权力|丹房|器房|符房|阵房|音房|毒房|鬼房|魔房|佛堂|儒堂|雷房|火房|冰房|风房|土房|木房|水房|金房|空间房|时间房|因果房|杀道房|血房|魂房|幻房|遁房|卜房|医房|双修房|杂学房/, '宗门'],
  [/坊市|拍卖|赌石|交易|被骗|灵石/, '坊市'], [/丹药|丹方|灵草|灵药|筑基丹|化神丹/, '丹药'],
  [/御兽|灵兽|灵宠|兽契|傀儡/, '御兽'], [/魔修|正道|围剿|大战|劫道|来袭|仇家|战|杀|争|追杀/, '战斗'],
  [/家族|族中|父母|亲人|祖|宗族|灵根|启蒙|引气|祠堂|族学/, '家族'], [/寿元|寿尽|遗嘱|后事/, '寿元'],
  [/雷劫|天劫|劫/, '天劫'], [/散修|灵脉|灵田|灵植/, '散修'],
  [/功法|剑|刀|拳|掌|指|腿|阵|符|器|音|毒|鬼|血|魂|幻|遁|卜|医|儒|佛|魔道|杀道/, '功法']
];
function categoryOf(title) {
  for (const [re, name] of CAT) if (re.test(title)) return name;
  return '日常';
}
const CAT_SCENE = {
  '宗门': ['宗门里的规矩比山还重', '执事把名册推到你面前，墨迹尚未干透', '钟声传遍外门，几位长老已在大殿落座', '同门们低声议论，目光却都落在你身上'],
  '秘境': ['秘境入口的灵光比往日更盛', '洞府深处传来若有若无的回响', '古阵的阵纹亮起一线，像在引人入内', '山壁后露出半截石碑，苔痕下刻着旧字'],
  '坊市': ['坊市今日人格外多，叫卖声此起彼伏', '摊主拨弄着算珠，眼睛却一直打量你', '酒楼二层的窗半开着，里面正谈着价钱', '石阶两旁的灯笼被风吹得轻轻摇晃'],
  '丹药': ['丹炉里的火候正到紧要处', '药圃里的灵草今日忽然异香扑鼻', '丹房传出焦糊味，执事急得直搓手', '一只旧玉瓶被推到案上，瓶身尚有余温'],
  '法宝': ['器坊的炉火映红了半面墙', '案上摆着一件尚未认主的法器', '剑匣里的旧剑轻轻震了一下', '炼器台的炉灰里露出一角宝光'],
  '功法': ['藏经阁的旧木门吱呀一声开了', '一卷功法残篇摊在石桌上，字迹斑驳', '传功长老掐了个诀，示意你自己体会', '石壁上的刻痕在灵光下慢慢清晰'],
  '战斗': ['远处忽然传来一声厉啸', '山道上横着几道未干的血迹', '对方按着刀柄，笑意却不达眼底', '四周灵气骤然凝滞，杀意已经逼近'],
  '情缘': ['山门前的那道身影比去年来得更瘦', '对方递来一盏温茶，指尖微微发颤', '月色正好，有些话在唇边转了很久', '旧信被压在枕下，纸角已经磨软'],
  '心魔': ['识海里那道声音又响起来了', '静室里的灯焰无风自动', '丹田灵气忽然逆冲，撞得经脉生疼', '眼前景象忽明忽暗，仿佛有另一个自己'],
  '天劫': ['天上劫云一层压着一层', '云层深处紫电游走，雷声闷得像鼓', '四周灵气被抽空，连呼吸都变得艰难', '劫云中心亮起一点刺目白光'],
  '突破': ['丹田中的灵气已满得发胀', '经脉里的灵流一圈圈撞向瓶颈', '洞府外的灵气被牵引成漩涡', '你知道再压下去，反而会伤及道基'],
  '飞升': ['云海尽头隐约现出一线天光', '天门虚影悬在九天之上，仙音缥缈', '这一界的灵气仿佛都在为你送行', '霞光万道垂落，照得山河一片澄明'],
  '家族': ['族里的长辈难得聚得这样齐', '祠堂的香火比往年旺了几分', '族谱摊在案上，翻开的那页正是你的名字', '院中老少各有心思，话却都说得很轻'],
  '御兽': ['灵兽栏里传来一阵低低的呜咽', '后山的小兽今日格外黏人', '一头从未见过的灵兽伏在溪边，警惕地望着你', '兽契玉牌在掌心微微发热'],
  '寿元': ['鬓角的白发又添了几缕', '近来运功时总觉得气息短了几分', '你算了算余下的寿数，心里忽然很静', '旧伤在夜里发作，疼得你睡不安稳'],
  '散修': ['荒山野岭间只有你一个行人', '洞府外的禁制被夜风吹得嗡嗡作响', '灵脉的微光从石缝里透出来', '行囊里只剩几块下品灵石'],
  '日常': ['山中的日子平静得像一潭水', '这一日却有些不同', '清晨推门时，山风送来一阵异香', '你正整理旧物，忽有所感']
};
const CAT_DETAIL = {
  '宗门': ['长老们意见不一，有人主张按规矩办，有人却想看看你的成色', '名册上的名字被朱笔圈了又圈，背后牵扯着几房的人情', '执事压低声音说，此事办好了是功劳，办砸了便是把柄', '同门中已有人抢先一步，剩下的位置并不宽裕', '殿外雨声渐密，堂中却静得能听见烛火轻响'],
  '秘境': ['洞口的光幕只开一炷香，进去的人未必都能出来', '石壁上的警告字迹已被磨平，只剩几道深深的剑痕', '同行的修士互相试探，谁也没有先迈出那一步', '深处的灵气浓得化不开，隐约还夹着一丝血腥味', '你隐约觉得，这处秘境与你的旧因有些牵连'],
  '坊市': ['掌柜报出的价钱比市面高了两成，眼神却有些闪烁', '旁边有人小声提醒，近来坊市里不太平', '拍卖师的木槌悬在半空，众人屏息等着最后一声', '那张筹码上泛着淡青光泽，看不出底细', '你摸了摸袖中的灵石袋，分量并不算沉'],
  '丹药': ['丹方只写了七分，余下三分要靠自己揣摩', '开炉的时辰眼看要到，火候却迟迟不稳', '这炉丹药若成，可抵数年苦修；若败，材料尽毁', '药香中混着一丝异样的辛味，让你心里一紧', '执事说材料只剩这一份，再没有第二次机会'],
  '法宝': ['法器上还留着前一位主人的神识印记', '器灵尚未苏醒，却已隐隐透出一股傲气', '炉中材料只够炼一件，成色全看来时的手艺', '宝光之下压着一道裂痕，不仔细看根本瞧不出', '有人愿出高价，但要求你当场试宝'],
  '功法': ['残卷上的字迹缺了几处，参悟方向全凭自己', '长老说此法霸道，练之前须先想清楚后果', '同门中有人学了皮毛便四处炫耀，也有人默默参悟', '功法最后一页被人撕去，只留半句话', '你试着运转一周天，只觉气息顺畅了些'],
  '战斗': ['对方人数占优，却迟迟没有先动手', '地形狭窄，退路只有身后那条山涧', '你摸不清对方深浅，只知道这一战躲不过去', '对方开口要你留下储物袋，语气像在谈一桩买卖', '灵力在经脉中奔涌，你悄悄算着彼此的距离'],
  '情缘': ['对方眼里有话，却等你先开口', '旧约尚在耳边，眼前人却已换了一副神情', '山上风大，对方把披风往你这边拢了拢', '你想说些什么，最终只问了一句近来可好', '旁人只道是寻常往来，只有你明白其中分量'],
  '心魔': ['那声音用你自己的语调说，何必再撑下去', '幻境里旧日的场景一遍遍重演，真实得可怕', '若任由它占据识海，轻则修为倒退，重则道基尽毁', '你咬破舌尖，剧痛让眼前清明了片刻', '心魔最懂你的软处，每一句都往痛处戳'],
  '天劫': ['劫雷还未落下，威压已让脚下山石寸寸开裂', '传闻渡劫者十不存一，能站着说话的更是少数', '你数了数身上的护身之物，够不够撑到最后一道', '云中雷光映亮半边天，映出你年轻的眉眼', '退是死，进或有一线生机，可那线细得看不见'],
  '突破': ['瓶颈像一层薄冰，推得动是门，推不动便是墙', '你算了算悟性、根骨与资质，心里勉强有个数', '洞府外的灵药已备好，只差最后一步', '若此次不成，轻则修为倒退，重则寿元有损', '旧日失败留下的暗伤此刻隐隐作痛'],
  '飞升': ['九天之上的仙门只开一线，容不下半点犹疑', '雷劫未散，霞光已来，天地都在等你的抉择', '这一去便是与人间断绝，旧人旧事尽成前尘', '你回望脚下山河，掌心微微出了汗', '成败在此一举，前人的记载里从没有第二次机会'],
  '家族': ['族老们各有各的算盘，却都说是为了族中', '这份资源给谁，往后几十年的气运便偏谁', '你想起小时候在这院里跑过的那些午后', '族规摆在那里，人情却总想绕过去', '有人拍了拍你的肩，低声说别让旁人看轻了'],
  '御兽': ['灵兽认主讲究缘分，强求来的往往养不熟', '它受了伤，眼神却仍警惕地盯着每一个靠近的人', '兽契一旦结下，便是此生此世的牵连', '你要在它去留之间做个决定，时间并不多', '它低低叫了一声，像是在问你愿不愿意'],
  '寿元': ['你清楚余下的年月不算多，每一分都要花在刀刃上', '延寿之物可遇不可求，代价往往比想象中更重', '旧日故人半数已去，你开始认真想以后的事', '若再拖下去，许多事便来不及安排了', '夜里打坐时，你听见寿轮转动的声音'],
  '散修': ['无门无派的人，凡事只能靠自己掂量', '这一带修士往来杂沓，机遇与杀机只隔一层纸', '你盘算着手中的灵石，够不够换一条活路', '风餐露宿惯了，反倒练出一身警觉', '远处有遁光掠过，不知是友是敌'],
  '日常': ['你本可以像往常一样过完这一年', '偏偏有几个念头在心头绕来绕去', '山风穿过窗棂，把案上的纸吹得一响', '你停下手里的活，认真想了想接下来的路', '这点小事放在漫长岁月里，其实并不小']
};
const YOUNG_SCENE = {
  '幼年': ['你还不懂修行是什么，只觉得大人们今天神色格外郑重', '祠堂的门槛比你膝盖还高，你踮着脚才看见里头的人', '灵田边的风吹得你衣角猎猎作响', '村口来了个穿道袍的陌生人，孩子们都躲在门后偷看', '老宅院里的石桌旁，长辈们正低声商量着什么'],
  '少年': ['晨钟刚响过，外门弟子已经聚在演武场边', '执事把名册递到你手上，墨迹还没干透', '山门外的世界比你想的更大，也更险', '同门们三三两两低声议论，目光却都落在你身上', '这一回没人再把你当孩子，凡事要自己拿主意了']
};
const YOUNG_DETAIL = {
  '幼年': ['大人们说的话你只听懂一半，却知道这事不小', '你攥着衣角，偷偷看身边大人的脸色', '村里的孩子各有各的说法，谁也说不出个准', '你心里有个声音说想试试，另一个声音又让你往后缩', '那只手在你头顶停了停，像是在等你开口'],
  '少年': ['同门中有人劝你争，也有人劝你忍', '这一回没有长辈替你拿主意，选错了也得自己担着', '你忽然发现，往后的路由不得别人替你走了', '山风灌进袖口，你握了握拳又松开', '有人已经先动了手，剩下的位置并不宽裕']
};
const SCHOOL_TAGS = ['剑修','刀修','体修','拳修','掌修','指修','腿修','丹修','器修','符修','阵修','御兽','傀儡','音修','毒修','媚术','鬼修','魔修','佛修','儒修','雷修','火修','冰修','风修','土修','木修','水修','金修','空间','时间','因果','杀道','血修','魂修','幻术','遁术','卜算','医修','双修','杂学'];
const G = {
  修炼: { cult: [0.016, 0.026], demon: 1, mood: -1 }, 学习: { cult: [0.010, 0.018], mood: -1 }, 求教: { cult: [0.010, 0.016], rel: 2 }, 功法: { cult: [0.018, 0.028], tech: 12 },
  突破: { cult: [0.020, 0.034], demon: 3, mood: -2 }, 稳妥: { cult: [0.006, 0.012], demon: -2, mood: 2 }, 躺平: { cult: [0.001, 0.004], mood: 4, demon: -1 },
  享乐: { cult: [0.001, 0.004], mood: 6, stones: -8 }, 逃避: { cult: [0.001, 0.003], mood: 2, demon: 2, rel: -1 }, 冒险: { cult: [0.008, 0.016], treasure: 14, lifespan: -2, mood: 2 },
  探索: { cult: [0.006, 0.012], treasure: 10, stones: 10 }, 奇遇: { cult: [0.012, 0.022], treasure: 16, stones: 20 }, 秘境: { cult: [0.008, 0.018], treasure: 18, stones: 15, lifespan: -2 },
  财富: { stones: [30, 90], mood: 2 }, 交易: { stones: [20, 60], rel: 2 }, 灵石: { stones: [40, 100] }, 战斗: { cult: [0.015, 0.028], demon: 4, align: -2, lifespan: -2, fame: 2 },
  冲突: { cult: [0.008, 0.016], align: -2, demon: 3, rel: -3 }, 竞争: { cult: [0.010, 0.020], demon: 2, fame: 2 }, 杀道: { cult: [0.020, 0.034], demon: 6, align: -6, lifespan: -2 },
  魔修: { cult: [0.020, 0.032], demon: 7, align: -6 }, 鬼修: { cult: [0.016, 0.028], demon: 5, align: -4 }, 血修: { cult: [0.018, 0.030], demon: 6, align: -5 },
  毒修: { cult: [0.012, 0.022], demon: 3, align: -2 }, 心魔: { cult: [0.010, 0.020], demon: 5, mood: -4 }, 魔道: { cult: [0.018, 0.030], demon: 6, align: -6 },
  社交: { rel: [3, 8], fame: 2, mood: 2 }, 关系: { rel: [4, 10], mood: 2 }, 情缘: { rel: [6, 12], mood: 4 }, 慈悲: { rel: [3, 7], fame: 3, align: 2 }, 拜师: { cult: [0.010, 0.018], rel: 4 },
  家族: { rel: [3, 8], stones: 15 }, 独处: { cult: [0.006, 0.012], demon: -2, mood: 1 }, 独行: { cult: [0.008, 0.016], rel: -2 }, 谨慎: { demon: -2, mood: 1, cult: [0.004, 0.008] },
  安全: { demon: -2, mood: 2 }, 规则: { align: 2, demon: -1, fame: 1 }, 压抑: { demon: 3, mood: -4 }, 情绪: { mood: 3, demon: 2 }, 选择: { cult: [0.006, 0.010], mood: 1 },
  责任: { fame: 3, rel: 3, mood: -1 }, 交易: { stones: [25, 70], rel: 1 }, 丹药: { cult: [0.010, 0.018], pill: 1 }, 灵植: { stones: 15, mood: 2, cult: 0.006 }, 灵脉: { cult: [0.012, 0.020], stones: 15 },
  洞府: { cult: [0.010, 0.018], stones: -20 }, 法宝: { treasure: 15, stones: -20, cult: 0.006 }, 寿元: { lifespan: [2, 6], mood: 2 }, 天劫: { cult: [0.020, 0.035], demon: 5, lifespan: -5 },
  飞升: { cult: [0.024, 0.040], demon: 4, fame: 5 }, 道心: { demon: -4, align: 2 }, 体质: { cult: [0.006, 0.012], mood: 2 },
  好奇: { cult: [0.004, 0.010], treasure: 6 }, 政治: { fame: 3, rel: 2, demon: 1 }, 名声: { fame: 3 }, 压抑: { demon: 3, mood: -4 }, 逆商: { mood: 4, cult: 0.006 }
};
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); }
function pick(arr, h, salt) { return arr[(h + (salt || 0)) % arr.length]; }
function rangeFrom(v, h, scale) { if (typeof v === 'number') return v; if (!Array.isArray(v)) return 0; const lo = Math.round(v[0] * scale), hi = Math.round(v[1] * scale); return lo + ((h) % Math.max(1, hi - lo + 1)); }
function effectFor(tag, idx, seedNum, isSchool) {
  const h = hash(seedNum + ':' + idx + ':' + tag);
  const g = G[tag] || { cult: [0.004, 0.010], mood: 1 };
  const e = { cultPct: 0, stones: 0, lifespan: 0, demon: 0, align: 0, fame: 0, rel: 0, mood: 0, techChance: 0, treasureChance: 0, pill: 0, attr: {} };
  const stageScale = 1;
  if (g.cult) e.cultPct = +(g.cult[0] + ((h % 1000) / 1000) * (g.cult[1] - g.cult[0])).toFixed(4);
  if (g.stones) e.stones = rangeFrom(g.stones, h, 1);
  if (g.lifespan) e.lifespan = rangeFrom(g.lifespan, h, 1);
  if (g.demon) e.demon = g.demon + (h % 2);
  if (g.align) e.align = g.align;
  if (g.fame) e.fame = g.fame;
  if (g.rel) e.rel = rangeFrom(g.rel, h, 1);
  if (g.mood) e.mood = g.mood;
  if (g.tech) e.techChance = g.tech;
  if (g.treasure) e.treasureChance = g.treasure;
  if (g.pill) e.pill = 1;
  if (isSchool) {
    e.cultPct = Math.max(e.cultPct, 0.014 + (h % 7) / 1000);
    e.techChance = Math.max(e.techChance, 0);
    if (['魔修','鬼修','血修','魂修','毒修','杀道','媚术'].indexOf(tag) !== -1) { e.demon = Math.max(e.demon, 3); e.align = Math.min(e.align, -2); }
    if (['佛修','儒修','医修','卜算','体修'].indexOf(tag) !== -1) { e.align = Math.max(e.align, 1); e.demon = Math.min(e.demon, -1); }
  }
  if (!Object.values(e).some(v => typeof v === 'number' && v !== 0)) e.mood = 1;
  // 基础心情波动
  if (!e.mood) e.mood = (h % 2 === 0 ? 1 : -1);
  return e;
}
function leanOf(label, tag, idx) {
  if (/逃|躲|弃|拒|忍|瞒|观|等|退|不|认|旁|静|守/.test(label)) return '稳妥';
  if (/冲|战|探|争|闯|夺|偷|试|闯|杀|斗|拼/.test(label)) return '冒险';
  if (/学|练|问|拜|求|修|炼|读|悟|磨|研/.test(label)) return '求道';
  if (/让|帮|分|捐|护|救|陪|劝|和|聊/.test(label)) return '仁厚';
  if (/卖|买|拍|赌|借|贷|赚|囤/.test(label)) return '逐利';
  if (/享|玩|吃|喝|睡|摆|躺/.test(label) || tag === '躺平' || tag === '享乐') return '怠惰';
  return ['进取', '稳妥', '观望'][idx % 3];
}
function makeQualifier(stage, n) {
  const A = ['青灯','暮色','寒潭','孤峰','长夜','旧岁','残雪','远山','古木','幽谷','晨钟','晚照','烟雨','霜桥','松风','竹影','空山','流霞','古道','深院'];
  const B = ['问心','守夜','听雨','悟道','寻踪','旧约','新途','归尘','临渊','照影','闻钟','独行','试剑','观星','渡厄','怀古','拾遗','折梅','候月','踏雪'];
  const idx = n % (A.length * B.length);
  return A[Math.floor(idx / B.length)] + B[idx % B.length];
}
const usedTitles = new Set();
const usedTexts = new Set();
const stageDupCount = {};
const out = [];
seeds.sort((a, b) => a.n - b.n);
seeds.forEach((s, i) => {
  const st = STAGE_INFO[s.stage];
  let title = s.title.replace(/[。；;]+$/, '').trim();
  if (usedTitles.has(title)) {
    const k = (stageDupCount[s.stage] = (stageDupCount[s.stage] || 0) + 1);
    let q = makeQualifier(s.stage, k * 7 + 3);
    let cand = title + '·' + q;
    let spin = 1;
    while (usedTitles.has(cand)) { q = makeQualifier(s.stage, k * 7 + 3 + spin * 13); cand = title + '·' + q; spin++; }
    title = cand;
  }
  usedTitles.add(title);
  const labels = s.labels.split('/').map(x => x.trim()).filter(Boolean);
  const tagsRaw = s.tags.split('/').map(x => x.replace(/[。；;]+$/, '').trim()).filter(Boolean);
  const tags = tagsRaw.map((t, j) => ({ label: labels[j] || labels[0], tag: t }));
  const options = tags.map((t, idx) => {
    const isSchool = SCHOOL_TAGS.indexOf(t.tag) !== -1;
    return {
      id: 'x' + s.n + 'o' + idx,
      label: t.label, lean: leanOf(t.label, t.tag, idx),
      tag: t.tag, tags: [t.tag], effects: effectFor(t.tag, idx, s.n, isSchool)
    };
  });
  // 类别与文本
  let category = categoryOf(s.title);
  const stageAtmo = pick(STAGE_ATMO[s.stage], s.n * 3 + 1);
  const young = s.stage === '幼年' || s.stage === '少年';
  const scene = young ? pick(YOUNG_SCENE[s.stage], s.n * 5 + 2) : pick(CAT_SCENE[category] || CAT_SCENE['日常'], s.n * 5 + 2);
  const detail = young ? pick(YOUNG_DETAIL[s.stage], s.n * 7 + 4) : pick(CAT_DETAIL[category] || CAT_DETAIL['日常'], s.n * 7 + 4);
  const close = pick(STAGE_CLOSE[s.stage], s.n * 11 + 5);
  const labelLine = labels.length >= 2
    ? '有人劝你' + labels[0] + '，有人主张' + labels[1] + (labels[2] ? '，也有人打算' + labels[2] : '') + '。'
    : '你只有一条路可走：' + labels[0] + '。';
  const baseTitle = s.title.replace(/[。；;]+$/, '');
  let text = stageAtmo + '，' + scene + '。「' + baseTitle + '」压在心头：' + detail + '。' + labelLine + close;
  // 长度校准到 80-150
  const variants = [stageAtmo, scene, detail, close];
  let adjust = 0;
  while (text.length < 80 && adjust < 3) {
    text = stageAtmo + '，' + scene + '。「' + baseTitle + '」压在心头：' + detail + '，' + (young ? pick(YOUNG_DETAIL[s.stage], s.n * 7 + 4 + adjust + 1) : pick(CAT_DETAIL[category] || CAT_DETAIL['日常'], s.n * 7 + 4 + adjust + 1)) + '。' + labelLine + close;
    adjust++;
  }
  if (text.length > 150) {
    text = stageAtmo + '，' + scene + '。「' + baseTitle + '」压在心头：' + detail + '。' + labelLine;
    if (text.length < 80) text += close;
  }
  if (text.length < 80) text += pick(STAGE_CLOSE[s.stage], s.n * 13 + 9);
  if (text.length > 150) text = text.slice(0, 148) + '。';
  let guard = 0;
  while (usedTexts.has(text) && guard < 6) {
    text = stageAtmo + '，' + (young ? pick(YOUNG_SCENE[s.stage], s.n * 5 + 2 + guard + 1) : pick(CAT_SCENE[category] || CAT_SCENE['日常'], s.n * 5 + 2 + guard + 1)) + '。「' + baseTitle + '」找上门来：' + (young ? pick(YOUNG_DETAIL[s.stage], s.n * 7 + 4 + guard + 2) : pick(CAT_DETAIL[category] || CAT_DETAIL['日常'], s.n * 7 + 4 + guard + 2)) + '。' + labelLine + close;
    if (text.length > 150) text = text.slice(0, 148) + '。';
    guard++;
  }
  usedTexts.add(text);
  // 正魔倾向（用于权重）
  let alignBias = 0;
  options.forEach(o => {
    if (['魔修','鬼修','血修','魂修','杀道','毒修','魔道','心魔'].indexOf(o.tag) !== -1) alignBias -= 1;
    if (['佛修','儒修','正道','规则','慈悲','双修','医修'].indexOf(o.tag) !== -1) alignBias += 1;
  });
  // 功法/法宝获取事件：约 6% 事件带，概率低
  const special = s.n % 17 === 0 || /功法|剑|刀|诀|经|法|阵|符|丹|器/.test(s.title) && s.n % 11 === 0;
  out.push({
    id: 'xx' + String(s.n).padStart(4, '0'), seed: s.n, title, stage: s.stage,
    minAge: st.min, maxAge: st.max, category,
    tags: Array.from(new Set(options.map(o => o.tag))), alignBias,
    gainTech: special && s.n % 2 === 0, gainTreasure: special && s.n % 2 === 1,
    text, options
  });
});
fs.writeFileSync(path.join(ROOT, 'js/xx-events.js'), '/* 由 tools/gen_xx_events.js 生成：1000 个修仙年度事件（标题唯一、正文 80-150 字、2-3 选项+闭关） */\n(function (global) {\n  global.LIFE_XX_EVENTS = ' + JSON.stringify(out) + ';\n})(window);\n');
console.log('events', out.length, 'unique titles', usedTitles.size, 'unique texts', usedTexts.size, 'stage', out.reduce((m, e) => { m[e.stage] = (m[e.stage] || 0) + 1; return m; }, {}));
const badLen = out.filter(e => e.text.length < 80 || e.text.length > 150);
console.log('badLen', badLen.length, badLen.slice(0, 5).map(e => [e.seed, e.text.length]));
console.log('text empty', out.filter(e => !e.text).length, 'options bad', out.filter(e => e.options.length < 2 || e.options.length > 3).length);
const texts = new Set(out.map(e => e.text));
console.log('dup texts', out.length - texts.size);
$=[...usedTitles];
