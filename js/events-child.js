/* 年度事件种子 1-25：幼年 10 个 + 小学 15 个
   字段：seed 种子编号 / stage 阶段 / tags 事件主题标签 / text 80-150字正文
   options[].seedTag 原始种子倾向标签 / tags 写入因果标签 */
(function (global) {
  'use strict';
  global.LIFE_EVENTS_CHILD = [
    /* ===== 幼年 1-10（1-9岁） ===== */
    { seed:1, stage:'幼年', id:'s001', title:'抓周', minAge:1, maxAge:3, weight:3, tags:['家庭','学习'],
      text:'周岁这天，家里在红布上摆了书、算盘、玩具和一支旧钢笔。亲戚们围成一圈起哄，母亲扶着你站稳，父亲举着相机等你自己伸手。屋子里热气腾腾，谁都笑得很大声，而你眼前只是几样亮晶晶的东西，第一次要由自己决定去碰哪一样。',
      options:[
        { id:'a', label:'抓起那本书', seedTag:'学习', tags:['学习'], check:null, success:{ text:'满屋人拍手叫好，爷爷当场给你买了第一本识字卡，书页的墨味从此留在记忆里。', fame:2, rel:3, tags:['学习'] } },
        { id:'b', label:'攥住算盘和钱币', seedTag:'财富', tags:['财富','理财'], check:null, success:{ text:'长辈笑说这孩子将来会算账，压岁钱也悄悄多包了一层，你早早和「钱」结了缘。', money:200, tags:['财富','理财'] } },
        { id:'c', label:'抱起最花哨的玩具', seedTag:'享乐', tags:['享乐'], check:null, success:{ text:'你把玩具搂得死紧，惹得满堂大笑。这一生你至少懂得：喜欢就先抓住，别太委屈自己。', mood:5, tags:['享乐'] } }
      ] },
    { seed:2, stage:'幼年', id:'s002', title:'学走路', minAge:2, maxAge:5, weight:3, tags:['体质','意志'],
      text:'客厅到阳台只有几步远，你却摔了好几回。母亲蹲在前面张开手，父亲在后头半扶不扶，嘴里数着「一、二、三」。膝盖有点疼，地板又凉，周围的人都在等你自己迈出下一步，是继续扑进怀里，还是咬着牙再试一次。',
      options:[
        { id:'a', label:'甩开手自己走过去', seedTag:'意志', tags:['意志'], check:{attr:'will',dc:8}, success:{ text:'你歪歪扭扭走到母亲跟前，两只手一把抱住她的腿。那天以后，你不太怕摔。', attrs:{will:1}, health:2, mood:4, tags:['意志'] }, fail:{ text:'第三步还是坐到了地上，你愣了愣，又爬起来继续，倔得让父亲直笑。', health:-2, mood:2, tags:['意志'] } },
        { id:'b', label:'扶着墙和椅子慢慢挪', seedTag:'依赖', tags:['依赖'], check:null, success:{ text:'你摸着家具一寸寸挪，没再摔着，只是母亲牵你时总多扶一会儿。', health:1, rel:3, tags:['依赖'] } },
        { id:'c', label:'干脆四肢着地爬过去', seedTag:'冒险', tags:['冒险'], check:null, success:{ text:'你爬得飞快，还顺手够到了茶几底下的积木，把一屋子人逗得前仰后合。', mood:5, tags:['冒险'] } }
      ] },
    { seed:3, stage:'幼年', id:'s003', title:'第一次说话', minAge:2, maxAge:5, weight:3, tags:['家庭','社交'],
      text:'傍晚厨房里飘着饭香，大人一遍遍对着你念「爸爸」「妈妈」。你盯着桌角那只发条小鸭，喉咙里憋出几个含混的音节，全家一下子静了下来。有人凑近逗你，有人举着手机等，你忽然发现：发出一个声音，就能让整个世界围过来。',
      options:[
        { id:'a', label:'清晰地叫爸妈', seedTag:'家庭', tags:['家庭'], check:null, success:{ text:'母亲眼眶一下红了，父亲把饭菜端上来时手都在抖。这一声让家里暖了好几天。', rel:8, mood:4, tags:['家庭'] } },
        { id:'b', label:'指着玩具喊「鸭鸭」', seedTag:'社交', tags:['社交','表达'], check:{attr:'charm',dc:8}, success:{ text:'亲戚们笑成一团，纷纷学你说话，你第一次尝到逗乐别人的得意。', rel:5, fame:2, tags:['社交','表达'] }, fail:{ text:'音节还是糊的，只有母亲猜懂了，她把你抱起来亲了两下。', mood:2, tags:['社交'] } },
        { id:'c', label:'抿着嘴不出声，只看', seedTag:'内向', tags:['内向','独处'], check:null, success:{ text:'你安静地把每个人的表情都记下来，开口虽晚，观察却比同龄人早了一步。', attrs:{intel:1}, tags:['内向','独处'] } }
      ] },
    { seed:4, stage:'幼年', id:'s004', title:'幼儿园的第一天', minAge:3, maxAge:6, weight:3, tags:['社交','冲突'],
      text:'教室门口贴着花花绿绿的名字贴，积木角已经围了三四个孩子。老师弯下腰问你要不要进去，角落里有个男孩正把小汽车抱得紧紧的。午睡的床挨着床，点心时间会分到同样小的饼干，你第一次要在家里以外的地方和别人共享一整天。',
      options:[
        { id:'a', label:'主动凑过去交个朋友', seedTag:'社交', tags:['社交'], check:{attr:'charm',dc:9}, success:{ text:'你把一块饼干递过去，下午两个人就一起搭了座歪歪扭扭的城堡。', rel:6, mood:4, tags:['社交'] }, fail:{ text:'对方没接话，你有点讪讪地退回角落，第二天还是自己玩了半天。', mood:-2, tags:['社交'] } },
        { id:'b', label:'搬张小椅子独自拼积木', seedTag:'独处', tags:['独处'], check:null, success:{ text:'没人打扰，你一个人把积木垒到比自己还高，老师夸你专注。', attrs:{will:1}, mood:3, tags:['独处'] } },
        { id:'c', label:'伸手去抢那辆小汽车', seedTag:'冲突', tags:['冲突'], check:null, success:{ text:'两个人都红了脸，老师把车放在中间轮流玩。你学会了「抢」也得讲规矩。', rel:-3, tags:['冲突'] } }
      ] },
    { seed:5, stage:'幼年', id:'s005', title:'兴趣班招生单', minAge:4, maxAge:8, weight:3, tags:['艺术','体质'],
      text:'幼儿园门口发下三张彩印传单：画画班、少儿体适能，还有一张写着「名额有限」。母亲拿着问你愿不愿意每周多去半天，父亲嘀咕别把周末排太满。你盯着传单上 描了金边的蜡笔图案和跑跳的小人，第一次觉得时间是可以被自己分配的。',
      options:[
        { id:'a', label:'选画画，把颜色涂满纸', seedTag:'艺术', tags:['艺术'], check:null, success:{ text:'第一堂课你画了条三条腿的狗，却被贴在教室墙上，回家一路都在哼歌。', mood:5, fame:2, tags:['艺术'] } },
        { id:'b', label:'选运动，去跑跳翻滚', seedTag:'体质', tags:['体质'], check:{attr:'body',dc:8}, success:{ text:'一节课下来满头汗，你竟没喊累，教练说你协调性不错。', health:5, attrs:{body:1}, tags:['体质'] }, fail:{ text:'跑圈时摔了一跤，擦破了手肘，回家路上却还在讲自己跑得有多快。', health:-2, mood:2, tags:['体质'] } },
        { id:'c', label:'哪个都不报，周末留给自己', seedTag:'躺平', tags:['躺平'], check:null, success:{ text:'你在家附近的草地上追了整个下午的蜻蜓，没花一分钱，也玩得很尽兴。', mood:6, health:2, tags:['躺平'] } }
      ] },
    { seed:6, stage:'幼年', id:'s006', title:'半夜发起高烧', minAge:3, maxAge:9, weight:2, tags:['患病','健康'],
      text:'凌晨两点，你额头烫得发亮，喉咙像塞了团棉花。母亲拿温水一遍遍擦手心，父亲翻出药盒又犹豫着要不要立刻去医院。苦药片摆在舌尖，被子压得胸口发闷，你迷迷糊糊听见他们在门口低声商量，忽然很想证明自己没那么娇气。',
      options:[
        { id:'a', label:'乖乖吃药，按时休息', seedTag:'健康', tags:['健康'], check:null, success:{ text:'药片确实苦，但天亮时烧退了大半，母亲给你熬了粥，味道比平时香。', health:4, rel:3, tags:['健康'] } },
        { id:'b', label:'咬牙硬扛，不肯吃药', seedTag:'意志', tags:['意志'], check:{attr:'will',dc:10}, success:{ text:'你硬撑到天亮，烧自己退了些，父母既心疼又拿你没辙。', attrs:{will:1}, health:-4, tags:['意志'] }, fail:{ text:'半夜又烧起来，还是被抱去了诊所，打针时你憋着没哭，回家却蔫了两天。', health:-8, mood:-3, tags:['意志','患病'] } },
        { id:'c', label:'哭闹着要抱、要甜食', seedTag:'情绪', tags:['情绪'], check:null, success:{ text:'母亲整夜抱着你哼歌，父亲天亮排了很久的队买来小蛋糕。病好了，黏人也更厉害了。', health:-2, rel:5, tags:['情绪'] } }
      ] },
    { seed:7, stage:'幼年', id:'s007', title:'在集市走失', minAge:4, maxAge:9, weight:2, tags:['安全','冒险'],
      text:'集市的灯笼一排接一排，糖炒栗子的香气把人往里拽。你一转身，母亲的蓝色外套就消失在人流里。摊位、叫卖声、来来往往的腿全挤到眼前，有人弯腰问你叫什么名字，也有人直接招手让你过去帮忙找「妈妈」。',
      options:[
        { id:'a', label:'站在原地不乱动，等人来找', seedTag:'安全', tags:['安全'], check:{attr:'will',dc:8}, success:{ text:'你攥着衣角站了二十分钟，母亲红着眼跑回来一把抱住你，从此约定走散就原地等。', rel:5, mood:-1, tags:['安全'] }, fail:{ text:'风大人多，你冻得发抖，最后被市场广播寻人领回，回去被反复叮嘱了一周。', health:-3, mood:-4, tags:['安全'] } },
        { id:'b', label:'找穿制服的阿姨求助', seedTag:'社交', tags:['社交','安全'], check:{attr:'charm',dc:9}, success:{ text:'你把父母名字说得清清楚楚，广播响起不到五分钟，父亲就一路小跑赶了过来。', rel:4, fame:2, tags:['社交','安全'] }, fail:{ text:'你羞得说不出话，好心人陪你等了很久才联系上家里。', mood:-3, tags:['社交'] } },
        { id:'c', label:'自己顺着人群往前追', seedTag:'冒险', tags:['冒险'], check:{attr:'luck',dc:12}, success:{ text:'你竟在卖糖画的摊子旁撞见了母亲，被数落了几句，却得意地觉得自己找路有本事。', mood:3, tags:['冒险'] }, fail:{ text:'越走越偏，最后被巡逻的叔叔送回，全家人脸色发白，你也被牢牢牵了一整天。', health:-4, mood:-6, tags:['冒险'] } }
      ] },
    { seed:8, stage:'幼年', id:'s008', title:'第一笔压岁钱', minAge:5, maxAge:9, weight:3, tags:['理财','家庭'],
      text:'红包攒起来厚厚一叠，红纸边角被你摸得起了毛。母亲说可以自己保管，父亲提议存进银行，而巷口小卖部新到了一整套会发光的卡片。你坐在书桌前把钱一张张摊平，第一次发现「留着」和「花掉」是两件同样让人纠结的事。',
      options:[
        { id:'a', label:'找个铁盒存起来', seedTag:'理财', tags:['理财','财富'], check:null, success:{ text:'你把红包压在铁盒最底层，每过几个月就数一遍，心里有种稳稳的富足感。', money:300, tags:['理财','财富'] } },
        { id:'b', label:'全拿去买玩具和卡片', seedTag:'享乐', tags:['享乐'], check:null, success:{ text:'小卖部那套卡片果然发光，你玩了整个假期，开学后却只剩半盒散页。', mood:8, tags:['享乐'] } },
        { id:'c', label:'拿一部分给爸妈买礼物', seedTag:'家庭', tags:['家庭'], check:null, success:{ text:'母亲收下那只小小的发夹笑了很久，父亲嘴上说乱花钱，转头就戴上了你买的钥匙扣。', money:-100, rel:8, tags:['家庭'] } }
      ] },
    { seed:9, stage:'幼年', id:'s009', title:'邻居家的孩子', minAge:5, maxAge:9, weight:3, tags:['社交','合作'],
      text:'隔壁同龄的孩子搬来没多久，手里总拿着你没见过的拼装模型。下午两家大人都在阳台聊天，你们蹲在楼道里对着图纸研究，零件散了一地。他提议一起拼，你却发现自己最爱的那块蓝色零件，两个人的图纸上都需要。',
      options:[
        { id:'a', label:'把零件分着用，一起拼完', seedTag:'合作', tags:['合作','社交'], check:{attr:'charm',dc:8}, success:{ text:'你俩轮流用那块蓝零件，傍晚模型终于立起来，约好明天再拼下一盒。', rel:7, tags:['合作','社交'] }, fail:{ text:'拼到一半为谁先装吵起来，模型没完成，但第二天又凑到了一起。', mood:-2, tags:['合作'] } },
        { id:'b', label:'大方分享零食和零件', seedTag:'社交', tags:['社交'], check:null, success:{ text:'你把自己那盒彩笔也借给他，楼道里很快多了两个吵吵闹闹的身影。', rel:6, mood:3, tags:['社交'] } },
        { id:'c', label:'把零件藏起来不借用', seedTag:'自私', tags:['自私'], check:null, success:{ text:'你抱走零件独自拼完，模型很完整，可隔壁下午再没来敲过门。', mood:1, rel:-5, tags:['自私'] } }
      ] },
    { seed:10, stage:'幼年', id:'s010', title:'睡前故事', minAge:4, maxAge:9, weight:3, tags:['学习','创意'],
      text:'台灯拧到最暗，被窝里只露出一双眼睛。母亲捧着童话书念到巨人和船，你却忽然想改成自己编的结局：小船飞到云上，巨人其实怕黑。窗外有风拍着玻璃，故事可以照着书念，也可以由你一口气推翻重讲。',
      options:[
        { id:'a', label:'安安静静听完一整本', seedTag:'学习', tags:['学习'], check:null, success:{ text:'你记住了好多生僻的词，第二天在课堂上无意说出来，老师愣了一下。', attrs:{intel:1}, rel:3, tags:['学习'] } },
        { id:'b', label:'自己现编一个离奇结局', seedTag:'创意', tags:['创意','表达'], check:{attr:'intel',dc:9}, success:{ text:'母亲笑得连书都合不上，后来每晚都等着听你「瞎编」，你的故事越讲越长。', attrs:{intel:1}, fame:2, tags:['创意','表达'] }, fail:{ text:'编到一半逻辑绕不回来，自己先困得打了个哈欠，母子俩笑作一团。', mood:3, tags:['创意'] } },
        { id:'c', label:'精神得很，赖着不肯睡', seedTag:'健康', tags:['健康','情绪'], check:null, success:{ text:'折腾到十一点才闭眼，第二天起不来，早饭都凉了。', health:-3, mood:2, tags:['健康'] } }
      ] },

    /* ===== 小学 11-25（10-12岁） ===== */
    { seed:11, stage:'小学', id:'s011', title:'竞选班干部', minAge:10, maxAge:12, weight:3, tags:['领导','社交'],
      text:'新学期第一周，老师在黑板上写下「班委竞选」四个字。教室里立刻响起此起彼伏的窃窃私语，同桌用胳膊肘顶了顶你，前排那个口齿伶俐的男生已经举起了手。上台要说几句话，落选也会被看见，而安静坐在下面似乎最安全。',
      options:[
        { id:'a', label:'站起来竞选，讲两句想法', seedTag:'领导', tags:['领导','表达'], check:{attr:'charm',dc:10}, success:{ text:'你声音不大却说清了想做的事，投票时居然过了半数，从此开始管班级的琐碎事。', fame:6, attrs:{will:1}, tags:['领导','表达'] }, fail:{ text:'站到讲台上脑子一片空白，只挤出两句话，票数不多，却也练了回胆量。', mood:-3, tags:['领导'] } },
        { id:'b', label:'不参加，安心当普通同学', seedTag:'躺平', tags:['躺平'], check:null, success:{ text:'下课铃一响你就冲去操场，不用开会也不用收发作业，日子轻快得很。', mood:4, tags:['躺平'] } },
        { id:'c', label:'帮朋友拉票、写竞选词', seedTag:'社交', tags:['社交','合作'], check:null, success:{ text:'你替他把台词顺了两遍，他当选后一直记着这份帮忙，两人成了铁搭档。', rel:7, tags:['社交','合作'] } }
      ] },
    { seed:12, stage:'小学', id:'s012', title:'单元考试', minAge:10, maxAge:12, weight:4, tags:['学习','作弊'],
      text:'数学卷子发下来，最后两道应用题似曾相识，可步骤怎么也捋不顺。教室里只剩笔尖划纸的声音，前排同学的卷子偏了半个角，同桌悄悄把橡皮往你这边推了推。老师站在讲台后慢慢扫视，离收卷还有十分钟。',
      options:[
        { id:'a', label:'埋头把会做的题重算一遍', seedTag:'学习', tags:['学习'], check:{attr:'intel',dc:9}, success:{ text:'你靠自己把第二道题解了出来，分数不算拔尖，却是实打实攒下的底气。', attrs:{intel:1}, mood:3, tags:['学习'] }, fail:{ text:'交卷时还有一道空着，你有点懊恼，索性把错题抄进本子留着下次算。', mood:-3, tags:['学习'] } },
        { id:'b', label:'瞄一眼别人的答案', seedTag:'作弊', tags:['作弊','风险'], check:{attr:'luck',dc:13}, success:{ text:'那几分补得神不知鬼不觉，卷子发下来时你却不太敢直视老师的眼睛。', mood:-1, tags:['作弊'] }, fail:{ text:'被老师当场点名，卷子记了零分还请了家长，这辈子都记得那间教室的安静。', fame:-8, mood:-8, rel:-4, tags:['作弊','冲突'] } },
        { id:'c', label:'随便写写，提前交卷', seedTag:'躺平', tags:['躺平'], check:null, success:{ text:'你第一个交卷跑出教室，阳光底下舒服得很，只是成绩单过两天还是会到手。', mood:5, tags:['躺平'] } }
      ] },
    { seed:13, stage:'小学', id:'s013', title:'秋季运动会', minAge:10, maxAge:12, weight:3, tags:['体质','社交'],
      text:'操场跑道刚用白灰画好，广播里一遍遍念检录名单。班里跑得快的同学早报名了短跑，剩下的项目还空着两个。同学起哄让你上八百米，也有人愿意在终点递水、举牌子，班主任问你到底想站到哪一边。',
      options:[
        { id:'a', label:'报名长跑，试一次极限', seedTag:'体质', tags:['体质','竞争'], check:{attr:'body',dc:10}, success:{ text:'最后一百米你咬着牙超了一个人，冲线时全班都在喊你的名字，奖状被贴上了墙。', health:4, fame:7, attrs:{body:1}, tags:['体质','竞争'] }, fail:{ text:'跑到后半程岔了气，落在最后却仍挪过终点，同学围过来递水，没人笑你。', health:-5, rel:3, tags:['体质'] } },
        { id:'b', label:'当后勤，给队友递水喊加油', seedTag:'社交', tags:['社交'], check:null, success:{ text:'你把毛巾和号码牌理得清清楚楚，赛后大伙儿拉着你合影，关系近了一截。', rel:6, mood:3, tags:['社交'] } },
        { id:'c', label:'请假躲开，坐在看台看书', seedTag:'逃避', tags:['逃避','躺平'], check:null, success:{ text:'你安静翻完一本闲书，太阳晒得人发困，热闹是别人的，清静是自己的。', mood:3, tags:['逃避','躺平'] } }
      ] },
    { seed:14, stage:'小学', id:'s014', title:'课间被堵在走廊', minAge:10, maxAge:12, weight:2, tags:['冲突','规则'],
      text:'午休前走廊人挤人，高年级的两个男生把你的作业本抽走，折成纸飞机扔来扔去，笑得很大声。旁边几个同学看看就走开了，办公室就在拐角，老师未必听得见。本子还攥在对方手里，你胸口发烫，得马上拿个主意。',
      options:[
        { id:'a', label:'直接冲上去把本子抢回来', seedTag:'冲突', tags:['冲突','冒险'], check:{attr:'body',dc:11}, success:{ text:'你红着眼扑过去，竟真把本子夺了回来，虽被推了一把，之后没人再敢随便拿你的东西。', fame:3, health:-3, tags:['冲突'] }, fail:{ text:'被推到墙角，本子撕了一页，你回去用胶带一点点粘好，心里憋了很久。', health:-6, mood:-6, tags:['冲突'] } },
        { id:'b', label:'去办公室告诉老师', seedTag:'规则', tags:['规则'], check:{attr:'will',dc:8}, success:{ text:'老师很快把本子要了回来还批评了那两人，你明白求助并不丢人。', rel:3, tags:['规则'] }, fail:{ text:'老师只淡淡说了两句，回头他们还是绕着你走，你学会先自己把本子夹好。', mood:-3, tags:['规则'] } },
        { id:'c', label:'一声不吭忍过去', seedTag:'压抑', tags:['压抑'], check:null, success:{ text:'你弯腰捡起皱巴巴的本子，拍平夹进书里。表面没事，那份闷气却记了很久。', mood:-7, attrs:{will:1}, tags:['压抑'] } }
      ] },
    { seed:15, stage:'小学', id:'s015', title:'每周零花钱', minAge:10, maxAge:12, weight:3, tags:['理财','享乐'],
      text:'每周日早上，母亲会把几张零钞压在饭桌的茶杯底下。校门口的小摊摆着烤肠、贴纸和盲盒，同桌已经攒了三天准备抽一次隐藏款。你把钱捏在手心，既能听见小摊的吆喝，也想起家里那个还没塞满的存钱罐。',
      options:[
        { id:'a', label:'全部存进存钱罐', seedTag:'理财', tags:['理财','财富'], check:null, success:{ text:'一学期下来罐子沉甸甸的，你第一次靠自己攒出了一笔能作主的钱。', money:300, tags:['理财','财富'] } },
        { id:'b', label:'买烤肠和盲盒，及时行乐', seedTag:'享乐', tags:['享乐'], check:{attr:'luck',dc:11}, success:{ text:'烤肠热乎乎的，盲盒里还真抽到了隐藏款，同桌羡慕得直跺脚。', mood:7, tags:['享乐'] }, fail:{ text:'连抽两个都是重复的，钱花光了，回家路上有点后悔。', mood:-2, tags:['享乐'] } },
        { id:'c', label:'借给忘带钱的同学', seedTag:'社交', tags:['社交','关系'], check:null, success:{ text:'对方第二天一早就把钱还了，还塞给你一颗糖，从此午休总凑在一起。', rel:6, tags:['社交','关系'] } }
      ] },
    { seed:16, stage:'小学', id:'s016', title:'兴趣班要不要继续', minAge:10, maxAge:12, weight:2, tags:['意志','放弃'],
      text:'周六上午的书法班已经上了半年，墨汁弄脏过三件袖口，横竖撇捺仍然歪歪扭扭。母亲问你还想不想去，窗外楼下有孩子在骑车，老师说再练一学期会有明显变化。继续是熬，退出是松，两者都没人替你决定。',
      options:[
        { id:'a', label:'咬牙坚持练下去', seedTag:'意志', tags:['意志','学习'], check:{attr:'will',dc:9}, success:{ text:'一学期后你写出了一幅能挂起来的字，那种「熬出头」的踏实感比夸奖更久。', attrs:{will:1}, fame:3, tags:['意志','学习'] }, fail:{ text:'手还是抖，字也没大长进，但你没再半途撂挑子，心里轻轻记了一笔。', mood:-2, tags:['意志'] } },
        { id:'b', label:'干脆退课，周末还给自己', seedTag:'放弃', tags:['放弃','躺平'], check:null, success:{ text:'周六睡到自然醒，下午骑车绕了整条河堤，松弛得让人舍不得结束。', mood:6, health:3, tags:['放弃','躺平'] } },
        { id:'c', label:'换成更喜欢的课试试', seedTag:'探索', tags:['探索','创意'], check:null, success:{ text:'你转去学机器人，第一次拧螺丝就着了迷，原来换条路也不算认输。', attrs:{intel:1}, mood:4, tags:['探索','创意'] } }
      ] },
    { seed:17, stage:'小学', id:'s017', title:'转到新学校', minAge:10, maxAge:12, weight:2, tags:['社交','内向'],
      text:'新教室的桌椅比原来矮一点，黑板报上全是陌生的名字。班主任让你站到前面做个自我介绍，底下几十双眼睛齐刷刷看过来，后排有人小声笑了一下。课间十分钟很长，你既想凑进某个圈子，又怕开口没人接。',
      options:[
        { id:'a', label:'大方走上台介绍自己', seedTag:'社交', tags:['社交','表达'], check:{attr:'charm',dc:10}, success:{ text:'你讲了自己爱看科普书，下课后竟有两个同学拿着书来找你聊，落脚轻了许多。', rel:7, fame:3, tags:['社交','表达'] }, fail:{ text:'声音越说越小，台下有人走神，你红着脸回到座位，头几天都没再主动开口。', mood:-4, tags:['社交'] } },
        { id:'b', label:'低头沉默，先观察一阵', seedTag:'内向', tags:['内向','独处'], check:null, success:{ text:'两周里你把班里的关系摸得清清楚楚，挑了个合得来的同桌，慢慢扎下根。', attrs:{intel:1}, tags:['内向','独处'] } },
        { id:'c', label:'找同乡或旧认识的人搭话', seedTag:'关系', tags:['关系'], check:null, success:{ text:'隔壁班恰好有以前小区的朋友，午饭时凑成一桌，新学校一下子没那么冷了。', rel:5, tags:['关系'] } }
      ] },
    { seed:18, stage:'小学', id:'s018', title:'平板与游戏', minAge:10, maxAge:12, weight:2, tags:['享乐','意志'],
      text:'平板被锁在客厅柜子里，密码你已经偷看过两回。同学课间聊的关卡你一句也插不上，晚上写作业总忍不住去摸那个屏幕。母亲说周末只能玩半小时，而游戏里正卡着最后一道通关，提示弹窗一闪一闪。',
      options:[
        { id:'a', label:'按约定只玩半小时', seedTag:'意志', tags:['意志','自律'], check:{attr:'will',dc:9}, success:{ text:'闹钟一响你就放下平板，虽然手痒，却也按时睡了，第二天上课精神很好。', health:3, attrs:{will:1}, tags:['意志','自律'] }, fail:{ text:'超时了二十分钟，被母亲收走设备，赌气到半夜才睡。', health:-4, mood:-4, tags:['意志'] } },
        { id:'b', label:'趁大人不在偷偷玩', seedTag:'享乐', tags:['享乐','冒险'], check:{attr:'luck',dc:12}, success:{ text:'你打通了那关，还赶在开门声前锁好屏幕，心跳快了好一阵。', mood:6, tags:['享乐','冒险'] }, fail:{ text:'被推门撞个正着，平板没收一周，连带周末的动画也没了。', rel:-5, mood:-5, tags:['享乐','冲突'] } },
        { id:'c', label:'干脆不碰，去楼下打球', seedTag:'体质', tags:['体质'], check:null, success:{ text:'傍晚的风里有汗味和笑声，你忽然觉得屏幕里的关卡没那么要紧了。', health:5, mood:4, tags:['体质'] } }
      ] },
    { seed:19, stage:'小学', id:'s019', title:'春游走岔了路', minAge:10, maxAge:12, weight:2, tags:['冒险','安全'],
      text:'植物园的岔路口立着两块木牌，一边通往介绍了几十种树的科普长廊，一边是没铺石板的小山坡。带队老师清点人数时，你和两个同学正蹲在路边看一只蜥蜴，等抬头，队伍的黄色小旗已经拐进了另一条路。',
      options:[
        { id:'a', label:'沿原路快步追上队伍', seedTag:'安全', tags:['安全'], check:{attr:'will',dc:8}, success:{ text:'十分钟后你们在凉亭追上大部队，老师松了口气，只叮嘱别再擅自离队。', rel:2, tags:['安全'] }, fail:{ text:'绕了远路才找回来，集合迟了十几分钟，回去写了份简短的检查。', mood:-3, tags:['安全'] } },
        { id:'b', label:'约好一起探一探小山坡', seedTag:'冒险', tags:['冒险','合作'], check:{attr:'luck',dc:11}, success:{ text:'坡顶有片没人踩过的野花，你们成了第一个发现的小组，回校后讲了整整一周。', fame:4, mood:6, tags:['冒险','合作'] }, fail:{ text:'草丛里滑了一跤，裤腿蹭满泥，被老师找到时又窘又怕。', health:-5, mood:-4, tags:['冒险'] } },
        { id:'c', label:'原地等老师回来找', seedTag:'社交', tags:['社交','安全'], check:null, success:{ text:'你们坐在石凳上分了饼干，老师很快折返回来，一路把三个人数了三遍。', rel:3, tags:['社交','安全'] } }
      ] },
    { seed:20, stage:'小学', id:'s020', title:'家长会前夜', minAge:10, maxAge:12, weight:3, tags:['家庭','学习'],
      text:'成绩单折了三折塞在书包最里层，明天下午家长就要坐进你熟悉的教室。母亲最近总问「这次怎么样」，父亲嘴上说不在乎，却把旧成绩单翻出来对过。夜里客厅灯还亮着，你在房门后听见他们压低声音商量，心里盘算怎么开口。',
      options:[
        { id:'a', label:'主动把卷子摊开一起看错题', seedTag:'学习', tags:['学习','家庭'], check:null, success:{ text:'母亲没发火，父亲戴上老花镜陪你逐题复盘，那晚比想象中平静得多。', rel:6, attrs:{intel:1}, tags:['学习','家庭'] } },
        { id:'b', label:'只说表现不错，不提分数', seedTag:'欺骗', tags:['欺骗','关系'], check:{attr:'luck',dc:11}, success:{ text:'糊弄过了一晚，可家长会当天老师还是念到了分数，回家路上气氛沉了一路。', rel:-3, tags:['欺骗'] }, fail:{ text:'母亲从书包夹层翻出了成绩单，一番沉默比骂一顿更让你难受。', rel:-6, mood:-5, tags:['欺骗','冲突'] } },
        { id:'c', label:'请父母去听听老师对我上课的评价', seedTag:'家庭', tags:['家庭'], check:null, success:{ text:'老师夸你这两年踏实、愿意帮人，父母出门时脸上的褶子都松开了。', rel:7, fame:2, tags:['家庭'] } }
      ] },
    { seed:21, stage:'小学', id:'s021', title:'课桌下的小生意', minAge:10, maxAge:12, weight:2, tags:['财富','社交'],
      text:'你攒了一整盒闪卡，班里有人愿意用两张换一张，还有人干脆掏出零花钱买。同桌提议课间在走廊摆个「小摊」，教导主任最近又强调不能带交易进校。中午铃响，抽屉里已经围了三四双眼睛，等你说第一句话。',
      options:[
        { id:'a', label:'定价卖卡，认真记一笔账', seedTag:'财富', tags:['财富','创业'], check:{attr:'intel',dc:9}, success:{ text:'半个午休净赚十几块，你还给每张卡标了价，第一次摸到「供需」的边。', money:180, tags:['财富','创业'] }, fail:{ text:'卖了两张就被值日老师撞见，货没收、还被数落了一顿。', money:-80, mood:-4, tags:['财富','规则'] } },
        { id:'b', label:'只跟同学以物易物，不收钱', seedTag:'社交', tags:['社交','合作'], check:null, success:{ text:'换卡变成课后最热闹的活动，你顺手帮几个人配齐了册子，人缘好了起来。', rel:6, tags:['社交','合作'] } },
        { id:'c', label:'收起盒子不掺和', seedTag:'躺平', tags:['躺平'], check:null, success:{ text:'你把闪卡压回书底，午休去操场踢球，省心也省事。', mood:3, tags:['躺平'] } }
      ] },
    { seed:22, stage:'小学', id:'s022', title:'校队选拔通知', minAge:10, maxAge:12, weight:2, tags:['体质','社交'],
      text:'体育老师把一张报名表贴在公告栏：校田径队周三放学后加练，且规定期末成绩不能掉。班里跑得最快的那个已经签了名，也有人嘀咕「天天练太苦」。你放学后常有空，只是不确定自己愿不愿意把傍晚都交给跑道。',
      options:[
        { id:'a', label:'报名进校队，跟练一学期', seedTag:'体质', tags:['体质','竞争'], check:{attr:'body',dc:10}, success:{ text:'一学期下来肺活量涨了不少，耐力测试轻松过关，还结识了高年级的队友。', attrs:{body:1}, health:5, rel:4, tags:['体质','竞争'] }, fail:{ text:'两周后跟不上强度，主动退了队，腿酸了三天，但知道自己极限在哪。', health:-4, tags:['体质'] } },
        { id:'b', label:'先去旁观几次再决定', seedTag:'社交', tags:['社交','犹豫'], check:null, success:{ text:'你在场边看了两回，和队员聊熟了，后来以替补身份偶尔加入，压力刚好。', rel:4, tags:['社交','犹豫'] } },
        { id:'c', label:'不报，放学直接回家', seedTag:'躺平', tags:['躺平'], check:null, success:{ text:'夕阳下你慢悠悠走回家，路上买根冰棍，日子照旧安稳。', mood:3, tags:['躺平'] } }
      ] },
    { seed:23, stage:'小学', id:'s023', title:'和最好的朋友吵架', minAge:10, maxAge:12, weight:3, tags:['关系','冲突'],
      text:'为了一句「谁先告的状」，你们在放学路上谁也不肯先让步。第二天课桌中间像隔了一条线，传纸条也不再递给你，连分组讨论都刻意避开。心里其实没那么恨，只是谁先低头谁就像认输，而明天就要一起值日了。',
      options:[
        { id:'a', label:'先开口道个歉，把话说开', seedTag:'关系', tags:['关系','成长'], check:{attr:'charm',dc:8}, success:{ text:'两个人憋了半天笑出来，值日扫完还一起去吃了烤肠，以后反倒更不容易闹僵。', rel:8, tags:['关系','成长'] }, fail:{ text:'话说得别扭，对方只「嗯」了一声，冷战又多拖了两天才慢慢化开。', rel:-2, tags:['关系'] } },
        { id:'b', label:'冷战到底，等对方来说', seedTag:'冲突', tags:['冲突'], check:null, success:{ text:'一周后谁也没先开口，关系淡了下来，你学会了「不主动」也是有代价的。', rel:-6, mood:-2, tags:['冲突'] } },
        { id:'c', label:'找共同的朋友居中调和', seedTag:'社交', tags:['社交','合作'], check:null, success:{ text:'中间人把两边的话各带了一遍，周末三个人凑在一起打球，隔阂就算翻篇了。', rel:5, tags:['社交','合作'] } }
      ] },
    { seed:24, stage:'小学', id:'s024', title:'班里的捐款箱', minAge:10, maxAge:12, weight:2, tags:['道德','声望'],
      text:'班会课上，老师讲了山区同龄人缺书的故事，讲台前摆了只红色捐款箱。同桌把攒了两周的零钱全倒进去，班长捐了一张整钞。你兜里正好有几块硬币，捐多捐少都会被看见，不捐也不会有人点名，可你自己心里有杆秤。',
      options:[
        { id:'a', label:'按心意捐出一份', seedTag:'道德', tags:['道德','关系'], check:null, success:{ text:'硬币落进箱里叮当一响，你没多说什么，只觉得这学期做了一件不大的好事。', money:-50, mood:4, rel:2, tags:['道德'] } },
        { id:'b', label:'不捐，钱留着自己用', seedTag:'财富', tags:['财富'], check:null, success:{ text:'你安静看着别人排队，零钱还在兜里，事后却总有点说不出的别扭。', money:50, mood:-1, tags:['财富'] } },
        { id:'c', label:'多捐一点并带动小组', seedTag:'声望', tags:['声望','领导'], check:{attr:'charm',dc:9}, success:{ text:'你率先把整周零花钱放进去，组里几个人跟着补了钱，老师当众表扬了这份带动。', money:-150, fame:6, tags:['声望','领导'] }, fail:{ text:'大家响应得有限，钱捐出去了也没掀起什么水花，你反倒有点不好意思。', money:-150, mood:-2, tags:['声望'] } }
      ] },
    { seed:25, stage:'小学', id:'s025', title:'第一次上台演讲', minAge:10, maxAge:12, weight:2, tags:['表达','社恐'],
      text:'班主任点名让你代表小组在年级大会上讲三分钟，稿子改了四遍，纸角都卷了毛。礼堂里坐满两百多号人，麦克风架比你高出半个头。轮到你时，前一位同学掌声还没落，手心已经全是汗，台下黑压压一片安静下来。',
      options:[
        { id:'a', label:'深呼吸，照稿讲完', seedTag:'表达', tags:['表达','社交'], check:{attr:'charm',dc:10}, success:{ text:'开头抖了两句，越讲越顺，最后一句落下时礼堂响起掌声，你记住了那种心跳。', fame:8, attrs:{charm:1}, tags:['表达','社交'] }, fail:{ text:'中途卡壳忘了一行，草草收尾下台，脸烫了整个下午，却也把稿子背熟了。', mood:-5, tags:['表达'] } },
        { id:'b', label:'推说肚子疼，临时躲掉', seedTag:'社恐', tags:['社恐','逃避'], check:null, success:{ text:'你坐在礼堂最后一排听别人讲完，松了口气，也隐约记着下次迟早要面对。', mood:2, tags:['社恐','逃避'] } },
        { id:'c', label:'替临时缺席的同学顶上去', seedTag:'社交', tags:['社交','关系'], check:{attr:'will',dc:9}, success:{ text:'你临危接下陌生稿子，虽磕绊却帮同学解决了难题，散场后他一直道谢。', rel:7, fame:4, tags:['社交','关系'] }, fail:{ text:'拿错稿子念混了段，台下有人笑，你红着脸下台，对方却仍很感激。', rel:3, mood:-4, tags:['社交'] } }
      ] }
  ];
})(window);
