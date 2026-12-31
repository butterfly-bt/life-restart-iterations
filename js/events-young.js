/* 年度事件种子 46-70：青年 25 个（19-35岁） */
(function (global) {
  'use strict';
  global.LIFE_EVENTS_YOUNG = [
    { seed:46, stage:'青年', id:'s046', title:'大学专业的分岔', minAge:18, maxAge:25, weight:3, tags:['学习','财富','选择'],
      text:'录取通知书到了，可真正的难题是专业栏：一边是自己喜欢却就业模糊的方向，一边是父母口中「好找活」的热门专业，还有一张转专业申请表压在学长发来的经验帖上。宿舍还没住热，四年要往哪边使劲，已经摆到了眼前。',
      options:[
        { id:'a', label:'按兴趣选，先把喜欢学透', seedTag:'学习', tags:['学习','兴趣'], check:{attr:'intel',dc:9}, success:{ text:'课程对你胃口，翘课最少、笔记最厚，后来竟顺着兴趣找到了合适的方向。', attrs:{intel:1}, mood:5, tags:['学习','兴趣'] }, fail:{ text:'学得投入却撞上就业冷门，毕业那年多绕了一段路，但没后悔过。', mood:-3, tags:['学习'] } },
        { id:'b', label:'挑就业稳的专业', seedTag:'财富', tags:['财富','职业'], check:null, success:{ text:'课表枯燥却扎实，校招时简历过筛率高，第一份offer来得比同学早。', money:1500, tags:['财富','职业'] } },
        { id:'c', label:'先进去再找机会转专业', seedTag:'选择', tags:['选择','风险'], check:{attr:'will',dc:10}, success:{ text:'你边读边补目标专业的课，期末考核过关，转专业申请批了下来。', attrs:{intel:1}, tags:['选择'] }, fail:{ text:'课程两头兼顾不及，绩点卡在门槛下，最后留在原专业安安稳稳读完。', mood:-3, tags:['选择'] } }
      ] },
    { seed:47, stage:'青年', id:'s047', title:'社团招新那条街', minAge:18, maxAge:25, weight:3, tags:['社交','领导','独处'],
      text:'开学第二周，操场边摆满社团摊子：话剧社在吆喝试演，辩论队摆着往届奖杯，还有一个刚成立的新社团缺个发起人。同学拉你挨个逛，你手里攥着三张报名表，既想凑进热闹里，又有点留恋一个人去图书馆的清静。',
      options:[
        { id:'a', label:'加入热闹的社团，多认识人', seedTag:'社交', tags:['社交'], check:{attr:'charm',dc:9}, success:{ text:'第一次活动你就帮着搬道具，散场时多了好几个能一起吃饭的名字。', rel:7, mood:3, tags:['社交','人脉'] }, fail:{ text:'去了两次没接上话，最后只在群里潜水，倒也认清了自己不擅应付。', mood:-2, tags:['社交'] } },
        { id:'b', label:'自己牵头创一个的兴趣社', seedTag:'领导', tags:['领导','创业'], check:{attr:'will',dc:11}, success:{ text:'贴海报、借教室、拉来十几个同伴，第一场活动办砸了些，却真把圈子立住了。', fame:6, rel:5, tags:['领导','创业起步'] }, fail:{ text:'报名的人凑不齐，活动临时取消，你贴出去的海报被雨打湿了一角。', mood:-4, tags:['领导'] } },
        { id:'c', label:'都不报，享受独处', seedTag:'独处', tags:['独处','躺平'], check:null, success:{ text:'图书馆靠窗的位置成了你的固定据点，一学期读完一整排书，心里很定。', attrs:{intel:1}, mood:4, tags:['独处','躺平'] } }
      ] },
    { seed:48, stage:'青年', id:'s048', title:'实习offer的选择', minAge:18, maxAge:25, weight:3, tags:['打工','学习','躺平'],
      text:'暑假还没到，邮箱里先躺了两份回复：一家大厂给日薪可观、能写进简历的实习，但通勤两小时、活儿琐碎；一家小公司人少，愿意让你跟着全流程做，工资只够勉强糊口。室友劝你先去大厂镀金，也有人干脆打算整个夏天躺平。',
      options:[
        { id:'a', label:'去大厂，先拿名头', seedTag:'打工', tags:['打工','职业'], check:{attr:'will',dc:9}, success:{ text:'三个月下来加班不少，简历上添了一行硬邦邦的经历，秋招时确实被多问了几句。', money:3000, health:-5, tags:['打工','职业'] }, fail:{ text:'大部分时间在整理表格，学到的有限，通勤倒磨掉了不少锐气。', money:1800, mood:-4, tags:['打工'] } },
        { id:'b', label:'去小公司，摸清一整条链', seedTag:'学习', tags:['学习','社会经验'], check:null, success:{ text:'从接需求到复盘都由你跟着跑，手上有活、眼里有人，比工资更值钱。', money:900, attrs:{intel:1}, tags:['学习','社会经验'] } },
        { id:'c', label:'不实习，补觉、旅行、发呆', seedTag:'躺平', tags:['躺平'], check:null, success:{ text:'你把攒了一学期的疲惫睡了回去，秋天回校时脸色红润，只是简历空了一栏。', mood:7, health:5, tags:['躺平'] } }
      ] },
    { seed:49, stage:'青年', id:'s049', title:'毕业时要不要考研', minAge:18, maxAge:25, weight:3, tags:['学习','风险','坚持'],
      text:'宿舍里四个人有俩签了工作，一个已经买好考研资料，剩下那个还在犹豫。父母说本科够用、早点自立，导师却提醒你感兴趣的方向需要更高的平台。图书馆自习区的座位要早起抢，而校招宣讲会这周正好连着三场，时间只能押一边。',
      options:[
        { id:'a', label:'全职备考，冲一次', seedTag:'学习', tags:['学习','风险'], check:{attr:'intel',dc:12}, success:{ text:'一整年早出晚归，复试名单里终于有你的名字，门槛跨过去后路宽了许多。', fame:8, attrs:{intel:1}, health:-5, tags:['学习','名校'] }, fail:{ text:'差了几分没进复试，春天里投简历时略显仓促，后来边工作边补了学历。', money:-2000, mood:-6, tags:['学习','风险'] } },
        { id:'b', label:'先工作，攒钱和阅历', seedTag:'风险', tags:['财富','打工'], check:null, success:{ text:'第一笔工资到账那天你给家里转了钱，社会这门课开始由自己交学费。', money:4000, tags:['打工','社会经验'] } },
        { id:'c', label:'边上班边考，二战也认', seedTag:'坚持', tags:['坚持','意志'], check:{attr:'will',dc:11}, success:{ text:'白天上班晚上刷题，第二年终于上岸，你把那段两头赶的日子记了很久。', attrs:{will:1}, fame:5, health:-4, tags:['坚持','学习'] }, fail:{ text:'精力和时间都没拼过全职备考，索性在现岗位踏实下来，也算另一条路。', mood:-2, tags:['坚持'] } }
      ] },
    { seed:50, stage:'青年', id:'s050', title:'有人递来一份心意', minAge:19, maxAge:30, weight:3, tags:['恋爱','关系','独处'],
      text:'合作项目结束后，对方在地铁站口多站了一会儿，说「以后还能一起吃饭吗」。回程的车厢很挤，你却一直记得那句没说完的半截话。朋友起哄让你抓紧，也有人提醒刚安定下来别急着把生活搅乱，手机屏幕上对话停在「到家了吗」。',
      options:[
        { id:'a', label:'认真开始一段关系', seedTag:'恋爱', tags:['恋爱','恋人'], check:{attr:'charm',dc:10}, success:{ text:'第一次约会绕着河走了两圈，谁也没提以后，却都默认明天还会联系。', rel:10, mood:8, tags:['恋爱','恋人'] }, fail:{ text:'相处几次发现节奏合不上，话说到一半就淡了，好在没有闹得不愉快。', mood:-4, tags:['恋爱'] } },
        { id:'b', label:'先暧昧着，不急着定义', seedTag:'关系', tags:['关系','谨慎'], check:null, success:{ text:'你们聊得很密却没贴标签，半年后各自往前走，倒留了一段舒服的记忆。', rel:4, tags:['关系'] } },
        { id:'c', label:'温柔拒绝，守住一个人的节奏', seedTag:'独处', tags:['独处','边界'], check:null, success:{ text:'你把话说得客气又清楚，回到空房间泡了杯茶，清静仍旧是自己的。', mood:3, tags:['独处','边界'] } }
      ] },
    { seed:51, stage:'青年', id:'s051', title:'落脚的地方', minAge:20, maxAge:32, weight:3, tags:['独立','社交','家庭'],
      text:'工作定下后，住处成了第一件要拍板的事：合租便宜且有人分担家务，但室友作息难说；独居安静自由，租金却要占去工资一大半；回家住能省下所有开销，代价是每晚都要听父母过问行程。中介发来三张户型图，都在等你回话。',
      options:[
        { id:'a', label:'合租，先省钱也认点热闹', seedTag:'社交', tags:['社交','独立'], check:{attr:'charm',dc:8}, success:{ text:'室友恰好也爱做饭，周末蹭过两回汤，分摊下来每月还能存下一笔。', money:600, rel:5, tags:['社交','独立'] }, fail:{ text:'半夜脚步声和洗衣机轮班让人神经衰弱，住了三个月就另找了房。', health:-4, mood:-4, tags:['社交'] } },
        { id:'b', label:'咬牙独居，买回完整自由', seedTag:'独立', tags:['独立','躺平'], check:null, success:{ text:'灯想开到几点就几点，周末一整天地板上晒着太阳，贵些也值。', money:-1500, mood:7, tags:['独立'] } },
        { id:'c', label:'先回家住，攒够首付再搬', seedTag:'家庭', tags:['家庭','财富'], check:null, success:{ text:'饭菜现成、开销极低，一年攒出小金库，只是独立性来得慢了些。', money:2500, rel:4, tags:['家庭','财富'] } }
      ] },
    { seed:52, stage:'青年', id:'s052', title:'第一份正式工作', minAge:21, maxAge:28, weight:4, tags:['财富','兴趣','安稳'],
      text:'三份offer并排摊在桌上：一份薪资最高却常年出差，一份薪水平平但正好做自己喜欢的行当，一份稳定到能一眼望见退休。签合同前夜，父母把「别太累」说了三遍，朋友却劝「年轻先挣到钱」。格子间的灯光在招聘软件里一格格亮着。',
      options:[
        { id:'a', label:'选高薪，先把底子攒厚', seedTag:'财富', tags:['财富','职业'], check:{attr:'will',dc:9}, success:{ text:'两年下来账户厚了不少，也见识了出差路上的凌晨，钱包和眼界一起鼓起来。', money:6000, health:-5, tags:['财富','职业'], job:{action:'hire', level:'普通岗'} }, fail:{ text:'强度远超预期，试用期没撑住换了岗，简历上多了一段短经历。', money:1200, mood:-5, tags:['财富'] } },
        { id:'b', label:'选喜欢的，钱少点也认', seedTag:'兴趣', tags:['兴趣','职业'], check:null, success:{ text:'上手比想象快，加班也不觉得耗，半年后作品被主管拿去做了内部分享。', fame:4, mood:6, tags:['兴趣','职业'], job:{action:'hire', level:'技术岗'} } },
        { id:'c', label:'选稳定的，把日子排整齐', seedTag:'安稳', tags:['安稳','选择'], check:null, success:{ text:'朝九晚五，周末能回家吃饭，一眼看得到头，却也难得地踏实。', money:2000, health:3, tags:['安稳'], job:{action:'hire', level:'普通岗'} } }
      ] },
    { seed:53, stage:'青年', id:'s053', title:'又是一周连轴转', minAge:22, maxAge:38, weight:3, tags:['健康','边界','躺平'],
      text:'项目上线前最后一周，群里每晚十一点还在改需求，主管说「熬过这阵就调休」。有人默默点开外卖，有人已经连续三天没在十二点前躺下。你在工位上揉着发酸的眼，手边是没喝完的第三杯咖啡，调休表却始终没发下来。',
      options:[
        { id:'a', label:'扛下来，先把项目交付', seedTag:'健康', tags:['健康','职业'], check:{attr:'will',dc:10}, success:{ text:'上线那天没出事故，主管在会上点名表扬，可连着两周你都睡得很浅。', money:1500, fame:5, health:-8, tags:['职业','健康'] }, fail:{ text:'周五半夜改崩了一版，返工到天亮，人病了一场，调休最后只批了一天。', health:-12, mood:-6, tags:['健康'] } },
        { id:'b', label:'按约定下班，明确边界', seedTag:'边界', tags:['边界','职业'], check:{attr:'will',dc:9}, success:{ text:'你把排期摊开说清，主管虽皱眉却没再临时加码，作息守住了。', health:3, rel:-2, tags:['边界'] }, fail:{ text:'被贴上「不够拼」的标签，年终评级低了一档，但身体没垮。', money:-800, health:2, tags:['边界'] } },
        { id:'c', label:'摸鱼保命，能拖就拖', seedTag:'躺平', tags:['躺平'], check:null, success:{ text:'你按点交手里的活，多余的不揽，脸色比同事都好，升职也慢半拍。', health:5, mood:4, tags:['躺平'] } }
      ] },
    { seed:54, stage:'青年', id:'s054', title:'猎头打来电话', minAge:23, maxAge:40, weight:3, tags:['财富','风险','稳定'],
      text:'午休时陌生号码打进来，对方开口就报出一个比现在高四成的薪资，岗位描述听着正好用得上你这几年的经验。可现任团队刚磨合顺手，主管上月才提过梯队培养；跳槽意味着重新证明自己，也意味着放弃还没兑现的期权。',
      options:[
        { id:'a', label:'跳过去，赌一把新平台', seedTag:'财富', tags:['财富','风险'], check:{attr:'charm',dc:10}, success:{ text:'面谈顺利，入职后薪资确实涨了，头半年压力大却也打开了新视野。', money:7000, fame:4, health:-4, tags:['财富','职业'], job:{action:'jump', bump:1} }, fail:{ text:'新团队和描述里完全不一样，试用期没过；原公司也以「心已不在」为由把你辞退。', money:-2000, mood:-7, tags:['财富','风险'], job:{action:'fire', cause:'jump_fail', reason:'跳槽失败，被原公司辞退'} } },
        { id:'b', label:'留下，等手头的项目收尾', seedTag:'稳定', tags:['稳定','职业'], check:null, success:{ text:'项目落地后你被提了一级，虽没立刻涨薪，话语权却实打实多了。', fame:4, rel:3, tags:['稳定','职业'], job:{action:'promote'} } },
        { id:'c', label:'不跳，顺便准备考编', seedTag:'稳定', tags:['稳定','学习'], check:{attr:'will',dc:10}, success:{ text:'周末刷题半年，笔试面试一次过关，从此作息规整得让朋友羡慕。', fame:5, health:4, tags:['稳定','职业'], job:{action:'jump', company:'市直机关', position:'科员', level:'普通岗'} }, fail:{ text:'边工作边备考没挤进面试，索性踏实留在原岗位，也没白练一身定力。', tags:['稳定'] } }
      ] },
    { seed:55, stage:'青年', id:'s055', title:'要不要自己开摊', require:{ any:[{tag:'创业',min:1},{tag:'社会经验',min:1},{tag:'财富',min:2}] }, minAge:22, maxAge:38, weight:3, tags:['创业','合作','谨慎'],
      text:'旧同事攒了个小项目，问你要不要合伙；另一条路是自己单干，利润全归自己，可进货、账目、客诉全得一人扛。家里人听见「创业」两个字就皱眉，你翻了翻存款，够撑半年租金，日历上正好空出一段可以试错的时间。',
      options:[
        { id:'a', label:'找人合伙，分担风险', seedTag:'合作', tags:['创业','合作'], check:{attr:'charm',dc:10}, success:{ text:'一个管货一个管账，头季就回了本，分工清楚让交情也没被账目磨坏。', money:5000, rel:5, tags:['创业','创业起步','合作'] }, fail:{ text:'亏起来谁都不愿先认，分红那晚话不投机，钱和交情一起折了。', money:-3500, rel:-8, tags:['创业','合伙背叛'] } },
        { id:'b', label:'单干，自己说了算', seedTag:'创业', tags:['创业','冒险'], check:{attr:'will',dc:12}, success:{ text:'熬过前三个月冷清，回头客慢慢多了，小店的名字第一次被别人叫顺口。', money:6500, fame:5, tags:['创业','创业起步'] }, fail:{ text:'客源和现金流都没撑住，半年后清货退租，账本上留下一笔清楚的数。', money:-5000, mood:-8, tags:['创业','风险'] } },
        { id:'c', label:'先不碰，攒够经验再说', seedTag:'谨慎', tags:['谨慎','理财'], check:null, success:{ text:'你把钱稳稳存着，周末去帮朋友看了两次摊，反倒把门道摸了个七七八八。', money:1200, tags:['谨慎'] } }
      ] },
    { seed:56, stage:'青年', id:'s056', title:'一笔「稳赚」的投资', minAge:22, maxAge:45, weight:2, tags:['规则','财富','冲突'],
      text:'群里有人晒出转账截图，说跟着老师做内部项目，两周翻了一倍，还拉你进小群「名额只剩两个」。你点开对方的主页，头像新得刺眼，可晒单截图做得极其逼真。手头正好有笔闲钱，群里又不断有人刷「已到账」。',
      options:[
        { id:'a', label:'先报警或核实资质', seedTag:'规则', tags:['规则','谨慎'], check:{attr:'intel',dc:8}, success:{ text:'一查根本没有备案，你顺手举报了群，后来派出所通报时群里已有人报案。', rel:2, tags:['规则','社会经验'] }, fail:{ text:'举报没立上案，你退群了事，几天后那个群果然解散。', tags:['规则'] } },
        { id:'b', label:'投一小笔试水，认栽也认了', seedTag:'财富', tags:['财富','冒险'], check:{attr:'luck',dc:13}, success:{ text:'竟真按时收回了本金加一小笔，你没敢加码，当天就全部提了出来。', money:1200, tags:['财富','冒险'] }, fail:{ text:'钱转过去就被拉黑，截图里的「老师」再没露面，你记牢了这笔学费。', money:-4000, mood:-8, tags:['财富','被骗','社会经验'] } },
        { id:'c', label:'翻脸质问，把话挑明', seedTag:'冲突', tags:['冲突','规则'], check:null, success:{ text:'你在群里连发几条追问逼对方露馅，托儿纷纷退群，虽没追回钱却没再有人上当。', fame:2, mood:-2, tags:['冲突','规则'] } }
      ] },
    { seed:57, stage:'青年', id:'s057', title:'老朋友发来喜帖', minAge:23, maxAge:40, weight:2, tags:['社交','财富','关系'],
      text:'大学睡在上铺的兄弟要结婚了，电子请柬做得郑重，附了句「一定来啊」。红包行情在群里被讨论了两轮，而你这半年房租刚涨、存款见底。去一趟要请假加路费，不去又怕错过那场本来约好谁都不缺席的聚会。',
      options:[
        { id:'a', label:'到场随礼，好好热闹一回', seedTag:'社交', tags:['社交','关系'], check:null, success:{ text:'婚宴上你把新郎损了一顿，散席后几个人又去撸串，关系还是当年那个味。', money:-1000, rel:8, mood:5, tags:['社交','关系'] } },
        { id:'b', label:'只送祝福不回去，礼金量力', seedTag:'财富', tags:['财富','边界'], check:null, success:{ text:'你转了份小心意并打了长电话，他连说理解，钱和交情都没硬撑。', money:-200, rel:2, tags:['财富','边界'] } },
        { id:'c', label:'帮忙张罗接亲和布置', seedTag:'关系', tags:['关系','合作'], check:{attr:'charm',dc:8}, success:{ text:'忙了一整天反而成了最被记着的人，新娘塞给你一包喜糖说「下次一定请你当伴郎」。', rel:9, mood:4, tags:['关系','合作'] }, fail:{ text:'忙中把接亲时间记岔了半小时，好在没误事，自己后怕了一路。', rel:2, mood:-2, tags:['关系'] } }
      ] },
    { seed:58, stage:'青年', id:'s058', title:'饭桌上的催婚', minAge:24, maxAge:38, weight:3, tags:['家庭','关系','边界'],
      text:'周末回家，菜刚上齐，母亲就第无数次提起「隔壁小王孩子都会走路了」，父亲闷头剥花生，末了补一句「我们不是逼你」。你放下筷子，能感觉到这顿饭后面藏着一整年的惦记，也藏着自己不想被替着做决定的那点倔。',
      options:[
        { id:'a', label:'坐下来认真说清自己的想法', seedTag:'家庭', tags:['家庭','沟通'], check:{attr:'charm',dc:10}, success:{ text:'话讲得慢也讲得实，母亲叹了口气给你添汤，此后话题软了不少。', rel:6, mood:2, tags:['家庭','沟通'] }, fail:{ text:'说着说着两边都上了火，饭没吃完就搁了筷，冷了两天才各自退一步。', rel:-5, mood:-5, tags:['家庭'] } },
        { id:'b', label:'笑着敷衍过去，不争辩', seedTag:'关系', tags:['关系','边界'], check:null, success:{ text:'你顺着话头打哈哈，饭桌保住了和气，只是下次电话里它还会再来。', mood:-1, rel:1, tags:['关系','边界'] } },
        { id:'c', label:'明确亮出底线，不再接这个话', seedTag:'边界', tags:['边界','冲突'], check:{attr:'will',dc:9}, success:{ text:'话说得直接却没失礼，父母虽不全然理解，后来也学会了不再当众追问。', rel:-2, attrs:{will:1}, tags:['边界'] }, fail:{ text:'语气硬了些，母亲红了眼，那顿饭吃得格外安静，你心里也不好受。', rel:-7, mood:-6, tags:['边界','冲突'] } }
      ] },
    { seed:59, stage:'青年', id:'s059', title:'房子这道门槛', minAge:25, maxAge:42, weight:3, tags:['财富','独立','家庭'],
      text:'中介带你看了三套房，首付数字写在本子上沉甸甸的。父母主动说可以添一部分，但添了就得听他们挑地段；全靠自己则要多攒两三年，且得签下二十多年的月供。租房的合同下月到期，房东又提了涨租，窗外的灯火一盏盏亮着。',
      options:[
        { id:'a', label:'咬牙上车，贷款买下', seedTag:'财富', tags:['财富','风险'], check:{attr:'luck',dc:11}, success:{ text:'拿到钥匙那天你在空屋里站了很久，月供不轻，可门牌上终于写了自己的名字。', money:-12000, fame:5, tags:['财富','有房'] }, fail:{ text:'首付凑得勉强，装修又超支，头两年紧巴巴的，却也硬撑着没断供。', money:-15000, mood:-6, tags:['财富','压力'] } },
        { id:'b', label:'继续租，把钱留在手里', seedTag:'独立', tags:['独立','理财'], check:null, success:{ text:'你换了套离公司更近的小房，钱还在账上，随时能挪去更值得的地方。', money:800, mood:3, tags:['独立','理财'] } },
        { id:'c', label:'接受家里资助，但按自己意愿选', seedTag:'家庭', tags:['家庭','财富'], check:{attr:'will',dc:10}, success:{ text:'你把借款写成清清楚楚的借条，父母既帮了忙也尊重了选择，两边都安稳。', money:-6000, rel:6, tags:['家庭','有房'] }, fail:{ text:'钱收了，选房时却没能完全做主，住进去后总有点说不清的别扭。', money:-6000, rel:-2, tags:['家庭'] } }
      ] },
    { seed:60, stage:'青年', id:'s060', title:'闲钱往哪儿放', minAge:23, maxAge:55, weight:3, tags:['理财','风险','稳健'],
      text:'存款终于越过一条让自己安心的线，银行经理推荐稳健产品，同事在群里晒基金收益，还有人拉你开个高风险账户说「行情难得」。你翻了翻过去两年被割过的韭菜帖，手机屏幕上三张收益曲线各往不同方向翘着。',
      options:[
        { id:'a', label:'分批进市场，自己定止盈止损', seedTag:'理财', tags:['理财','风险'], check:{attr:'intel',dc:11}, success:{ text:'你按纪律分了三批，年底收益不算惊人，但没被情绪带着追高杀跌。', money:3000, tags:['理财'] }, fail:{ text:'中途忍不住加了一次仓，回撤时又慌着割在低点，白忙一年还亏了本金。', money:-3500, mood:-5, tags:['理财','风险'] } },
        { id:'b', label:'全放存款和低风险产品', seedTag:'稳健', tags:['稳健','理财'], check:null, success:{ text:'利息不高，夜里却睡得踏实，账上数字每个月都老老实实往上挪一点。', money:900, tags:['稳健'] } },
        { id:'c', label:'重仓搏一把行情', seedTag:'风险', tags:['风险','冒险'], check:{attr:'luck',dc:14}, success:{ text:'那波行情真赶上了，账户翻了一截，你及时落袋，请朋友吃了顿好的。', money:9000, mood:6, tags:['风险','机会'] }, fail:{ text:'高位接盘后连跌数月，账户缩水明显，从此看见红色数字就心有余悸。', money:-8000, mood:-9, tags:['风险','被骗'] } }
      ] },
    { seed:61, stage:'青年', id:'s061', title:'健身卡与坚持', minAge:22, maxAge:50, weight:2, tags:['体质','意志','躺平'],
      text:'写字楼下的健身房又在搞年卡促销，镜子里的人影让你下定了决心，可去年那张卡只去了四次就积了灰。同事约你每周三下班一起练，另一边沙发和外卖显然更亲近。销售把合同推过来，笔尖悬在签名栏上。',
      options:[
        { id:'a', label:'办卡并拉人互相监督', seedTag:'体质', tags:['体质','意志'], check:{attr:'will',dc:10}, success:{ text:'头一个月最难，熬过去后竟成了习惯，爬六层楼不再喘，整个人都轻了。', money:-1200, health:8, attrs:{body:1}, tags:['体质','意志'] }, fail:{ text:'去了三周项目一忙就断，卡又闲置，年底路过时忍不住绕开那扇门。', money:-1200, mood:-2, tags:['体质'] } },
        { id:'b', label:'不办卡，每天快走半小时', seedTag:'意志', tags:['意志','健康'], check:{attr:'will',dc:8}, success:{ text:'不花钱反而坚持得久，晚饭后沿河走一圈，血压和心情都稳了下来。', health:6, tags:['意志','健康'] }, fail:{ text:'下雨天总给自己找借口，走了半个月又停了，只能等下次重新起步。', tags:['意志'] } },
        { id:'c', label:'算了，先躺平', seedTag:'躺平', tags:['躺平'], check:null, success:{ text:'你把传单折成纸飞机扔进垃圾桶，回家窝进沙发，舒服是即时的。', mood:4, health:-2, tags:['躺平'] } }
      ] },
    { seed:62, stage:'青年', id:'s062', title:'下班后的第二份活', minAge:23, maxAge:45, weight:2, tags:['财富','精力','探索'],
      text:'朋友介绍一单周末撰稿，报酬按篇结算，写得顺的话一个月能顶小半房租；也可接个需要通勤的兼职，钱稳但会把周六切得粉碎。白天的工作已够耗神，晚上你看着台灯下的笔记本，盘算这点精力还值不值得再分一份出去。',
      options:[
        { id:'a', label:'接下副业，认真把它做起来', seedTag:'财富', tags:['财富','精力'], check:{attr:'will',dc:10}, success:{ text:'第三个月起有了固定约稿方，存款涨得快，也练出一手能变现的本事。', money:2800, health:-4, tags:['财富','副业'] }, fail:{ text:'连着两周熬夜赶稿，白天上班走神，钱挣了些却把作息搅乱了。', money:800, health:-7, tags:['财富','精力'] } },
        { id:'b', label:'只试一单，不合适就收手', seedTag:'探索', tags:['探索','谨慎'], check:null, success:{ text:'试完发现确实喜欢，但暂不铺开，留作以后多一条退路。', money:600, tags:['探索'] } },
        { id:'c', label:'不做，周末要留给生活', seedTag:'躺平', tags:['躺平'], check:null, success:{ text:'睡懒觉、逛菜场、看部老电影，钱没多挣，人却像充了电。', mood:6, health:3, tags:['躺平'] } }
      ] },
    { seed:63, stage:'青年', id:'s063', title:'一条视频忽然火了', require:{ any:[{tag:'艺术',min:1},{tag:'表达',min:1},{tag:'声望',min:3}] }, minAge:20, maxAge:40, weight:2, tags:['声望','隐私','机会'],
      text:'随手发的那条日常视频一夜之间冲上首页，评论区涌进几千条，私信里有人谈合作，也有人扒出你的公司和旧账号。手机从早响到晚，同事开始侧目，母亲打来电话问「是不是出什么事了」。流量来得突然，退不退场都在一念之间。',
      options:[
        { id:'a', label:'顺势做号，接住这波关注', seedTag:'声望', tags:['声望','机会'], check:{attr:'charm',dc:10}, success:{ text:'你稳住了更新节奏，半年后有了稳定受众和第一笔广告，名字开始被陌生人认出。', fame:15, money:4000, tags:['声望','网络成名'] }, fail:{ text:'一条无心之言引来群嘲，评论区翻了脸，你关掉账号沉淀了好一阵。', fame:-6, mood:-7, tags:['声望','隐私'] } },
        { id:'b', label:'设置隐私，退回原来的生活', seedTag:'隐私', tags:['隐私','边界'], check:null, success:{ text:'你隐去个人信息、停更了事，热度三天就散，工位前又只剩键盘声。', mood:3, tags:['隐私','边界'] } },
        { id:'c', label:'只围观不参与，借势认识同行', seedTag:'机会', tags:['机会','社交'], check:{attr:'charm',dc:9}, success:{ text:'你借这条热度加了几个行业群，没露脸却接到了一个不错的合作邀约。', rel:5, money:1200, tags:['机会','人脉'] }, fail:{ text:'热闹是别人的，刷了一晚手机后你默默关掉，第二天照常挤地铁。', tags:['机会'] } }
      ] },
    { seed:64, stage:'青年', id:'s064', title:'一封海外录取信', minAge:21, maxAge:35, weight:2, tags:['学习','风险','选择'],
      text:'邮箱里躺着一封措辞正式的录取通知，学费不低，签证材料要赶在月底前交齐。那边有你向往的课题和更宽的舞台，这边有刚起步的工作、需要照应的父母和熟悉的母语。机票搜索页开着，你迟迟没有点「预订」。',
      options:[
        { id:'a', label:'出去闯一次，先签下来', seedTag:'学习', tags:['学习','风险'], check:{attr:'intel',dc:11}, success:{ text:'落地第一年语言和生活都不轻松，但课题终于对上了胃口，视野一下打开。', fame:8, mood:5, money:-10000, tags:['学习','海外经历'] }, fail:{ text:'签证和资金都没安排妥，临行前搁置，后来偶尔翻到那封邮件仍会停一下。', money:-1200, mood:-5, tags:['学习','风险'] } },
        { id:'b', label:'留在本地，把眼前路走实', seedTag:'选择', tags:['选择','稳定'], check:null, success:{ text:'你没折腾签证，几年后在本行业扎下根，家里有事也总能第一时间赶到。', rel:4, money:2000, tags:['选择','稳定'] } },
        { id:'c', label:'先申请，批不批随缘', seedTag:'风险', tags:['风险','犹豫'], check:{attr:'luck',dc:10}, success:{ text:'材料交得仓促竟也过了，你反倒认真权衡后决定去，比硬逼自己更从容。', fame:5, tags:['风险','学习'] }, fail:{ text:'材料差一项没赶上截止，你松了口气又有点怅然，转头把精力放回手头。', mood:-2, tags:['风险'] } }
      ] },
    { seed:65, stage:'青年', id:'s065', title:'一段关系走到尽头', minAge:22, maxAge:42, weight:3, tags:['情绪','关系','成长'],
      text:'最后一次争吵没有谁摔门，只是两个人都沉默了很久。桌上还留着上周一起买的杯子，聊天记录翻到最初那句「今天过得怎么样」，谁都忽然有点恍惚。朋友劝你别回头，也有人问要不要再谈一次，而深夜的对话框空着。',
      options:[
        { id:'a', label:'认真谈一次，能修复就修复', seedTag:'关系', tags:['关系','沟通'], check:{attr:'charm',dc:11}, success:{ text:'那晚把积了半年的话都说开，两个人重新约好节奏，比从前更懂怎么相处。', rel:8, mood:6, tags:['关系','复合'] }, fail:{ text:'谈完才发现要的东西早已不同，体地道别，杯子留在了原来的柜子上。', mood:-6, tags:['关系','分手'] } },
        { id:'b', label:'体面放手，不纠缠', seedTag:'情绪', tags:['情绪','成长'], check:{attr:'will',dc:9}, success:{ text:'你把东西分好，没说狠话，几个月后终于能平静地提起那段日子。', mood:-3, attrs:{will:1}, tags:['情绪','成长','分手'] }, fail:{ text:'嘴上干脆，夜里却总翻旧照片，好一阵提不起精神。', mood:-8, tags:['情绪','分手'] } },
        { id:'c', label:'不甘心，反复拉扯', seedTag:'关系', tags:['关系','冲突'], check:null, success:{ text:'来回好几趟后终于认清，彼此都累了，这份执念反倒拖慢了各自往前走。', rel:-8, mood:-8, tags:['关系','分手'] } }
      ] },
    { seed:66, stage:'青年', id:'s066', title:'办公室里的站队', minAge:23, maxAge:45, weight:2, tags:['社交','风险','职业'],
      text:'部门两位主管争一个晋升名额，午饭时有人悄悄把你拉进小群，话里话外要你表个态；另一位则在周会上点名夸了你上季的活。谁都看得出这不只是业务之争，站错边可能从此被搁在角落，可装中立未必就真的安全。',
      options:[
        { id:'a', label:'明确站一边，换一份庇护', seedTag:'社交', tags:['社交','风险'], check:{attr:'charm',dc:10}, success:{ text:'你押的那位上位，半年后给了你更核心的项目，也把你绑进了他的阵营。', fame:6, money:2000, tags:['社交','职业'] }, fail:{ text:'另一方胜出后，你被调去边缘组，活轻了，发言权也轻了。', fame:-6, mood:-6, tags:['社交','风险'] } },
        { id:'b', label:'只谈业务，始终中立', seedTag:'风险', tags:['风险','边界'], check:{attr:'will',dc:9}, success:{ text:'两边都挑不出毛病，风暴过去后你凭交付还被两边抢着用，累但自由。', rel:2, tags:['风险','边界'] }, fail:{ text:'两头都不亲近，资源分配时轮不到你，升职名单连续两年没出现名字。', money:-600, mood:-4, tags:['风险'] } },
        { id:'c', label:'干脆换部门或跳槽躲开', seedTag:'职业', tags:['职业','选择'], check:null, success:{ text:'你申请调去另一条业务线，远离了拉扯，反而找回做事的痛快。', mood:4, tags:['职业'] } }
      ] },
    { seed:67, stage:'青年', id:'s067', title:'要不要考编', minAge:22, maxAge:35, weight:3, tags:['稳定','学习','选择'],
      text:'父母把招录公告转了三遍，强调「稳」字值千金；同事却说编制外这几年攒下的项目经验，去市场上更值钱。你算了下每天可用于刷题的两小时，也算了算万一两年没上岸的机会成本。报名截止日就在下周一，字还没填。',
      options:[
        { id:'a', label:'全职备考，争取一次上岸', seedTag:'稳定', tags:['稳定','学习'], check:{attr:'intel',dc:12}, success:{ text:'闭关十个月后笔面皆过，报到那天领到工牌，母亲在电话那头连说了三个「好」。', fame:5, health:-3, tags:['稳定','职业'], job:{action:'hire', level:'普通岗', company:'市直机关', position:'科员'} }, fail:{ text:'差在面试发挥，存款见了底，只好先去一家小公司过渡，花半年才重新找回状态。', money:-3000, mood:-6, tags:['稳定','学习'], job:{action:'hire', level:'普通岗'} } },
        { id:'b', label:'不考，先找份工作深耕行业', seedTag:'选择', tags:['选择','职业'], check:null, success:{ text:'你把时间投在技能上，两年后成了组内独当一面的人，收入也跟着抬了一截。', money:3000, tags:['职业','选择'], job:{action:'hire', level:'普通岗'} } },
        { id:'c', label:'边打零工边考，不赌全部', seedTag:'学习', tags:['学习','坚持'], check:{attr:'will',dc:10}, success:{ text:'周末刷题一年多，险险上岸，没断收入也没断退路，只是累得够呛。', fame:4, health:-4, tags:['稳定','坚持'], job:{action:'hire', level:'普通岗', company:'市直机关', position:'科员'} }, fail:{ text:'两头都没法全力，成绩平平，索性把资料收起来，先找份普通工作踏实做。', mood:-2, tags:['学习'], job:{action:'hire', level:'普通岗'} } }
      ] },
    { seed:68, stage:'青年', id:'s068', title:'第一次创业折了', require:{ any:[{tag:'创业起步',min:1},{tag:'创业',min:1}] }, minAge:24, maxAge:45, weight:2, tags:['逆商','成长','风险'],
      text:'账上最后一段现金流见底时，你还是把退租通知发了出去。半年里熬过的夜、谈崩的合作、压在仓库的货，忽然都成了几张需要自己签字的单据。朋友说「趁年轻还能重来」，可关灯走出那间办公室时，你只觉得脚步发空。',
      options:[
        { id:'a', label:'逐笔复盘，把教训写清楚', seedTag:'逆商', tags:['逆商','成长'], check:{attr:'will',dc:10}, success:{ text:'你花两周把账和决策理了一遍，标出三个致命节点，后来再谈生意稳了许多。', attrs:{will:1,intel:1}, tags:['逆商','成长'] }, fail:{ text:'复盘写到一半不敢再看那些数字，索性先接了份工作缓一缓。', mood:-4, tags:['逆商'] } },
        { id:'b', label:'躲开一阵，先不碰创业', seedTag:'情绪', tags:['情绪','躺平'], check:null, success:{ text:'你给自己放了两个月假，睡够觉、跑够步，再提起「自己干」时心不慌了。', health:5, mood:3, tags:['情绪','躺平'] } },
        { id:'c', label:'缓过来立刻再战', seedTag:'风险', tags:['风险','创业'], check:{attr:'luck',dc:13}, success:{ text:'这回你只做轻资产的小切口，三个月跑通了现金流，终于把上一课变成了本钱。', money:4500, tags:['创业','逆商'] }, fail:{ text:'没修好上次的毛病就仓促上马，又折了一笔，这回学会先停一停。', money:-4000, mood:-8, tags:['风险','创业'] } }
      ] },
    { seed:69, stage:'青年', id:'s069', title:'关于结婚的那句问话', minAge:25, maxAge:42, weight:3, tags:['关系','家庭','选择'],
      text:'交往多年，对方没催，只是某晚散步时轻轻问「我们要不要再往前一步」。你想到双方父母期待的眼神，也想到房租、工作变动和「一旦签下就要一起扛」的重量。这问题不是非答不可，却已经安静地搁在了两个人中间。',
      options:[
        { id:'a', label:'答应，一起把家搭起来', seedTag:'关系', tags:['关系','家庭','已婚','伴侣关系'], showIf:{ notFlag:'已婚' }, check:{attr:'will',dc:9}, success:{ text:'两家人坐在一桌吃了顿饭，证照拍得很朴素，从此「我们」有了更实的分量。', rel:12, mood:8, money:-2000, flags:['已婚','伴侣关系'], tags:['已婚','伴侣关系','家庭'] }, fail:{ text:'话说出口却没定下日子，彼此都看出了犹豫，后来又花了一年才想明白。', mood:-4, tags:['关系'] } },
        { id:'b', label:'再等等，先把各自站稳', seedTag:'选择', tags:['选择','稳妥'], check:null, success:{ text:'对方点点头说「不急」，你们把精力放在工作上，约定等节奏合适再谈。', rel:2, money:1000, tags:['选择'] } },
        { id:'c', label:'明确不结婚，把话说透', seedTag:'选择', tags:['选择','边界'], check:{attr:'will',dc:10}, success:{ text:'话虽不好听却讲得诚实，关系没能继续，但谁也没耽误谁往后的路。', rel:-8, mood:-3, tags:['选择','边界'] }, fail:{ text:'说完又心软，反复拉扯半年，两个人都耗得疲惫。', mood:-6, tags:['选择'] } }
      ] },
    { seed:70, stage:'青年', id:'s070', title:'要不要一个孩子', minAge:26, maxAge:40, weight:2, tags:['家庭','财富','选择'],
      text:'家里又添了些催促，朋友晒娃的照片刷了满屏，而你和伴侣算了一遍账：月供、托育、谁半夜起身、谁暂缓晋升。有人说说晚两年就晚了，也有人说没准备好才是对孩子不负责。夜里客厅灯关了很久，两个人还在低声聊。',
      options:[
        { id:'a', label:'准备好就迎来新成员', seedTag:'家庭', tags:['家庭','生育'], check:null, success:{ text:'第一声啼哭把整间产房点亮，手忙脚乱的头半年过去后，家里多了一串软软的脚步声。', rel:10, mood:7, money:-8000, health:-4, tags:['家庭','有子女'] }, fail:{ text:'检查和备孕比预想波折，折腾了大半年，两人反倒在这段等待里更贴合了。', health:-5, mood:-3, tags:['家庭'] } },
        { id:'b', label:'再晚一点，先把钱和时间攒够', seedTag:'财富', tags:['财富','选择'], check:null, success:{ text:'你们列了张清晰的计划表，两年后条件成熟时，决定做得从容许多。', money:2000, tags:['财富','选择'] } },
        { id:'c', label:'决定不要，把生活过成两人的样子', seedTag:'选择', tags:['选择','边界'], check:{attr:'will',dc:9}, success:{ text:'话说开以后反而轻松，周末可以出门、可以发呆，日子不必照模板填。', mood:5, rel:3, tags:['选择','边界'] }, fail:{ text:'家里人情压力一时不断，你学会温和地重复同一个答案，慢慢也就静了。', rel:-4, tags:['选择'] } }
      ] }
  ];
})(window);
