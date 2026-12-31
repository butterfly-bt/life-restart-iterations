/* 年度事件种子 71-90：中年 20 个（36-60岁） */
(function (global) {
  'use strict';
  global.LIFE_EVENTS_MID = [
    { seed:71, stage:'中年', id:'s071', title:'晋升名额只有一个', require:{ tag:'职业', min:1 }, minAge:36, maxAge:55, weight:3, tags:['职业','社交','风险'],
      text:'部门空出一个总监位，你和另一位同事都够资历。上周汇报时你讲得最扎实，可听说他陪高层打过两次球，还主动接了最棘手的跨部门项目。人事找你谈话，问「愿不愿意先让一步、明年再考虑」。会议室的门关着，桌上两份业绩表并排放着。',
      options:[
        { id:'a', label:'主动争取，把成绩和规划摆上台', seedTag:'职业', tags:['职业','领导'], check:{attr:'charm',dc:11}, success:{ text:'你把过往项目和后续思路讲得清楚，最终名单上写了你的名字，担子也跟着重了。', fame:8, money:3500, tags:['职业','晋升'], job:{action:'promote'} }, fail:{ text:'评审更看重关系与资历，你没争到，回来后照常带组，心里却记了一笔。', mood:-5, tags:['职业'] } },
        { id:'b', label:'主动让一步，换一个稳妥条件', seedTag:'社交', tags:['社交','关系'], check:null, success:{ text:'你提了调薪和项目自主权，对方也记了这份情，第二年真被推上了位。', money:1500, rel:5, tags:['社交','职业'], job:{action:'promote'} } },
        { id:'c', label:'不耗了，带团队另起炉灶', seedTag:'风险', tags:['风险','创业'], check:{attr:'will',dc:11}, success:{ text:'两个老部下愿意跟你走，新团队不大却劲往一处使，半年后接到了第一单。', money:4000, tags:['风险','创业起步'], job:{action:'leave', reason:'辞职创业'} }, fail:{ text:'离职手续办得干脆，新公司却没如期开起来，空窗几个月才稳住。', money:-4000, mood:-6, tags:['风险'], job:{action:'leave', reason:'创业未成，辞职待业'} } }
      ] },
    { seed:72, stage:'中年', id:'s072', title:'一纸调整通知', minAge:36, maxAge:58, weight:3, tags:['职业','学习','情绪'],
      text:'上午全员会开得比平时短，紧接着主管单独叫你进小会议室，桌上放着一份业务调整方案：你所在的整条线并入别处，岗位需在月底前重新选择。多年攒下的熟悉流程忽然换了标签，HR 递来两张表：内部转岗或协商离开。',
      options:[
        { id:'a', label:'争取内部转岗，抢先挑新岗位', seedTag:'职业', tags:['职业','竞争'], check:{attr:'charm',dc:10}, success:{ text:'你提前找好了接收部门，带着旧人脉过去，三个月就摸清了新业务。', money:500, tags:['职业'] }, fail:{ text:'接收方满编，转岗没批下来，最后按协商方案办了离职。', money:-2000, mood:-5, tags:['职业'], job:{action:'leave', reason:'调整未转岗，协商离职'} } },
        { id:'b', label:'趁空档学门新本事再出发', seedTag:'学习', tags:['学习','转型'], check:{attr:'will',dc:9}, success:{ text:'两个月密集学习和考证，再入职时进了个更新鲜的行当，反倒比从前有劲。', attrs:{intel:1}, money:1000, tags:['学习','职业'], job:{action:'jump', level:'技术岗'} }, fail:{ text:'课程买得不少却没学透，投出去的简历回音有限，存款一天天薄下去。', money:-3000, mood:-6, tags:['学习'], job:{action:'leave', reason:'调整后未转岗，离职学习'} } },
        { id:'c', label:'领了补偿先歇一阵', seedTag:'情绪', tags:['情绪','躺平'], check:null, success:{ text:'你睡了几天好觉，白天去菜场和公园，紧绷多年的人终于缓过一口气。', money:2000, health:5, mood:3, tags:['情绪','躺平'], job:{action:'leave', reason:'拿补偿离职休整'} } }
      ] },
    { seed:73, stage:'中年', id:'s073', title:'月供与闲钱', minAge:36, maxAge:60, weight:3, tags:['财富','风险','压力'],
      text:'年终奖到账，账上头一回有一笔不算紧张的余钱。银行客户经理劝提前还贷省利息，朋友却拉你去看一个回报更高的项目，孩子下学期的费用表也压在冰箱门上。提前还了踏实，投出去可能多赚，也可能连本金一起套住。',
      options:[
        { id:'a', label:'提前还掉一部分贷款', seedTag:'财富', tags:['财富','稳健'], check:null, success:{ text:'月供降了一截，夜里翻账单时心里松快许多，虽少了点潜在收益，却睡得稳。', money:-5000, mood:5, tags:['财富','稳健'] } },
        { id:'b', label:'留着现金去搏更高回报', seedTag:'风险', tags:['风险','理财'], check:{attr:'luck',dc:12}, success:{ text:'那笔投资按时兑付，收益抵了小半年月供，你庆幸留住了流动性。', money:6000, tags:['风险','理财'] }, fail:{ text:'项目延期兑付，钱一时取不出来，月供照旧，压力反倒比从前更沉。', money:-6000, mood:-8, tags:['风险','压力'] } },
        { id:'c', label:'什么都不动，先留作应急', seedTag:'压力', tags:['压力','稳健'], check:null, success:{ text:'你把钱分进活期和备用金，谁也没给压力，却扛住了后来那次突发开销。', mood:3, tags:['压力','稳健'] } }
      ] },
    { seed:74, stage:'中年', id:'s074', title:'孩子的成绩单', require:{ tag:'有子女', min:1 }, minAge:36, maxAge:55, weight:3, tags:['家庭','学习','关系'],
      text:'家长会后你手里多了张名次表，孩子低着头站在沙发边，书包带子被捏得发皱。妻子主张再报两个班不能输在起跑线，你想起自己小时候被推着往前走的滋味。夜里房门缝下还亮着灯，那道亲子之间的题，比卷子难得多。',
      options:[
        { id:'a', label:'加码报班，盯紧成绩', seedTag:'学习', tags:['学习','家庭'], check:{attr:'will',dc:10}, success:{ text:'一学期后名次回升，孩子也争气，只是周末再没空去公园，父女间话少了几句。', money:-3000, fame:2, tags:['学习','家庭'] }, fail:{ text:'钱花了不少，孩子却更沉默，一次测验仍没起色，你开始怀疑这法子。', money:-3000, rel:-5, tags:['学习','冲突'] } },
        { id:'b', label:'放养，先保住睡眠和兴趣', seedTag:'家庭', tags:['家庭','关系'], check:null, success:{ text:'你撤掉两节课，改成周末一起骑车，成绩没冲上去，孩子却肯主动聊学校了。', rel:8, mood:4, tags:['家庭','关系'] } },
        { id:'c', label:'陪着一起定计划，不替他决定', seedTag:'关系', tags:['关系','沟通'], check:{attr:'charm',dc:10}, success:{ text:'三个人在餐桌前把目标拆成小块，孩子自己挑了两项，执行得比预期稳。', rel:7, tags:['关系','沟通'] }, fail:{ text:'计划写了满满一页，执行两周就散了，你索性把标准放宽了些。', rel:-1, tags:['关系'] } }
      ] },
    { seed:75, stage:'中年', id:'s075', title:'父母的体检报告', minAge:38, maxAge:60, weight:3, tags:['家庭','健康','道德'],
      text:'父亲在电话里轻描淡写说「小毛病」，报告单却从快递盒里滑出几行需要复查的字。兄弟姐妹在群里各自说忙，母亲嘴上不要钱，挂号和住院却都要人陪。你翻了翻排班表，又看了眼存款，那一瞬间忽然成了家里被默认的顶梁柱。',
      options:[
        { id:'a', label:'出钱又请假陪着复查', seedTag:'家庭', tags:['家庭','扛起家计'], check:{attr:'will',dc:9}, success:{ text:'手续、陪床、用药你一项项安排妥当，父亲出院时攥着你的手说了句「辛苦了」。', money:-6000, rel:10, health:-3, tags:['家庭','扛起家计'] }, fail:{ text:'假批得仓促，工作也被耽误，复查结果尚好，人却累到在走廊长椅上睡着。', money:-6000, health:-6, mood:-4, tags:['家庭','扛起家计'] } },
        { id:'b', label:'出钱，请护工和兄弟轮班', seedTag:'健康', tags:['健康','边界'], check:null, success:{ text:'你把费用分摊清楚、请了专人照护，兼顾了工作，家里也没人觉得被亏待。', money:-3500, rel:3, tags:['健康','边界'] } },
        { id:'c', label:'实在抽不开身，先寄钱', seedTag:'道德', tags:['道德','情绪'], check:null, success:{ text:'钱准时到账，电话也每晚打，可母亲那头沉默的几秒总在你耳边留着。', money:-2000, rel:-5, mood:-6, tags:['道德','情绪'] } }
      ] },
    { seed:76, stage:'中年', id:'s076', title:'镜子里的人', require:{ tag:'职业', min:2 }, minAge:38, maxAge:55, weight:3, tags:['职业','健康','躺平'],
      text:'连续几个季度没休过完整周末，某天早起刮胡子，镜子里那张脸陌生得让人停住。职称、房贷、孩子的补习费都在往前推，而体检单上多出的两个箭头也在提醒你。同事有人琢磨转行，有人办了健身卡，也有人干脆认了「就这样吧」。',
      options:[
        { id:'a', label:'真转行，换一种活法', seedTag:'职业', tags:['职业','风险'], check:{attr:'will',dc:12}, success:{ text:'收入先降后升，头一年手紧，可新行当让你重新有了早上起床的理由。', money:-4000, mood:8, tags:['职业','转型'] }, fail:{ text:'跨行门槛比想的高，兜了一圈又回原行业，简历上多了段说不清的空档。', money:-5000, mood:-7, tags:['职业','风险'] } },
        { id:'b', label:'不换工作，先把身体拉回来', seedTag:'健康', tags:['健康','意志'], check:{attr:'will',dc:9}, success:{ text:'戒了夜宵、每周三次快走，半年后指标回落，连开会都不容易走神了。', health:10, mood:4, tags:['健康','意志'] }, fail:{ text:'坚持了三周就因加班断了，痛点还在，只是比从前更清楚该往哪改。', health:-3, tags:['健康'] } },
        { id:'c', label:'认了，先这么摆着吧', seedTag:'躺平', tags:['躺平','情绪'], check:null, success:{ text:'你把闹钟调晚十分钟，少接一份多余的活，日子不亮堂，却也没再硬逼自己。', mood:2, health:-2, tags:['躺平'] } }
      ] },
    { seed:77, stage:'中年', id:'s077', title:'出差酒店的那条消息', require:{ tag:'已婚', min:1 }, minAge:38, maxAge:58, weight:2, tags:['关系','道德','风险'],
      text:'连着两周在外地驻场，夜里有人发来一句「今天也一个人吗」，语气比同事近了些。由于常年各忙各的，你和伴侣最近几次通话都只剩家务安排。手机屏幕暗下去又亮起来，回不回、说不说，忽然成了一道关于分寸与诚实的题。',
      options:[
        { id:'a', label:'明确回绝，守住边界', seedTag:'道德', tags:['道德','边界'], check:{attr:'will',dc:9}, success:{ text:'你客气地回了「不方便多聊」，第二天删掉对话，周末特意回家做了顿饭。', rel:5, mood:2, tags:['道德','边界'] }, fail:{ text:'话说得含糊，对方又追了两句，你关掉手机一夜没睡踏实。', mood:-4, tags:['道德'] } },
        { id:'b', label:'聊下去，先不告诉任何人', seedTag:'风险', tags:['风险','关系'], check:{attr:'luck',dc:12}, success:{ text:'那段暧昧像给平淡日子开了扇窗，可每次回家关上门，心虚都更重一层。', mood:3, rel:-4, tags:['风险','关系'] }, fail:{ text:'消息被伴侣无意看到，家里闹了整整两周，信任裂得比想象中深。', rel:-12, mood:-10, tags:['风险','冲突'] } },
        { id:'c', label:'坦白和伴侣聊聊这段疏远', seedTag:'关系', tags:['关系','沟通'], check:{attr:'charm',dc:11}, success:{ text:'没提细节，只把长久的孤单摊开说，两个人重新约了固定的相处时间。', rel:8, mood:4, tags:['关系','沟通'] }, fail:{ text:'话说得太急，对方先愣住又生气，好几天才肯坐下来认真听。', rel:-5, mood:-6, tags:['关系'] } }
      ] },
    { seed:78, stage:'中年', id:'s078', title:'账户一片绿的时候', minAge:38, maxAge:60, weight:2, tags:['理财','风险','规则'],
      text:'那笔重仓的持仓连跌了三个月，账面浮亏数字比一年工资还大。群里有人喊「扛住就是胜利」，也有人已经割肉离场。券商客服每天发来风险提示，老伴问起时你只说「再看看」。割了就成真亏损，不割又怕下一个月更难看。',
      options:[
        { id:'a', label:'按预案止损，保留本金', seedTag:'理财', tags:['理财','规则'], check:{attr:'will',dc:10}, success:{ text:'你按年初写下的止损线卖了大半，虽亏了一笔，却保住了继续上场的本钱。', money:-4500, tags:['理财','规则'] }, fail:{ text:'手一软没下得去手，又拖了两周，后来割在低点，比原计划多亏一截。', money:-7000, mood:-7, tags:['理财'] } },
        { id:'b', label:'加仓摊薄，赌一次反弹', seedTag:'风险', tags:['风险','冒险'], check:{attr:'luck',dc:14}, success:{ text:'熬过最冷的那个季度后行情回暖，均价被拉低，年底终于翻回了本金。', money:3000, mood:5, tags:['风险'] }, fail:{ text:'越补越跌，家用被挤占，最后不得不认赔离场，家里为这事冷了好几天。', money:-11000, rel:-5, mood:-10, tags:['风险','压力'] } },
        { id:'c', label:'查清底层资产再维权', seedTag:'规则', tags:['规则','谨慎'], check:{attr:'intel',dc:11}, success:{ text:'你翻出销售时的承诺记录投诉，追回一部分费用，也弄清了自己到底买了什么。', money:-2000, tags:['规则','社会经验'] }, fail:{ text:'材料不全，投诉没被支持，索性把余下仓位清空，再不碰看不懂的产品。', money:-5000, tags:['规则'] } }
      ] },
    { seed:79, stage:'中年', id:'s079', title:'二十年后的同学会', minAge:38, maxAge:58, weight:2, tags:['社交','声望','独处'],
      text:'班长在群里订了老教室旁的饭馆，说「都人到中年了，别再比谁混得好」。可真到那晚，车位、表名片、谁换了新城区的房子，还是悄悄摆到了桌面上。有人热络地挨个敬酒，有人只坐在角落笑。你进门时，相册正好翻到毕业那张合影。',
      options:[
        { id:'a', label:'坐主桌，大方聊聊这些年', seedTag:'社交', tags:['社交','声望'], check:{attr:'charm',dc:10}, success:{ text:'你讲得平和又实在，散场后两个老同学约你下回一起爬山，旧关系接上了。', rel:7, fame:4, tags:['社交','人脉'] }, fail:{ text:'被几句玩笑话噎了一下，笑着带过，回家路上觉得没太大意思。', mood:-2, tags:['社交'] } },
        { id:'b', label:'低调坐边角，多听少说', seedTag:'独处', tags:['独处','谨慎'], check:null, success:{ text:'听了一晚上别人的起落，倒把自家日子比得清楚，结账时安静先走了。', mood:3, tags:['独处','谨慎'] } },
        { id:'c', label:'推掉应酬，在家陪家人吃饭', seedTag:'关系', tags:['关系','家庭'], check:null, success:{ text:'饭桌上孩子讲了个笑话，妻子给你添了碗汤，你忽然觉得这比同学会更值得。', rel:6, mood:5, tags:['关系','家庭'] } }
      ] },
    { seed:80, stage:'中年', id:'s080', title:'年度体检的复查单', minAge:40, maxAge:62, weight:3, tags:['健康','意志','风险'],
      text:'体检中心打来电话，说有两项指标需要尽快去专科复查，语气客气却不容拖。你手里排着下周的出差和季度汇报，便顺手把预约推迟了半个月。夜里躺下时，报告上那个向上的箭头总在眼前晃，家人问起，你还是那句「没事，改天去」。',
      options:[
        { id:'a', label:'立刻请假复查，按医嘱调整', seedTag:'健康', tags:['健康','意志'], check:{attr:'will',dc:8}, success:{ text:'查完是虚惊加早期干预，医生开了调理方案，你按时执行，半年后箭头平了。', money:-1500, health:9, tags:['健康','意志'] }, fail:{ text:'复查发现确有问题需长期服药，所幸发现得早，从此作息被硬性改了。', money:-3000, health:-4, tags:['健康','患病'] } },
        { id:'b', label:'改掉作息和饮食，先自己观察', seedTag:'意志', tags:['意志','健康'], check:{attr:'will',dc:11}, success:{ text:'戒酒、早睡、每天走路，三个月后指标自己好转，这回是真把习惯改了。', health:6, tags:['意志','健康'] }, fail:{ text:'坚持不到一个月就因应酬破戒，复查时数字更难看了些。', health:-7, tags:['意志','风险'] } },
        { id:'c', label:'先拖着，忙完这阵再说', seedTag:'风险', tags:['风险','健康'], check:null, success:{ text:'忙完才去，所幸没恶化，只是被医生念了半天，自己后背也出了一层汗。', health:-5, tags:['风险'] } }
      ] },
    { seed:81, stage:'中年', id:'s081', title:'老本行又起了风', require:{ any:[{tag:'创业起步',min:1},{tag:'逆商',min:1}] }, minAge:40, maxAge:58, weight:2, tags:['创业','合作','风险'],
      text:'行业换了新政策，从前熟门熟路的老本行忽然又有了空档。以前带过的徒弟提议拉你一起再开一间，说「你管方向我管执行」；也有人劝这把年纪别再押身家。存款够输一次，却不够输两次，而那张旧名片还压在抽屉最底层。',
      options:[
        { id:'a', label:'再战一次，自己主导', seedTag:'创业', tags:['创业','风险'], check:{attr:'will',dc:12}, success:{ text:'凭多年积累的老客户和口碑，第二摊比第一年顺得多，年底终于稳稳盈利。', money:8000, fame:7, tags:['创业','创业起步'] }, fail:{ text:'行情变得比预想快，货和人都没跟上，赔进去一笔，人也累得够呛。', money:-7000, health:-5, tags:['创业','风险'] } },
        { id:'b', label:'只入股不出面，帮徒弟把关', seedTag:'合作', tags:['合作','谨慎'], check:{attr:'intel',dc:9}, success:{ text:'你只占小股、只做顾问，赚了分红、输了有限，交情也一直没被账目磨薄。', money:1800, rel:5, tags:['合作','谨慎'] }, fail:{ text:'经营细节没看住，分红没等到，本金折了小半，好在没伤筋动骨。', money:-2000, tags:['合作'] } },
        { id:'c', label:'不碰了，安稳拿工资', seedTag:'风险', tags:['风险','稳健'], check:null, success:{ text:'你把名片收回去，周末照常带家人出门，风起风落都与自己无关了。', mood:4, tags:['稳健'] } }
      ] },
    { seed:82, stage:'中年', id:'s082', title:'岗位在悄悄改名', minAge:40, maxAge:58, weight:2, tags:['职业','学习','稳定'],
      text:'公司内部换了套新系统，岗位说明改了三页，老经验一夜之间要在新流程里重新验证。年轻人上手飞快，你却要每晚看两小时操作手册。培训通知贴出来时，旁边还有一栏「自愿申请调去支持岗」，意思是退到不那么核心的位置。',
      options:[
        { id:'a', label:'硬啃新技能，跟住这一轮', seedTag:'学习', tags:['学习','职业'], check:{attr:'intel',dc:11}, success:{ text:'两个月后你不但会用新系统，还把老业务的经验补进培训里，成了两边都找的人。', attrs:{intel:1}, fame:5, money:1500, tags:['学习','职业'] }, fail:{ text:'学得慢了半拍，考核勉强过关，位置还在，却明显不如从前顺手。', mood:-4, tags:['学习'] } },
        { id:'b', label:'换一家还在用老办法的公司', seedTag:'职业', tags:['职业','选择'], check:null, success:{ text:'跳去一家节奏更慢的单位，经验立刻派上用场，上下班也终于准点。', money:800, health:3, tags:['职业','稳定'] } },
        { id:'c', label:'申请退到支持岗', seedTag:'稳定', tags:['稳定','躺平'], check:null, success:{ text:'活轻了、责任小了，工资少一截，但夜里终于不用再开电脑。', money:-1000, health:4, mood:3, tags:['稳定','躺平'] } }
      ] },
    { seed:83, stage:'中年', id:'s083', title:'餐桌上的顶撞', require:{ tag:'有子女', min:1 }, minAge:38, maxAge:58, weight:2, tags:['家庭','关系','权威'],
      text:'孩子嫌你管得太多，把筷子往桌上一放，回房摔了门。你想起自己当年也是这样被父亲训着长大，那时发誓以后要讲道理，如今却在「为你好」三个字里不知不觉用了同样的语气。门外安静下来，妻子看了你一眼，没说话。',
      options:[
        { id:'a', label:'敲门进去，先听孩子说完', seedTag:'关系', tags:['关系','沟通'], check:{attr:'charm',dc:10}, success:{ text:'听完整整十分钟，你才发现他在意的不是管束，是没被当大人看。', rel:8, mood:3, tags:['关系','沟通'] }, fail:{ text:'没聊两句又急了，门重新关上，你也坐在客厅叹了半晚的气。', rel:-3, tags:['关系'] } },
        { id:'b', label:'坚持规矩，先不低头', seedTag:'权威', tags:['权威','家庭'], check:{attr:'will',dc:9}, success:{ text:'边界立住了，几天后孩子自己出来吃饭，话虽少，却没再硬碰硬。', rel:-1, tags:['权威','家庭'] }, fail:{ text:'僵了整整一周，谁也不肯先开口，饭桌比从前更安静。', rel:-6, mood:-5, tags:['权威','冲突'] } },
        { id:'c', label:'索性不管，随他去', seedTag:'家庭', tags:['家庭','放任'], check:null, success:{ text:'你收回了那句唠叨，孩子反倒过两天主动来问作业，松手有时比抓紧管用。', rel:4, tags:['家庭','放任'] } }
      ] },
    { seed:84, stage:'中年', id:'s084', title:'老同学来借大钱', minAge:38, maxAge:60, weight:2, tags:['关系','财富','边界'],
      text:'多年不联系的老同学忽然约饭，聊了半小时近况便开口：生意周转向你借五万，说两个月就还，还当场发了身份证照片。朋友私下提醒「这年头借钱容易要钱难」，可当年他曾在你最困难时替你垫过一次宿舍费。',
      options:[
        { id:'a', label:'念旧情借出，写好借条', seedTag:'关系', tags:['关系','社交'], check:{attr:'charm',dc:10}, success:{ text:'借条写得清楚，三个月后钱分两笔还清，还捎来一盒老家的茶，交情更稳了。', money:-5000, rel:7, tags:['关系'] }, fail:{ text:'到期一拖再拖，催得尴尬，钱没全回来，往后的饭局也少了。', money:-8000, rel:-8, mood:-6, tags:['关系','被骗'] } },
        { id:'b', label:'只借能承受的一小笔', seedTag:'边界', tags:['边界','谨慎'], check:null, success:{ text:'你如实说明家底，只拿出一万应急，对方道谢收下，双方都没为难。', money:-1000, rel:2, tags:['边界'] } },
        { id:'c', label:'婉拒，把话讲得恳切', seedTag:'财富', tags:['财富','边界'], check:null, success:{ text:'你解释了房贷与孩子开销，他虽有失落却表示理解，钱守住，情分也还在。', rel:-2, tags:['财富','边界'] } }
      ] },
    { seed:85, stage:'中年', id:'s085', title:'婚姻停在半路', minAge:40, maxAge:60, weight:2, tags:['关系','情绪','选择'],
      text:'这些年两个人像搭伙把日子过下去：账目清楚、孩子带大，却很久没有好好说过一句多余的话。她提了次「要不要分开试试」，语气平静得反常。客厅的灯没开，窗外有车驶过，你忽然分不清是舍不得这个人，还是舍不得这十几年的惯性。',
      options:[
        { id:'a', label:'坐下来认真修复，约一次长谈', seedTag:'关系', tags:['关系','沟通'], check:{attr:'charm',dc:12}, success:{ text:'那晚把积攒的委屈都说尽，后来一起报了门周末课，慢慢把「我们」找回来一点。', rel:9, mood:4, tags:['关系','复合'] }, fail:{ text:'谈完才发现想要的生活已错开太远，最后仍好聚好散，只是少了些怨气。', rel:-10, mood:-6, tags:['关系','离婚'] } },
        { id:'b', label:'同意分开，把财产和抚养谈清', seedTag:'选择', tags:['选择','情绪'], check:{attr:'will',dc:9}, success:{ text:'手续办得克制，各自搬进新住处，半年后都能平静地一起参加孩子的家长会。', money:-6000, rel:-6, mood:-2, tags:['离婚','成长'] }, fail:{ text:'分割过程反复拉扯，耗了大半年与一笔钱，情绪也被磨得很薄。', money:-12000, mood:-9, tags:['离婚','冲突'] } },
        { id:'c', label:'先拖着，谁也别先动', seedTag:'情绪', tags:['情绪','压抑'], check:null, success:{ text:'日子照旧往前滑，饭还是一起吃，只是那句话一直悬在桌角没落下来。', mood:-5, tags:['情绪'] } }
      ] },
    { seed:86, stage:'中年', id:'s086', title:'老人该由谁照顾', minAge:42, maxAge:62, weight:2, tags:['家庭','财富','关系'],
      text:'母亲摔倒后需要长期有人照看，兄弟姐妹在群里商量了三天仍没定论：接来同住最省心却挤得下不了脚，请护工要每月固定支出，轮流赡养听着公平却总怕排班起争执。你看着她坐在沙发上慢慢抬手梳头，忽然不敢再等「大家都有空」。',
      options:[
        { id:'a', label:'接到自己家，亲自照看', seedTag:'家庭', tags:['家庭','扛起家计'], check:{attr:'will',dc:10}, success:{ text:'你把客厅腾出一角、夜里起来两次，母亲身体稳住了，家里虽挤却有人气。', money:-3500, health:-5, rel:9, tags:['家庭','扛起家计'] }, fail:{ text:'工作和照护两头撞车，自己也累病一场，最后还是商量着请了半天护工。', money:-4000, health:-9, mood:-6, tags:['家庭'] } },
        { id:'b', label:'出钱请护工，周末固定探望', seedTag:'财富', tags:['财富','边界'], check:null, success:{ text:'费用按份额摊清，专业照护让老人舒服，你周末带她下楼晒太阳，关系也缓和。', money:-5000, rel:4, tags:['财富','家庭'] } },
        { id:'c', label:'召集全家立一份轮养表', seedTag:'关系', tags:['关系','规则'], check:{attr:'charm',dc:10}, success:{ text:'白纸黑字排好月份和费用，起初有人抱怨，执行两轮后反倒再没扯皮。', rel:6, tags:['关系','规则'] }, fail:{ text:'表贴出来了却总有人临时缺席，你又一次成了兜底的那个。', rel:-4, mood:-5, tags:['关系'] } }
      ] },
    { seed:87, stage:'中年', id:'s087', title:'副业要不要做大', require:{ tag:'财富', min:2 }, minAge:38, maxAge:58, weight:2, tags:['财富','风险','精力'],
      text:'周末接的那点活渐渐有了稳定客源，甚至有人催你招两个人、租间小工作室，把副业转正。可主职正处关键期，家里老人孩子也都指着你周末顶上。账算下来扩张有赚头，代价是把最后一点空闲也押进去。',
      options:[
        { id:'a', label:'扩起来，正式转全职', seedTag:'财富', tags:['财富','创业'], check:{attr:'will',dc:12}, success:{ text:'头半年忙得脚不沾地，第三季度订单稳住，收入第一次超过了主职。', money:9000, health:-6, tags:['财富','创业起步'] }, fail:{ text:'招人后管理成本陡增，客源却没跟上，两个月就缩回原位，白耗一笔租金。', money:-5000, mood:-7, tags:['财富','风险'] } },
        { id:'b', label:'维持规模，只守住老客户', seedTag:'精力', tags:['精力','稳健'], check:null, success:{ text:'不增人也不加班，周末做半天，细水长流地补着家用，日子还算从容。', money:1800, health:2, tags:['精力','稳健'] } },
        { id:'c', label:'干脆停掉，把周末还回家', seedTag:'躺平', tags:['躺平','家庭'], check:null, success:{ text:'你回绝了新单子，周六终于能完整陪家人逛趟超市，钱少些也踏实。', rel:5, mood:5, tags:['躺平','家庭'] } }
      ] },
    { seed:88, stage:'中年', id:'s88', title:'医生给出的两个方案', minAge:45, maxAge:68, weight:2, tags:['健康','风险','意志'],
      text:'专科医生把两张方案单并排推过来：一个是创伤略大但一次解决，恢复期要请两个月假；一个是保守治疗、周期长且可能反复。家属在门外压低声音商量，你摸着病历夹，第一次认真掂量「折腾」和「将就」各自要付的代价。',
      options:[
        { id:'a', label:'选一次解决，按医嘱休养', seedTag:'健康', tags:['健康','意志'], check:{attr:'will',dc:9}, success:{ text:'手术顺利，两个月后重新能爬楼梯，你把烟也顺手戒了，身体比从前利索。', money:-9000, health:12, tags:['健康','意志'] }, fail:{ text:'恢复比预期慢，请假超期影响了岗位，但至少病灶清掉了，慢慢养吧。', money:-10000, health:-5, tags:['健康'] } },
        { id:'b', label:'保守治疗，先不挨那一刀', seedTag:'风险', tags:['风险','健康'], check:null, success:{ text:'规律用药加复检，症状控制得尚可，工作没打断，只是每年都得盯着。', money:-3000, health:2, tags:['风险','健康'] }, fail:{ text:'拖了一年反复发作，最后还是做了手术，多受了一轮罪。', money:-9000, health:-8, tags:['风险','患病'] } },
        { id:'c', label:'听偏方试一试，不想住院', seedTag:'意志', tags:['意志','风险'], check:{attr:'luck',dc:13}, success:{ text:'调整饮食和作息后竟缓解不少，医生皱眉却也没反对你继续观察。', health:4, tags:['意志'] }, fail:{ text:'偏方没用还耽误了复查，指标反跳，被家人硬陪着去了医院。', money:-4000, health:-12, tags:['意志','风险'] } }
      ] },
    { seed:89, stage:'中老年', id:'s89', title:'退休倒计时', minAge:52, maxAge:62, weight:2, tags:['财富','职业','安稳'],
      text:'人事发来退休预审表，旁边有人晒出提前退休后的旅行照片，也有人劝「再干两年把养老金基数抬一抬」。储蓄、月供、孩子的婚事还都摆在账本上，而工位上的咖啡已经换了第三任同事。交表日期在月底，你握着笔算了一遍又一遍。',
      options:[
        { id:'a', label:'按点退，把时间还给自己', seedTag:'财富', tags:['财富','安稳'], check:null, success:{ text:'交接完那天你走出大楼，阳光很亮，第一件事是买了张去海边的慢车票。', mood:8, health:5, tags:['安稳','享乐'], job:{action:'retire', reason:'到龄申请退休'} } },
        { id:'b', label:'再干两年，把底子垫厚', seedTag:'职业', tags:['职业','财富'], check:{attr:'will',dc:9}, success:{ text:'多攒了一笔、养老金也涨了，退休时账上从容，办交接时心里很稳。', money:6000, tags:['职业','财富'], job:{action:'delay_retire', years:2} }, fail:{ text:'多撑了一年身体先吃不消，提前病休，反倒没赶上预想中的轻松。', health:-6, tags:['职业'], job:{action:'retire', reason:'身体吃不消，提前病休'} } },
        { id:'c', label:'退而不休，转做顾问', seedTag:'职业', tags:['职业','安稳'], check:{attr:'charm',dc:9}, success:{ text:'每周只去两天，带带新人、喝喝茶，钱够花也不累，节奏刚刚好。', money:2200, rel:4, tags:['职业','安稳'], job:{action:'retire', reason:'退休后返聘为顾问'} }, fail:{ text:'旧同事总找你兜底，顾问做成了全天候，只好笑着再减一次班。', health:-3, tags:['职业'] } }
      ] },
    { seed:90, stage:'中年', id:'s90', title:'家产怎么分', minAge:52, maxAge:68, weight:2, tags:['家庭','财富','关系'],
      text:'老房子要拆迁，补偿款和产权证摆上桌，兄弟姐妹的电话一个接一个。母亲说「趁我还在，早些说清楚，免得以后伤了和气」，可谁都怕自己分得少、谁都觉得自己这些年付出多。饭桌上筷子碰着碗沿，谁也没先提那个数字。',
      options:[
        { id:'a', label:'趁早开家庭会，白纸黑字分明白', seedTag:'财富', tags:['财富','规则'], check:{attr:'charm',dc:11}, success:{ text:'按份额和照护多少列成清单，签完字那天饭桌反而松快了，往后少了许多暗话。', rel:6, tags:['财富','规则'] }, fail:{ text:'会开到一半翻出旧账，不欢而散，钱没分成，电话倒先断了两个。', rel:-8, mood:-6, tags:['财富','冲突'] } },
        { id:'b', label:'多让一点，先护住和气', seedTag:'家庭', tags:['家庭','关系'], check:null, success:{ text:'你主动让出一小块，兄弟们各有退让，钱少了一点，年节还能坐一桌。', money:-5000, rel:7, tags:['家庭','关系'] } },
        { id:'c', label:'先不谈，拖到以后再说', seedTag:'关系', tags:['关系','风险'], check:null, success:{ text:'你把话岔开，眼下谁也不伤，只是这桩事像没拆的信，一直搁在柜顶。', mood:-2, tags:['关系'] } }
      ] }
  ];
})(window);
