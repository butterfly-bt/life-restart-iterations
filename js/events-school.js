/* 年度事件种子 26-45：中学 20 个（13-18岁） */
(function (global) {
  'use strict';
  global.LIFE_EVENTS_SCHOOL = [
    { seed:26, stage:'中学', id:'s026', title:'中考倒计时', minAge:13, maxAge:18, weight:4, tags:['学习','竞争'],
      text:'黑板右上角的倒计时牌翻到「30」，走廊里连说话声都压低了。班主任把历年真题摞在讲台边，说最后一个月拼的是稳住心态。晚自习灯火通明，同桌已经刷完第三套卷子，而你的错题本还夹着几页没弄懂的题型，选哪条路都由不得再拖。',
      options:[
        { id:'a', label:'全力冲刺，把错题逐个攻破', seedTag:'学习', tags:['学习','竞争'], check:{attr:'intel',dc:11}, success:{ text:'最后几周你稳住了节奏，成绩单比模考高出一截，顺利够到心仪高中的线。', attrs:{intel:1}, fame:5, mood:4, tags:['学习','竞争'] }, fail:{ text:'临场还是紧张，分数中间偏上，去了一所普通学校，但至少尽力过。', mood:-4, tags:['学习'] } },
        { id:'b', label:'只保底复习，不给自己加码', seedTag:'稳妥', tags:['稳妥','躺平'], check:null, success:{ text:'你按部就班过完基础题，睡得比别人足，进了一所稳当的学校。', mood:4, health:3, tags:['稳妥'] } },
        { id:'c', label:'索性摆烂，考到哪算哪', seedTag:'躺平', tags:['躺平'], check:null, success:{ text:'答卷交得很快，暑假过得格外长，后来却总在夜里想起那间教室。', mood:5, fame:-3, tags:['躺平'] } }
      ] },
    { seed:27, stage:'中学', id:'s027', title:'课桌里的小纸条', minAge:13, maxAge:18, weight:3, tags:['恋爱','情绪'],
      text:'午休后课桌夹层多了一张折成三角的纸，字迹清秀，约你放学后在操场看台见。窗外梧桐叶正响，前排那个总借你橡皮的人刚好回头笑了一下。楼道里人声嘈杂，你捏着纸条，既怕被别人发现，又舍不得把它塞回原处。',
      options:[
        { id:'a', label:'认真准备，放学去赴约表白', seedTag:'恋爱', tags:['恋爱'], check:{attr:'charm',dc:10}, success:{ text:'看台风很大，你们聊到天色发暗才各自回家，从此多了一个等消息的人。', rel:9, mood:7, tags:['恋爱','恋人'] }, fail:{ text:'话说到一半卡住了，对方红着脸说先做朋友，回宿舍那晚你翻来覆去。', mood:-5, tags:['恋爱'] } },
        { id:'b', label:'把心意压着，只悄悄多看你几眼', seedTag:'情绪', tags:['情绪','暗恋'], check:null, success:{ text:'整个学期你写了半本没寄出的日记，那份心动安静得只有自己知道。', mood:2, attrs:{will:1}, tags:['情绪','暗恋'] } },
        { id:'c', label:'礼貌回绝，把纸条收好', seedTag:'关系', tags:['关系','边界'], check:null, success:{ text:'你写了句「谢谢，还是当同学吧」，第二天两人照常打招呼，分寸反倒清楚了。', rel:2, mood:-1, tags:['关系','边界'] } }
      ] },
    { seed:28, stage:'中学', id:'s028', title:'学科竞赛报名', require:{ tag:'学习', min:2 }, minAge:13, maxAge:18, weight:3, tags:['学习','竞争','合作'],
      text:'实验室门口贴出竞赛集训名单，指导老师在你试卷上画了个圈，问要不要占两个月的周末。报名表旁边还有一栏「三人组队」，班长说一个人扛压力太大，不如拉上两个靠谱的同伴。窗外球场上正打得热闹，而集训教室的灯每晚都亮到很晚。',
      options:[
        { id:'a', label:'单兵报名，一个人啃难题', seedTag:'学习', tags:['学习','竞争'], check:{attr:'intel',dc:12}, success:{ text:'最后一题解出来时教室只剩你，获奖名单贴出来那天，名字排在前排。', fame:10, attrs:{intel:1}, tags:['学习','竞赛获奖'] }, fail:{ text:'连夜刷题把眼睛熬涩了，名次差一档，你却攒下了厚厚一摞笔记。', health:-6, mood:-4, tags:['学习','近视'] } },
        { id:'b', label:'拉两人组队，分工互讲', seedTag:'合作', tags:['合作','社交'], check:{attr:'charm',dc:9}, success:{ text:'你们把难题拆成三块各攻一路，最终拿了团体奖，也成了能托底的朋友。', rel:7, fame:6, tags:['合作','竞赛获奖'] }, fail:{ text:'分工时有人掉链子，赛前临时补漏，成绩一般，却看清了谁靠得住。', rel:-2, mood:-3, tags:['合作'] } },
        { id:'c', label:'放弃，周末留给自己', seedTag:'放弃', tags:['放弃','躺平'], check:null, success:{ text:'你没签那张表，周末照常打球、看闲书，成绩稳稳停在原处。', mood:5, health:3, tags:['放弃','躺平'] } }
      ] },
    { seed:29, stage:'中学', id:'s029', title:'厕所走廊的推搡', minAge:13, maxAge:18, weight:2, tags:['冲突','规则','道德'],
      text:'几个高年级把低年级同学堵在楼梯拐角，书包被扔在地上，周围路过的人纷纷放慢脚步又绕开。被堵的那个正红着眼不敢动，其中一个忽然朝你招手，让你「过来评评理」。办公室就在两层楼下，而手机录像键也在你手边。',
      options:[
        { id:'a', label:'挡在前面，把人拉出来', seedTag:'冲突', tags:['冲突','冒险'], check:{attr:'body',dc:12}, success:{ text:'你一声吼让对方愣了半秒，趁机拽着人跑下楼，后来再没人敢在你面前放肆。', fame:5, health:-3, tags:['冲突','道德'] }, fail:{ text:'被推了一把，几个人围上来推搡，最后老师赶到，你胳膊青了一块。', health:-7, mood:-4, tags:['冲突'] } },
        { id:'b', label:'悄悄录下并报告老师', seedTag:'规则', tags:['规则','谨慎'], check:{attr:'intel',dc:8}, success:{ text:'视频交上去当天就被严肃处理，你没露面，却让那件事停了下来。', rel:3, tags:['规则','道德'] }, fail:{ text:'镜头被对方发现，几句拉扯把你也卷进去，好在老师及时拦住。', mood:-3, tags:['规则'] } },
        { id:'c', label:'装作没看见，低头走开', seedTag:'道德', tags:['道德','压抑'], check:null, success:{ text:'你走得很慢，耳边一直留着那阵哄笑。事后几天，你都没太敢直视那个人。', mood:-6, tags:['道德','压抑'] } }
      ] },
    { seed:30, stage:'中学', id:'s030', title:'周末兼职', minAge:13, maxAge:18, weight:3, tags:['打工','学习'],
      text:'校门口奶茶店贴出周末招聘，时薪不算高，但当天结账；隔壁补习班也缺一个整理试卷的兼职，钱少些却安静。父母说高中生不必急着挣钱，可你看着同学新买的耳机，又想试试靠自己把东西挣回来。周六上午，两条街各有一扇门等你推。',
      options:[
        { id:'a', label:'去奶茶店站柜台', seedTag:'打工', tags:['打工','社会经验'], check:{attr:'will',dc:8}, success:{ text:'一天站下来腿发酸，月底数着到账的工资，第一次真切感到钱是磨出来的。', money:600, health:-3, tags:['打工','社会经验'] }, fail:{ text:'打翻一杯饮品赔了半日工钱，手忙脚乱，却把待客的规矩记牢了。', money:200, mood:-3, tags:['打工','社会经验'] } },
        { id:'b', label:'去补习班整理资料顺便听课', seedTag:'学习', tags:['学习','打工'], check:null, success:{ text:'整理题库时顺带把题型过了一遍，钱不多，成绩却悄悄往上走了些。', money:260, attrs:{intel:1}, tags:['学习','打工'] } },
        { id:'c', label:'不干，周末留着补觉和打球', seedTag:'躺平', tags:['躺平'], check:null, success:{ text:'睡到自然醒，下午和同学打满三场球，没挣钱也没亏什么。', mood:5, health:3, tags:['躺平'] } }
      ] },
    { seed:31, stage:'中学', id:'s031', title:'选科表发下来', minAge:14, maxAge:17, weight:3, tags:['学习','兴趣','从众'],
      text:'教务员把选科意向表传到每组，物理、化学、历史、政治的组合栏密密麻麻。班主任说组合会影响将来能报的专业，同桌毫不犹豫勾了大家都选的那组，而你对另一门课更有感觉。表格周三中午截止，家里父母也各有各的说法。',
      options:[
        { id:'a', label:'按自己最拿手也最喜欢的选', seedTag:'兴趣', tags:['兴趣','学习'], check:{attr:'intel',dc:9}, success:{ text:'选完以后上课明显来劲，成绩在班里稳住了，后来填志愿时也少了几分被动。', attrs:{intel:1}, mood:4, tags:['兴趣','学习'] }, fail:{ text:'兴趣归兴趣，某门课比预想难，第一学期吃了点苦头，慢慢才补上。', mood:-2, tags:['兴趣','学习'] } },
        { id:'b', label:'跟着大多数同学选同一组合', seedTag:'从众', tags:['从众','社交'], check:null, success:{ text:'班里一半人同班同课，资料能互相借，日子热闹又省心。', rel:5, tags:['从众','社交'] } },
        { id:'c', label:'听父母安排，挑将来好就业的', seedTag:'学习', tags:['学习','家庭'], check:null, success:{ text:'家里替你把路铺得稳妥，你少操了不少心，只是偶尔想若按自己意思会怎样。', rel:4, tags:['学习','家庭'] } }
      ] },
    { seed:32, stage:'中学', id:'s032', title:'深夜的台灯', minAge:14, maxAge:18, weight:3, tags:['学习','健康','自律'],
      text:'晚自习回家已近十点，桌上还堆着两张卷子和一叠背诵提纲。手机亮了一下，是同学发来的游戏组队邀请；台灯底下还有一道压轴题没解完。母亲留了热牛奶在门口，轻轻带上门。你握着笔，知道再熬一小时能多刷一套，也知道眼睛和作息在抗议。',
      options:[
        { id:'a', label:'再刷一套，把题啃完', seedTag:'学习', tags:['学习','近视'], check:{attr:'will',dc:10}, success:{ text:'得分确实往上走了，成绩单给你撑了底气，只是此后看黑板总得眯眼。', attrs:{intel:1}, fame:3, health:-5, tags:['学习','近视'] }, fail:{ text:'熬到一点脑袋发木，题目也没吃透，第二天第一节课几乎听不进去。', health:-8, mood:-4, tags:['学习','近视'] } },
        { id:'b', label:'关灯早睡，明天再战', seedTag:'健康', tags:['健康','自律'], check:null, success:{ text:'一觉睡到闹钟响，脑子清亮，背了一早上的内容反倒记得更牢。', health:5, mood:3, tags:['健康','自律'] } },
        { id:'c', label:'偷偷摸出手机玩到半夜', seedTag:'享乐', tags:['享乐','情绪'], check:null, success:{ text:'连赢三局很痛快，可清晨起床像被抽了力气，早读全程犯困。', health:-6, mood:3, tags:['享乐'] } }
      ] },
    { seed:33, stage:'中学', id:'s033', title:'朋友开口借钱', minAge:14, maxAge:18, weight:2, tags:['关系','财富','边界'],
      text:'午休时好友把你拉到楼梯间，吞吞吐吐说他爸临时住院，想借两百块周转，发誓下个月零花钱一到就还。你手里正好攒着一笔准备买参考书的钱，也不好意思追问细节。走廊尽头有人经过，他低着头等你的答复，空气有点发紧。',
      options:[
        { id:'a', label:'借给他，不催还', seedTag:'关系', tags:['关系','社交'], check:{attr:'charm',dc:8}, success:{ text:'两周后他果然还了钱，还多带了一盒牛奶，两个人此后更能说心里话。', money:-200, rel:8, tags:['关系'] }, fail:{ text:'钱借出去了，提还钱时对方总岔开话题，你不好再开口，心里添了根刺。', money:-200, rel:-3, mood:-4, tags:['关系'] } },
        { id:'b', label:'只借一半，明说自己也不宽裕', seedTag:'边界', tags:['边界','谨慎'], check:null, success:{ text:'你把话讲得平和，他点头道谢，钱如约归还，分寸反而保住了交情。', money:-100, rel:3, tags:['边界'] } },
        { id:'c', label:'婉拒，把钱留给自己', seedTag:'财富', tags:['财富','边界'], check:null, success:{ text:'你解释了用途，他勉强笑笑走开，此后聊天少了几分热络。', rel:-5, tags:['财富','边界'] } }
      ] },
    { seed:34, stage:'中学', id:'s034', title:'运动场上的扭伤', minAge:14, maxAge:18, weight:2, tags:['意志','健康','冒险'],
      text:'班级接力赛最后一棒交到你手里，弯道处脚踝忽然一歪，整个人重重坐到跑道上。队医蹲下来按了按，说再跑下去可能加重，可班里只落后半圈，队友们还在终点线挥手。膝盖火辣辣地疼，广播里正念到你们班的名字。',
      options:[
        { id:'a', label:'咬牙冲完这一棒', seedTag:'意志', tags:['意志','冒险'], check:{attr:'body',dc:12}, success:{ text:'你一瘸一拐把棒递到终点，全班冲过来扶你，名次虽没翻盘，却没人忘了这一幕。', fame:6, health:-8, tags:['意志','冒险'] }, fail:{ text:'跑到一半实在撑不住，被担架似的架下场，后来拄了半个月拐。', health:-15, mood:-5, tags:['意志','旧伤'] } },
        { id:'b', label:'果断退赛，先处理伤处', seedTag:'健康', tags:['健康'], check:null, success:{ text:'冰敷加休息，两周后脚踝利索了，队友也说「人比名次重要」。', health:4, rel:2, tags:['健康'] } },
        { id:'c', label:'坐到场边指挥替补上场', seedTag:'意志', tags:['意志','合作'], check:{attr:'charm',dc:8}, success:{ text:'你喊着节奏帮替补稳住了交接，班级没垫底，自己也保住了脚踝。', rel:4, tags:['意志','合作'] }, fail:{ text:'替补没听清节奏乱了阵脚，你干着急，最后只得了倒数。', mood:-3, tags:['意志'] } }
      ] },
    { seed:35, stage:'中学', id:'s035', title:'论坛上的一条帖子', minAge:14, maxAge:18, weight:2, tags:['冲突','谨慎','规则'],
      text:'校园论坛半夜冒出一条匿名帖，点名吐槽某位老师的偏心，底下几十条回复越说越难听，有人还贴出了聊天截图。班群里已经炸开锅，几个同学催你去「顶一句」，也有人提醒截图可能牵连无辜。手机屏幕亮着，发送键就在拇指底下。',
      options:[
        { id:'a', label:'跟帖放狠话，替朋友出气', seedTag:'冲突', tags:['冲突'], check:{attr:'luck',dc:11}, success:{ text:'帖子被顶上热门，老师果然私下调整了做法，可你也被叫去谈了一次话。', fame:3, mood:2, tags:['冲突'] }, fail:{ text:'截图被截出来传到年级群，你百口莫辩，赔了半天检讨还连累了朋友。', fame:-8, mood:-7, tags:['冲突','规则'] } },
        { id:'b', label:'不站队，私信提醒当事同学', seedTag:'谨慎', tags:['谨慎','关系'], check:null, success:{ text:'你悄悄把风险说清，对方删了敏感截图，风波两天后自己凉了下去。', rel:4, tags:['谨慎','关系'] } },
        { id:'c', label:'向版主举报不实内容', seedTag:'规则', tags:['规则','道德'], check:{attr:'will',dc:8}, success:{ text:'帖子被折叠，群里有人怪你多事，但被造谣的那位老师后来专门谢过你。', fame:2, rel:-2, tags:['规则','道德'] }, fail:{ text:'举报没被受理，帖子照旧发酵，你索性关了手机不去掺和。', mood:-2, tags:['规则'] } }
      ] },
    { seed:36, stage:'中学', id:'s036', title:'艺考报名表', require:{ tag:'艺术', min:1 }, minAge:15, maxAge:18, weight:2, tags:['艺术','学习','选择'],
      text:'画室老师把一张艺考报名表递给你，说以你这两年的功底，冲一所不错的艺术院校有把握，但文化课不能掉。父母更希望稳稳走普通高考，班主任也提醒这条路花费不低。画板上的素描还没收笔，窗外的文化课教室正亮着灯，两条路都要在春天前定。',
      options:[
        { id:'a', label:'报名艺考，把热爱押上去', seedTag:'艺术', tags:['艺术','冒险'], check:{attr:'charm',dc:11}, success:{ text:'联考那天你手很稳，合格证寄到家里时，母亲第一次没再提「不务正业」。', fame:8, mood:8, tags:['艺术','艺术之路'] }, fail:{ text:'发挥失常差了几分，最后还是回到文化课考场，画板却被你留到了毕业。', money:-1500, mood:-5, tags:['艺术'] } },
        { id:'b', label:'放弃艺考，专心文化课', seedTag:'学习', tags:['学习','放弃'], check:null, success:{ text:'你把画具收进柜子，成绩稳步往上，后来偶尔替黑板报画几笔，也算没丢。', attrs:{intel:1}, tags:['学习','放弃'] } },
        { id:'c', label:'转普通生，但保留周末画画', seedTag:'选择', tags:['选择','艺术'], check:null, success:{ text:'两边都没舍得彻底放下，日子忙些，却让将来的选择多留了一扇窗。', mood:4, tags:['选择','艺术'] } }
      ] },
    { seed:37, stage:'中学', id:'s037', title:'第一次住校', minAge:14, maxAge:18, weight:2, tags:['独立','家庭','逃避'],
      text:'宿舍四张铁架床，窗外是陌生的操场，熄灯后上铺翻身的声音听得一清二楚。室友很快凑成一桌打牌，你却想起家里饭桌的热汤和母亲叠好的校服。周五放学铃声一响，校门口挤满接孩子的家长，你攥着公交卡，一时拿不准周末回不回家。',
      options:[
        { id:'a', label:'主动和室友搭话，学着独立', seedTag:'独立', tags:['独立','社交'], check:{attr:'charm',dc:9}, success:{ text:'一周后你们轮流打水、分享零食，宿舍灯熄了还有人小声聊题，想家淡了些。', rel:6, attrs:{will:1}, tags:['独立','社交'] }, fail:{ text:'头两周总睡不踏实，周末还是回家了，慢慢才习惯集体生活。', health:-3, tags:['独立'] } },
        { id:'b', label:'每个周末都往家跑', seedTag:'家庭', tags:['家庭'], check:null, success:{ text:'母亲总多做一个菜，父亲顺路来接你，家里的暖把宿舍的冷挡在了门外。', rel:6, mood:5, tags:['家庭'] } },
        { id:'c', label:'找借口逃课溜回家', seedTag:'逃避', tags:['逃避','规则'], check:{attr:'luck',dc:12}, success:{ text:'那天下午家里没人，你吃了碗泡面又悄悄返校，没被点名，心却空落落的。', mood:1, tags:['逃避'] }, fail:{ text:'被宿管在车站撞见，通报了家长，回去后沉默了整整两天。', fame:-6, rel:-4, tags:['逃避','规则'] } }
      ] },
    { seed:38, stage:'中学', id:'s038', title:'高考志愿表', require:{ tag:'学习', min:2 }, minAge:17, maxAge:18, weight:5, tags:['学习','风险','家庭'],
      text:'分数出来那晚，一家三口围着电脑坐到十一点。平行志愿的格子要按冲、稳、保填，父亲反复念着「别滑档」，母亲希望离家近一点，你自己却盯着那个录取线略高的专业。截止时间的进度条一格格往前走，谁都知道这一页决定接下来几年在哪座城市。',
      options:[
        { id:'a', label:'冲一冲最想去的学校和专业', seedTag:'学习', tags:['学习','风险'], check:{attr:'intel',dc:12}, success:{ text:'放榜那天你被第一志愿录取，行李箱还没收拾，心已经飞到了那座城市。', fame:10, mood:8, tags:['学习','名校'] }, fail:{ text:'差了几分被调剂，去了同城的另一所学校，失落了几天才慢慢收拾好心情。', mood:-5, tags:['学习'] } },
        { id:'b', label:'稳稳填一个把握大的专业', seedTag:'稳妥', tags:['稳妥','学习'], check:null, success:{ text:'录取通知按时到达，专业不算最耀眼，却踏实地接住了这几年的努力。', mood:3, tags:['稳妥','学习'] } },
        { id:'c', label:'按父母的意见填，少起争执', seedTag:'家庭', tags:['家庭','选择'], check:null, success:{ text:'家里松了口气，你进了他们认可的学校，往后也少了许多来回拉扯。', rel:6, mood:-1, tags:['家庭','选择'] } }
      ] },
    { seed:39, stage:'中学', id:'s039', title:'毕业后的那个夏天', minAge:17, maxAge:18, weight:3, tags:['社交','财富','躺平'],
      text:'毕业照洗出来，班群里有人张罗着去邻省玩三天，有人已经找好了暑期短工，还有人打算整个夏天哪也不去，在家睡到日上三竿。录取通知书还没到手，父母难得松口说「这回你自己安排」。车票、招聘页和空荡荡的日历同时摊在眼前。',
      options:[
        { id:'a', label:'和同学结伴出去走一趟', seedTag:'社交', tags:['社交','享乐'], check:null, success:{ text:'海边那三晚聊了很多以后想做的事，合照存进相册，人生好像真的翻开了新一页。', money:-800, rel:7, mood:8, tags:['社交','享乐'] } },
        { id:'b', label:'找份短工先把车费攒出来', seedTag:'财富', tags:['财富','打工'], check:{attr:'will',dc:8}, success:{ text:'两个月下来兜里多了一笔钱，也提前见识了社会的作息，开学时格外从容。', money:1200, tags:['财富','打工'] }, fail:{ text:'活儿比想象累，中途辞了工，只攒下小半，倒也摸清了自己能吃多少苦。', money:300, mood:-2, tags:['财富','打工'] } },
        { id:'c', label:'哪也不去，在家好好歇着', seedTag:'躺平', tags:['躺平'], check:null, success:{ text:'风扇转了一整个下午，书翻了两页又合上，什么也不赶的夏天其实很奢侈。', mood:6, health:4, tags:['躺平'] } }
      ] },
    { seed:40, stage:'中学', id:'s040', title:'表白被拒之后', minAge:15, maxAge:18, weight:2, tags:['情绪','关系','成长'],
      text:'操场看台上的话音落下，对方沉默了几秒，轻轻说了句「对不起，我只当你朋友」。回教室的路忽然变得很长，走廊里每一声笑都像冲着自己来的。手机里那条编辑了一半的消息删了又写，明天还得同桌上课，躲是躲不掉的。',
      options:[
        { id:'a', label:'体面收住，给彼此留点空间', seedTag:'情绪', tags:['情绪','成长'], check:{attr:'will',dc:9}, success:{ text:'你笑了笑说「没事」，几周后能正常借笔记了，心里那块石头也慢慢挪开。', attrs:{will:1}, rel:2, tags:['情绪','成长'] }, fail:{ text:'嘴上应着，接下来半个月总走神，成绩小跌了一截，才一点点拉回来。', mood:-6, tags:['情绪'] } },
        { id:'b', label:'不肯放手，继续反复表达', seedTag:'关系', tags:['关系','冲突'], check:null, success:{ text:'对方终于躲着走，班里的玩笑也变味了，你后来才明白「不放弃」有时是负担。', rel:-8, mood:-7, tags:['关系'] } },
        { id:'c', label:'把劲头转去提升自己', seedTag:'成长', tags:['成长','学习'], check:null, success:{ text:'你报名了兴趣课、开始规律跑步，学期末回头看，那段难受反倒推了你一把。', attrs:{body:1,intel:1}, mood:3, tags:['成长','学习'] } }
      ] },
    { seed:41, stage:'中学', id:'s041', title:'被老师点名批评', minAge:13, maxAge:18, weight:2, tags:['规则','压抑','冲突'],
      text:'课堂上你只是转头借了块橡皮，就被讲台上的老师当成说话，当着全班点名，还把座位调到了最后一排。下课有人偷偷递来同情的眼神，你攥着笔，心里又委屈又恼火。办公室的门开着，放学后是去把话说清，还是装作不在意熬过去。',
      options:[
        { id:'a', label:'放学后单独找老师说明', seedTag:'规则', tags:['规则','表达'], check:{attr:'charm',dc:9}, success:{ text:'老师听完愣了一下，第二天把你调回原位，还淡淡说了句「下次先举手」。', rel:3, tags:['规则','表达'] }, fail:{ text:'话没讲顺，被当成顶嘴，多写了两页说明，心里憋闷了很久。', mood:-5, tags:['规则'] } },
        { id:'b', label:'忍下来，用成绩回击', seedTag:'压抑', tags:['压抑','学习'], check:{attr:'will',dc:9}, success:{ text:'接下来两次测验你都进了前排，老师没再说什么，你却记得那排座位的冷。', attrs:{intel:1}, mood:-2, tags:['压抑','学习'] }, fail:{ text:'情绪压着散不掉，连着几周上课走神，最后还是父母发现了不对劲。', mood:-7, tags:['压抑'] } },
        { id:'c', label:'当场顶回去，不肯认', seedTag:'冲突', tags:['冲突'], check:null, success:{ text:'全班安静得吓人，老师脸色沉了沉，事后虽没再找你，关系却彻底冷了。', rel:-6, fame:-3, tags:['冲突'] } }
      ] },
    { seed:42, stage:'中学', id:'s042', title:'体育中考前两个月', minAge:15, maxAge:18, weight:3, tags:['体质','学习','躺平'],
      text:'体育中考占分不少，长跑和跳绳都在考核里，而这两门恰好是你的弱项。放学后的操场还留着夕阳，同学三三两两开始绕圈，也有人盘算考前突击一周就够。教室里模拟考卷同样一张接一张，时间和体力要分给哪一边，得自己算。',
      options:[
        { id:'a', label:'每天放学规律训练', seedTag:'体质', tags:['体质','意志'], check:{attr:'body',dc:9}, success:{ text:'两个月后长跑竟跑进了及格线之上，体测那天风很大，你却一路没停。', attrs:{body:1}, health:5, tags:['体质','意志'] }, fail:{ text:'练得急，膝盖有点劳损，考试勉强过关，之后好一阵不敢跑太快。', health:-5, tags:['体质'] } },
        { id:'b', label:'把时间留给文化课，考前抱佛脚', seedTag:'学习', tags:['学习','风险'], check:{attr:'luck',dc:11}, success:{ text:'文化课多提了几分，体育也踩线过了，算是一次惊险的平衡。', attrs:{intel:1}, tags:['学习'] }, fail:{ text:'临考冲刺没顶住，长跑差两秒，分数丢得让人直拍大腿。', mood:-5, tags:['学习','风险'] } },
        { id:'c', label:'干脆放弃挣扎', seedTag:'躺平', tags:['躺平'], check:null, success:{ text:'你按要求走完测试，分数不高，也没为它多熬一个傍晚。', mood:3, tags:['躺平'] } }
      ] },
    { seed:43, stage:'中学', id:'s043', title:'手机被收走之后', minAge:13, maxAge:18, weight:2, tags:['规则','冒险','情绪'],
      text:'晚自习刷短视频被班主任当场逮住，手机锁进了办公室抽屉，说期末才还。回宿舍路上你越想越不甘，甚至琢磨起趁值班老师换班时把它「借」回来。可另一边，母亲下午刚打过电话，说这学期最怕的就是你学会和大人对着来。',
      options:[
        { id:'a', label:'写份说明，认错领回', seedTag:'规则', tags:['规则','成长'], check:{attr:'will',dc:8}, success:{ text:'话说得诚恳，老师提前一周还了手机，还提醒你「自控比没收管用」。', rel:3, tags:['规则','成长'] }, fail:{ text:'检讨交了，手机还是按规矩扣到期末，你只好先习惯了没有它的晚上。', mood:-3, tags:['规则'] } },
        { id:'b', label:'趁无人偷偷拿回来', seedTag:'冒险', tags:['冒险','作弊'], check:{attr:'luck',dc:13}, success:{ text:'你摸黑取回手机藏进床板，几天没被发现，却总怕门一开就露馅。', mood:2, tags:['冒险'] }, fail:{ text:'被监控拍个正着，被叫去和家长面谈，手机停到毕业，教训结结实实。', rel:-7, fame:-6, tags:['冒险','冲突'] } },
        { id:'c', label:'干脆借同学的电话报平安，先放一放', seedTag:'情绪', tags:['情绪','躺平'], check:null, success:{ text:'没了消息提示，晚上反而睡得沉了些，期末领回手机时也没那么急着点开。', health:3, mood:2, tags:['情绪','躺平'] } }
      ] },
    { seed:44, stage:'中学', id:'s044', title:'同学拉你创业', require:{ any:[{tag:'社交',min:2},{tag:'财富',min:1}] }, minAge:16, maxAge:18, weight:2, tags:['创业','谨慎','社交'],
      text:'同桌的表哥在大学城开过摊位，拉你们几个凑钱做校园文创，说毕业前就能回本，还发来一张手绘的利润表。有人当场转了钱，有人犹豫着怕被坑。你手里是攒了两年的压岁钱，海报样张挺好看，可「回本」两个字总让人心里发虚。',
      options:[
        { id:'a', label:'入伙出钱又出力', seedTag:'创业', tags:['创业','冒险'], check:{attr:'luck',dc:12}, success:{ text:'第一批钥匙扣在运动会上卖空了，你分到第一笔分红，也摸到点进货的门道。', money:900, tags:['创业','创业起步'] }, fail:{ text:'货压在宿舍卖不出去，本钱折了一半，几个朋友为账目闹得不太愉快。', money:-600, rel:-4, tags:['创业','风险'] } },
        { id:'b', label:'先观望，让他们跑一单再说', seedTag:'谨慎', tags:['谨慎','理财'], check:null, success:{ text:'两周后他们果然卖了一批，你再谨慎加入，虽然少赚开头，却没踩坑。', money:200, tags:['谨慎'] } },
        { id:'c', label:'婉拒，钱先留着', seedTag:'社交', tags:['社交','边界'], check:null, success:{ text:'你笑着祝他们顺利，关系没受影响，存钱罐也还沉甸甸的。', rel:1, tags:['社交','边界'] } }
      ] },
    { seed:45, stage:'中学', id:'s045', title:'成人礼那天', minAge:18, maxAge:18, weight:3, tags:['意志','躺平','梦想'],
      text:'学校给十八岁的学生办了场成人礼，礼堂门口摆着签字墙，父母被请来坐在第三排。主持人念到「从今天起，你要为自己做的每个决定负责」时，礼堂安静了一瞬。有人已经在笔记本上列好未来五年的计划，也有人只觉得这句话沉得有点不真实。',
      options:[
        { id:'a', label:'认真写下三年规划并收好', seedTag:'意志', tags:['意志','规划'], check:{attr:'will',dc:9}, success:{ text:'你写下想去的城市、想学的本事，后来每次迷茫都会翻出来对一对。', attrs:{will:1}, mood:4, tags:['意志','规划'] }, fail:{ text:'写得很满，执行时却屡屡被打乱，你慢慢学会把计划留一点余量。', mood:-2, tags:['意志'] } },
        { id:'b', label:'随缘吧，走一步看一步', seedTag:'躺平', tags:['躺平'], check:null, success:{ text:'你在签字墙旁画了个笑脸，风从礼堂穿过去，忽然觉得不急着定终身也挺好。', mood:5, tags:['躺平'] } },
        { id:'c', label:'把最想做的梦大声说出来', seedTag:'梦想', tags:['梦想','表达'], check:{attr:'charm',dc:9}, success:{ text:'父母在台下笑着鼓掌，那句话被同桌记了好几年，偶尔还拿来打趣你。', rel:4, fame:3, tags:['梦想','表达'] }, fail:{ text:'声音有点发颤，台下有人笑，但你到底还是把那个愿望说出了口。', mood:1, tags:['梦想'] } }
      ] }
  ];
})(window);
