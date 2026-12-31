/* 年度事件种子 91-100：老年 10 个（61-85岁） */
(function (global) {
  'use strict';
  global.LIFE_EVENTS_OLD = [
    { seed:91, stage:'老年', id:'s091', title:'退休后的第一张日程表', minAge:61, maxAge:85, weight:3, tags:['享乐','家庭','职业'],
      text:'闹钟第一次不用设，清晨反倒醒得比从前早。桌上摊着三张邀请：老伙伴约的慢游团、带孙辈的接送表，还有原单位问要不要返聘几天带带新人。从前总说「等退了休」，真到了这一天，时间忽然多得让人不知先往哪儿放。',
      options:[
        { id:'a', label:'约上老友出去走一走', seedTag:'享乐', tags:['享乐','社交'], check:null, success:{ text:'两趟慢车、几张合影，沿途的茶和晚风都慢慢尝，身体反倒比在家时轻快。', money:-2000, mood:8, health:3, tags:['享乐','社交'] } },
        { id:'b', label:'留在家里帮着带孙辈', seedTag:'家庭', tags:['家庭','关系'], check:{attr:'charm',dc:8}, success:{ text:'接送、做饭、讲睡前故事，累是累，可小儿子的手攥过来时，心里全化了。', rel:9, mood:6, health:-2, tags:['家庭','关系'] }, fail:{ text:'带娃作息比上班还紧，腰腿先吃不消，后来和儿女商量改成了隔天帮。', health:-5, tags:['家庭'] } },
        { id:'c', label:'返聘回去，一周去两天', seedTag:'职业', tags:['职业','社交'], check:null, success:{ text:'经验正好派上用场，年轻人肯问、你肯讲，钱不多却觉得日子还有用处。', money:1600, rel:3, tags:['职业'] } }
      ] },
    { seed:92, stage:'老年', id:'s092', title:'药盒里的格子', minAge:62, maxAge:85, weight:3, tags:['健康','意志','风险'],
      text:'抽屉里多出一只分七天的药盒，格子小得要老花镜才看得清。老伴每天准时提醒，儿女也把复查日期贴在了冰箱上。某天出门买菜回来忽然觉得，按点吃药、定期量血压这件事，本身已经成了生活里最需要耐心的一桩功课。',
      options:[
        { id:'a', label:'按时服药、规律复查', seedTag:'健康', tags:['健康','意志'], check:{attr:'will',dc:8}, success:{ text:'指标一年比一年稳，早晨能自己下楼买豆浆，你把药盒摆得比从前更整齐。', health:8, tags:['健康','意志'] }, fail:{ text:'偶尔漏服两次，复查时数字晃了一下，此后干脆把药盒放在饭桌最显眼处。', health:-3, tags:['健康'] } },
        { id:'b', label:'忽视不管，感觉还行就先放着', seedTag:'风险', tags:['风险','健康'], check:null, success:{ text:'那阵子确实没难受，可下次复查被医生念了半天，只好重新拾起药盒。', health:-6, tags:['风险'] } },
        { id:'c', label:'试亲戚推荐的偏方', seedTag:'意志', tags:['意志','风险'], check:{attr:'luck',dc:12}, success:{ text:'停了西药改喝汤药，短期竟轻快些，你留了个心眼，仍按期去复查。', health:3, tags:['意志'] }, fail:{ text:'偏方不对症，反倒耽误了调整，出院后儿女把药盒收去统一管了。', money:-2500, health:-11, tags:['意志','风险'] } }
      ] },
    { seed:93, stage:'老年', id:'s093', title:'和两个人的日常', require:{ tag:'已婚', min:1 }, minAge:63, maxAge:85, weight:2, tags:['关系','情绪','选择'],
      text:'一起过了几十年，话反而少了：早饭咸淡、电视音量、谁忘了关阳台灯，都能引出两句拌嘴。可晚上起夜时，床头那盏留着的小灯总还亮着。某天她收好织了一半的围巾问「以后咱俩就这么过？」语气平平，却像等一个认真的回答。',
      options:[
        { id:'a', label:'多陪着说说话，把日子过暖', seedTag:'关系', tags:['关系','家庭'], check:{attr:'charm',dc:8}, success:{ text:'你们重新捡起晚饭后并肩下楼的习惯，拌嘴照旧，转身却总会顺手替对方带件外套。', rel:8, mood:7, tags:['关系'] }, fail:{ text:'嘴上应了，行动却没改多少，冷战了两三天才各自端出一杯热茶。', rel:-2, tags:['关系'] } },
        { id:'b', label:'为旧事再吵一架，不肯让', seedTag:'情绪', tags:['情绪','冲突'], check:null, success:{ text:'把几十年的委屈一次性倒出来，吵完两个人都沉默，第二天反倒谁也不再提。', rel:-5, mood:-6, tags:['情绪','冲突'] } },
        { id:'c', label:'体面分开，各自安静过', seedTag:'选择', tags:['选择','情绪'], check:{attr:'will',dc:10}, success:{ text:'手续办得平静，各自住得离得不远，逢年过节仍会互相问一句血压。', rel:-6, mood:-2, tags:['选择'] }, fail:{ text:'分开比想象冷清，一顿饭摆两副碗筷久了，终究还是把椅子挪回了一起。', rel:2, mood:-5, tags:['选择'] } }
      ] },
    { seed:94, stage:'老年', id:'s094', title:'儿女开口要周转', require:{ tag:'有子女', min:1 }, minAge:62, maxAge:85, weight:2, tags:['家庭','财富','边界'],
      text:'孩子打电话绕了半天，才说想换房、差一笔首付，问你「养老的钱能不能先挪一挪」。你翻了翻存折，那是留着看病和应急的底线，可听完他语气里的难处，又忍不住心软。老伴在旁边没插话，只把茶杯往你手边推了推。',
      options:[
        { id:'a', label:'尽量支持，把养老钱分出去', seedTag:'家庭', tags:['家庭','财富'], check:null, success:{ text:'钱转过去那天他连说了好几遍谢谢，后来新家客厅特意给你留了张靠窗的椅子。', money:-15000, rel:9, tags:['家庭'] }, fail:{ text:'帮了这一回，隔年又来开口，你不得不学会说「这次真没有了」。', money:-15000, rel:-3, mood:-5, tags:['家庭','边界'] } },
        { id:'b', label:'量力给一点，守住看病底线', seedTag:'边界', tags:['边界','谨慎'], check:{attr:'will',dc:9}, success:{ text:'你把能拿出的数目讲明，也把这份账说清，孩子理解，自己的底气也没丢。', money:-4000, rel:3, tags:['边界','谨慎'] }, fail:{ text:'话说得硬了些，那阵子电话少了几通，过完年才慢慢缓回来。', rel:-4, tags:['边界'] } },
        { id:'c', label:'明确不挪，先顾自己', seedTag:'财富', tags:['财富','边界'], check:null, success:{ text:'你把药费和备用金摊开给他看，他沉默半晌说「懂了」，此后自己慢慢攒。', rel:-5, tags:['财富','边界'] } }
      ] },
    { seed:95, stage:'老年', id:'s095', title:'老友与新邻', minAge:63, maxAge:85, weight:2, tags:['社交','独处','关系'],
      text:'老街拆了，常一起下棋的几位散去了不同小区，微信群渐渐只剩节日的表情包。楼下的活动室新搬来一对爱下棋的夫妇，几次路过都朝你点头。是守着旧日的热闹偶尔相聚，还是重新在近处结一段新缘，午后阳光正好，棋摆不摆都随你。',
      options:[
        { id:'a', label:'张罗老友定期聚一聚', seedTag:'社交', tags:['社交','关系'], check:{attr:'charm',dc:9}, success:{ text:'每月一桌茶定下来，老街虽没了，几张熟面孔还在，聊起从前谁都笑得响。', rel:7, mood:6, tags:['社交','关系'] }, fail:{ text:'定了两回总有人缺席，最后改成三五个人的小聚，倒也更自在。', rel:2, tags:['社交'] } },
        { id:'b', label:'和楼下新邻居下起棋', seedTag:'关系', tags:['关系','社交'], check:null, success:{ text:'一盘棋下来话就顺了，后来买菜常搭伴，新小区也慢慢有了熟门熟路的感觉。', rel:5, mood:4, tags:['关系'] } },
        { id:'c', label:'都婉拒，享受一个人的安静', seedTag:'独处', tags:['独处','躺平'], check:null, success:{ text:'窗台晒着太阳，书翻到哪页算哪页，不必赴约的日子清静得像旧时午后。', mood:6, health:2, tags:['独处','躺平'] } }
      ] },
    { seed:96, stage:'老年', id:'s096', title:'一张写好的纸', require:{ any:[{tag:'财富',min:2},{tag:'家庭',min:3}] }, minAge:65, maxAge:85, weight:2, tags:['财富','家庭','规则'],
      text:'儿女都成家了，家里那套老房子的归属迟早要落到纸面上。有老友劝趁头脑清醒早立遗嘱、免得日后生隙，也有人觉得提「身后事」不吉利，一开口就惹人红眼。你把空白信纸铺在桌上，笔搁了半天，终究得给这份牵挂一个清楚的交代。',
      options:[
        { id:'a', label:'趁早立好并和全家说清', seedTag:'规则', tags:['规则','财富'], check:{attr:'will',dc:9}, success:{ text:'字写得端正，还特意去做了公证，家里人听完各自点头，往后少了不少猜想。', rel:6, tags:['规则','财富'] }, fail:{ text:'话一出口有人红了眼，纸先收了起来，隔了两年才又重新提起。', rel:-3, tags:['规则'] } },
        { id:'b', label:'先不立，顺其自然', seedTag:'家庭', tags:['家庭','风险'], check:null, success:{ text:'你把话题岔到晚饭吃什么，眼下和和气气，只是那份交代仍搁在抽屉里。', mood:2, tags:['家庭'] } },
        { id:'c', label:'请公证处办妥当，谁也不偏', seedTag:'财富', tags:['财富','规则'], check:null, success:{ text:'按份额写得明明白白，连老伴的居住权都留了条款，全家人都觉得公道。', rel:5, fame:2, tags:['财富','规则'] } }
      ] },
    { seed:97, stage:'老年', id:'s097', title:'小广场的晚风', minAge:62, maxAge:85, weight:2, tags:['社交','健康','独处'],
      text:'入夏后小广场一到傍晚就热闹起来，音响里放着老歌，一队人踩着拍子转身，也有两个人坐在石凳上静静看。路过时有人喊你一起，腿脚其实还利索，就是怕跟不上节奏；不去的话，回家也是一屋安静。晚风把音乐送得很远。',
      options:[
        { id:'a', label:'加入队伍，一周跳三回', seedTag:'健康', tags:['健康','社交'], check:{attr:'body',dc:8}, success:{ text:'头两回手脚打结，第三周竟跟上了整曲，出汗之后睡得格外香。', health:7, rel:5, mood:5, tags:['健康','社交'] }, fail:{ text:'跳到一半踩了别人的脚，讪讪退到边上看，后来只在旁边慢慢晃。', health:2, mood:-1, tags:['健康'] } },
        { id:'b', label:'坐石凳上旁观，聊聊天就好', seedTag:'社交', tags:['社交'], check:null, success:{ text:'你和老邻居一人一把扇子，看队伍笑、听老歌哼，也算赶了趟晚风。', rel:3, mood:3, tags:['社交'] } },
        { id:'c', label:'绕开人群，回家听自己的戏', seedTag:'独处', tags:['独处','躺平'], check:null, success:{ text:'泡杯茶，把收音机拧到熟悉的调子，热闹留给广场，清静归自己。', mood:5, tags:['独处','躺平'] } }
      ] },
    { seed:98, stage:'老年', id:'s098', title:'上门的「理疗专家」', minAge:65, maxAge:85, weight:2, tags:['财富','健康','规则'],
      text:'小区门口摆了张桌子，几个穿白大褂的年轻人免费测血压，转头就推一款「包治老寒腿」的保健品，说今天订三盒送一盒，还管送货上门。老邻居已经拎了两袋回去，拉着你当场试。药盒印得漂亮，价格却抵得上半个月退休金。',
      options:[
        { id:'a', label:'不买，顺手提醒邻居', seedTag:'规则', tags:['规则','谨慎'], check:{attr:'intel',dc:8}, success:{ text:'你查了批号没有备案，劝住了一位老姐妹，后来社区通报时果然是骗局。', rel:3, tags:['规则','社会经验'] }, fail:{ text:'说得太直惹得对方不高兴，你便不再多劝，自己转身回了家。', tags:['规则'] } },
        { id:'b', label:'买一盒试试，图个安心', seedTag:'财富', tags:['财富','风险'], check:{attr:'luck',dc:12}, success:{ text:'吃着倒也没坏处，只是复查时医生笑说「这钱不如买点好菜」，你也就停了。', money:-2000, tags:['财富'] }, fail:{ text:'连买三盒后摊位一夜撤空，电话也打不通，被儿女念了整整一个月。', money:-6000, mood:-7, tags:['财富','被骗'] } },
        { id:'c', label:'当场举报到社区和市监', seedTag:'健康', tags:['规则','健康'], check:{attr:'will',dc:9}, success:{ text:'工作人员很快来核查，摊位被清走，你替一整条街守住了养老钱。', fame:3, tags:['规则','道德'] }, fail:{ text:'对方闻风先收了摊，你记下门牌报了上去，至少没人再当场掏钱。', tags:['规则'] } }
      ] },
    { seed:99, stage:'老年', id:'s099', title:'把这一生写下来', require:{ tag:'声望', min:2 }, minAge:68, maxAge:85, weight:2, tags:['声望','家庭','独处'],
      text:'孙辈翻出旧相册，问你「小时候真的没有电灯吗」，问着问着，就缠着让你讲从前的事。儿女提议干脆录下来或写成小册子，你却有点犹豫：有些年的滋味讲出来会红眼，有些选择也不必让后辈评说。钢笔和录音笔，一起摆在桌角。',
      options:[
        { id:'a', label:'慢慢写成一册，留给家里', seedTag:'声望', tags:['声望','家庭'], check:{attr:'intel',dc:9}, success:{ text:'一页页写下来，连当年那场雨和第一份工资都记着，孙辈翻得舍不得放手。', rel:8, fame:5, tags:['声望','家庭'] }, fail:{ text:'写到某一年停了笔，只留下半本，儿女说「这样就很好，不必写完」。', rel:4, tags:['家庭'] } },
        { id:'b', label:'录几段口述，边聊边讲', seedTag:'家庭', tags:['家庭','关系'], check:null, success:{ text:'厨房里煮着茶，你讲了两个钟头，笑声和停顿都被一并录了进去。', rel:7, mood:5, tags:['家庭','关系'] } },
        { id:'c', label:'不写，把故事留在自己心里', seedTag:'独处', tags:['独处'], check:null, success:{ text:'你合上相册，有些事不必落成字，记得清清楚楚就已经够了。', mood:4, tags:['独处'] } }
      ] },
    { seed:100, stage:'老年', id:'s100', title:'最后的这一年', minAge:75, maxAge:85, weight:4, tags:['健康','意志','享乐'],
      text:'体检报告和日历都翻到了最后一页附近，医生把话讲得很温和，家里人也把语气放得轻轻的。窗外还是那棵老树，春天会开花，秋天会落叶。这一年怎么过，忽然不再关乎输赢，只关乎想把最后的气力留给谁、留给哪件小事。',
      options:[
        { id:'a', label:'配合治疗，多陪家人一些日子', seedTag:'健康', tags:['健康','意志'], check:{attr:'will',dc:9}, success:{ text:'按时用药、慢慢散步，又一起过了两个年，饭桌边的位置一直有人坐着。', money:-4000, health:6, rel:6, tags:['健康','意志'] }, fail:{ text:'身体终究拗不过时间，最后那段日子家人轮流守着，屋里始终温着汤。', health:-8, rel:4, tags:['健康'] } },
        { id:'b', label:'不再折腾，保守地安静度日', seedTag:'意志', tags:['意志','躺平'], check:null, success:{ text:'停了不必要的检查，晒太阳、听旧戏、吃软和的饭，日子慢得像从前。', mood:6, tags:['意志','躺平'] } },
        { id:'c', label:'了却心愿，再去看一次远方', seedTag:'享乐', tags:['享乐','冒险'], check:{attr:'luck',dc:10}, success:{ text:'你和老伴坐了一趟慢车，看了年轻时约定却一直没去成的海，回来时笑得很亮。', money:-5000, mood:10, tags:['享乐','梦想'] }, fail:{ text:'半途体力不支折返，窗外没看到海，可一路有人扶着、有人陪着，也算圆了半句。', money:-2000, health:-6, mood:3, tags:['享乐'] } }
      ] }
  ];
})(window);
