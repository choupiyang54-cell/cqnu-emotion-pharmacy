/**
 * 《重师空间情绪药房》核心数据与 AI 辨证配伍库
 * 1. 严格区分本科生科室 vs 研究生科室（各 6 大正负情绪、独立辨证名、医嘱与药引）
 * 2. 全部 17 处重师大学城真实地标（含泛月桥、银杏大道赏秋、弘德楼等），100% 匹配实拍图
 * 3. 多图地点支持处方单随机抽取 & 实景转场页多图连续播放；药引位置支持随机定位校园实景图
 */

export const EMOTIONS_BY_ROLE = {
  undergrad: [
    {
      id: 'ug_exam_crash',
      name: '期末周崩溃 / 早八过载',
      polarity: 'negative',
      icon: '🔥',
      tagline: '绩点、作业与考试周连环压顶，大脑快要冒烟',
      themeBg: 'linear-gradient(165deg, #273248 0%, #3d4e6b 55%, #5c6378 100%)',
      syndrome: '早八期末心火旺 · 考周紧绷证',
      defaultPressure: 88,
      defaultBattery: 18,
      defaultSocial: 26,
      mainPool: ['sanchun_lake', 'basketball_court', 'playground_1', 'fanghua_lawn', 'taoshan_hill', 'campus_cat'],
      subPool: ['library', 'zhiwei_canteen', 'huiwei_canteen', 'sanchun_trail', 'hongde_building']
    },
    {
      id: 'ug_intern_maze',
      name: '实习焦虑 / 未来迷茫',
      polarity: 'negative',
      icon: '💼',
      tagline: '投简历、保研考研与前路选择让人心慌打结',
      themeBg: 'linear-gradient(165deg, #2b344b 0%, #465371 55%, #6d758b 100%)',
      syndrome: '前程微澜证 · 实习迷茫方',
      defaultPressure: 76,
      defaultBattery: 25,
      defaultSocial: 34,
      mainPool: ['fanyue_bridge', 'hongde_building', 'taoshan_hill', 'sanchun_lake', 'ginkgo_avenue', 'library'],
      subPool: ['bowang_pavilion', 'sanchun_trail', 'zhiwei_canteen', 'xingtan_road']
    },
    {
      id: 'ug_social_drain',
      name: '社交内耗 / 想躲起来',
      polarity: 'negative',
      icon: '🫧',
      tagline: '宿舍社团人际耗电过快，急需安静独处回血',
      themeBg: 'linear-gradient(165deg, #253b3a 0%, #3d5a58 55%, #67827d 100%)',
      syndrome: '喧嚣内耗证 · 独处静心方',
      defaultPressure: 58,
      defaultBattery: 22,
      defaultSocial: 10,
      mainPool: ['tubei_building', 'library', 'bowang_pavilion', 'sanchun_trail', 'campus_cat', 'fanyue_bridge'],
      subPool: ['fanghua_lawn', 'hongde_building', 'ginkgo_avenue', 'guhua_avenue']
    },
    {
      id: 'ug_homesick',
      name: '换季低落 / 突然想家',
      polarity: 'negative',
      icon: '🌙',
      tagline: '傍晚风起有点委屈，想念家里热腾腾的饭菜',
      themeBg: 'linear-gradient(165deg, #362e3d 0%, #58475c 55%, #8a737f 100%)',
      syndrome: '雾都念归证 · 晚风暖胃方',
      defaultPressure: 60,
      defaultBattery: 28,
      defaultSocial: 42,
      mainPool: ['zhiwei_canteen', 'huiwei_canteen', 'campus_cat', 'fanyue_bridge', 'ginkgo_avenue', 'sanchun_lake'],
      subPool: ['fanghua_lawn', 'bowang_pavilion', 'xingtan_road', 'sanchun_trail']
    },
    {
      id: 'ug_happy',
      name: '校园小确幸 / 心情超好',
      polarity: 'positive',
      icon: '✨',
      tagline: '今天阳光和节奏刚刚好，想把快乐定格在重师',
      themeBg: 'linear-gradient(165deg, #7d453b 0%, #b86f52 52%, #dfa977 100%)',
      syndrome: '青春晴朗证 · 快乐保鲜方',
      defaultPressure: 16,
      defaultBattery: 88,
      defaultSocial: 78,
      mainPool: ['ginkgo_avenue', 'fanghua_lawn', 'campus_cat', 'huiwei_canteen', 'fanyue_bridge', 'xingtan_road'],
      subPool: ['sanchun_lake', 'zhiwei_canteen', 'guhua_avenue', 'basketball_court']
    },
    {
      id: 'ug_chill',
      name: '佛系放空 / 校园慢游',
      polarity: 'positive',
      icon: '🍃',
      tagline: '没啥急事，只想吹着微风在大学城慢慢晃悠',
      themeBg: 'linear-gradient(165deg, #334f43 0%, #557865 52%, #91ab91 100%)',
      syndrome: '闲适自在证 · 校园漫游方',
      defaultPressure: 14,
      defaultBattery: 76,
      defaultSocial: 46,
      mainPool: ['fanghua_lawn', 'bowang_pavilion', 'sanchun_trail', 'ginkgo_avenue', 'guhua_avenue', 'hongde_building'],
      subPool: ['campus_cat', 'sanchun_lake', 'fanyue_bridge', 'taoshan_hill']
    }
  ],

  postgrad: [
    {
      id: 'pg_research_stuck',
      name: '科研压力 / 论文卡壳',
      polarity: 'negative',
      icon: '📑',
      tagline: '文献读不完、选题困难或实验改稿陷入死循环',
      themeBg: 'linear-gradient(165deg, #242f45 0%, #3b4b68 55%, #5b677f 100%)',
      syndrome: '研途凝滞证 · 论文破壁方',
      defaultPressure: 86,
      defaultBattery: 20,
      defaultSocial: 20,
      mainPool: ['sanchun_trail', 'fanyue_bridge', 'hongde_building', 'taoshan_hill', 'library', 'sanchun_lake'],
      subPool: ['tubei_building', 'bowang_pavilion', 'zhiwei_canteen', 'ginkgo_avenue']
    },
    {
      id: 'pg_meeting_fear',
      name: '组会恐惧 / 延毕焦虑',
      polarity: 'negative',
      icon: '😰',
      tagline: '一想到汇报进度就心跳加速，生怕进度落后延毕',
      themeBg: 'linear-gradient(165deg, #35293a 0%, #56415c 55%, #7c6278 100%)',
      syndrome: '组会惊悸证 · 研压舒缓方',
      defaultPressure: 92,
      defaultBattery: 16,
      defaultSocial: 15,
      mainPool: ['playground_1', 'basketball_court', 'sanchun_lake', 'campus_cat', 'taoshan_hill', 'fanghua_lawn'],
      subPool: ['huiwei_canteen', 'zhiwei_canteen', 'fanyue_bridge', 'sanchun_trail']
    },
    {
      id: 'pg_career_dilemma',
      name: '就业考公纠结 / 择业迷茫',
      polarity: 'negative',
      icon: '🧭',
      tagline: '秋招春招、考公考编还是读博，十字路口反复权衡',
      themeBg: 'linear-gradient(165deg, #2b3847 0%, #44596f 55%, #6d8194 100%)',
      syndrome: '歧路徘徊证 · 择业定心方',
      defaultPressure: 78,
      defaultBattery: 26,
      defaultSocial: 30,
      mainPool: ['hongde_building', 'bowang_pavilion', 'fanyue_bridge', 'ginkgo_avenue', 'taoshan_hill', 'library'],
      subPool: ['sanchun_lake', 'tubei_building', 'zhiwei_canteen', 'xingtan_road']
    },
    {
      id: 'pg_loneliness',
      name: '研途孤独 / 独自消化',
      polarity: 'negative',
      icon: '🫧',
      tagline: '工位独自挑灯、同门各忙各的，心事无处安放',
      themeBg: 'linear-gradient(165deg, #253b3a 0%, #3d5a58 55%, #67827d 100%)',
      syndrome: '孤灯清寂证 · 暖心伴行方',
      defaultPressure: 62,
      defaultBattery: 24,
      defaultSocial: 38,
      mainPool: ['campus_cat', 'zhiwei_canteen', 'huiwei_canteen', 'sanchun_lake', 'fanghua_lawn', 'ginkgo_avenue'],
      subPool: ['fanyue_bridge', 'bowang_pavilion', 'sanchun_trail', 'guhua_avenue']
    },
    {
      id: 'pg_milestone',
      name: '科研顺遂 / 阶段小确幸',
      polarity: 'positive',
      icon: '✨',
      tagline: '过稿、出数据或汇报顺利，今天必须嘉奖自己',
      themeBg: 'linear-gradient(165deg, #7d453b 0%, #b86f52 52%, #dfa977 100%)',
      syndrome: '科研顺遂证 · 松弛嘉奖方',
      defaultPressure: 18,
      defaultBattery: 86,
      defaultSocial: 70,
      mainPool: ['ginkgo_avenue', 'huiwei_canteen', 'fanyue_bridge', 'campus_cat', 'fanghua_lawn', 'zhiwei_canteen'],
      subPool: ['sanchun_lake', 'xingtan_road', 'hongde_building', 'guhua_avenue']
    },
    {
      id: 'pg_float',
      name: '偷得浮生 / 灵感放空',
      polarity: 'positive',
      icon: '🍃',
      tagline: '暂别工位与文献 PDF，去校园散步采风找灵感',
      themeBg: 'linear-gradient(165deg, #334f43 0%, #557865 52%, #91ab91 100%)',
      syndrome: '文思舒展证 · 午后放空方',
      defaultPressure: 22,
      defaultBattery: 78,
      defaultSocial: 40,
      mainPool: ['bowang_pavilion', 'ginkgo_avenue', 'sanchun_trail', 'hongde_building', 'tubei_building', 'guhua_avenue'],
      subPool: ['library', 'fanyue_bridge', 'campus_cat', 'taoshan_hill']
    }
  ]
};

export function getEmotionsByRole(role) {
  return role === 'postgrad' ? EMOTIONS_BY_ROLE.postgrad : EMOTIONS_BY_ROLE.undergrad;
}

/**
 * 重庆师范大学大学城校区 17 处已核实真实实景地点（全部配备实拍图）
 */
export const PLACES = {
  sanchun_lake: {
    id: 'sanchun_lake',
    placeName: '三春湖',
    herbName: '三春湖傍晚晚风',
    category: '自然湖景',
    photos: ['assets/photos/cqnu_lake_mist_real.jpg', 'assets/photos/splash_sanchun.jpg'],
    intro: '重庆师范大学大学城校区的灵魂湖泊，湖面开阔如镜，倒映钟楼与远山，湖畔垂柳依依，常有黑天鹅悠游。',
    healingMeaning: '开阔水面与柔和微风能快速降低皮质醇，把卡在脑海里的琐碎焦虑摊平、吹散。',
    actionUndergrad: '傍晚 18:30 坐在湖边长椅上，看湖面黑天鹅游过泛月桥，不看手机静静吹风。',
    actionPostgrad: '合上文献与笔记本电脑，到三春湖畔站定深呼吸 10 次，把实验与论文进度先放一放。',
    stayTime: '建议停留 20 分钟',
    soundType: 'lake',
    soundLabel: '三春湖 · 真实湖水轻拍与稀疏鸟鸣',
    quoteUndergrad: '“三春湖的水波很慢，你也可以不用那么赶。”',
    quotePostgrad: '“在论文与截稿日期之外，三春湖的晚风一直为你留着位置。”'
  },
  library: {
    id: 'library',
    placeName: '图书馆',
    herbName: '图书馆靠窗静心席',
    category: '地标建筑',
    photos: [
      'assets/real/014.png',
      'assets/real/024.png',
      'assets/real/101.jpg',
      'assets/real/102.jpg',
      'assets/real/103.jpg'
    ],
    intro: '重师大学城校区标志性中空钟楼建筑，藏书丰富、视野通透，是全校的空间坐标与静心研学圣地。',
    healingMeaning: '秩序感与轻柔纸页翻动声能迅速屏蔽外界杂音，带来安全、笃定的心理锚点。',
    actionUndergrad: '找一个高层靠窗单人位，不刷题不赶作业，只挑一本你真正好奇的闲书读完两章。',
    actionPostgrad: '换离平时工位远一点的靠窗阅览席，给自己 30 分钟“无 KPI 阅读”，重拾纯粹的求知欲。',
    stayTime: '建议停留 30 分钟',
    soundType: 'library',
    soundLabel: '图书馆 · 静谧翻书声',
    quoteUndergrad: '“窗外是云影山色，桌前是安心独处的半小时。”',
    quotePostgrad: '“安静不是压力，是让思绪慢慢沉淀下来的容器。”'
  },
  fanyue_bridge: {
    id: 'fanyue_bridge',
    placeName: '泛月桥',
    herbName: '泛月桥畔暮色停驻',
    category: '校园桥梁',
    photos: [
      'assets/real/072.jpg',
      'assets/real/071.jpg',
      'assets/real/063.jpg'
    ],
    intro: '横跨三春湖的优雅单孔石拱桥，连接两岸校园风景，桥上可一览湖面倒影、晚霞与钟楼全景。',
    healingMeaning: '站在桥中央“由此岸望彼岸”的视角切换，有助于跳出局部内耗，把纠结与迷茫留给水面。',
    actionUndergrad: '在泛月桥最高处停下脚步，扶着石栏数一数湖面被风吹起的涟漪，拍一张晚霞天空留念。',
    actionPostgrad: '晚饭后慢步走过泛月桥，在桥心吹 15 分钟晚风，把白天在脑中盘旋的选题与择业思路理清。',
    stayTime: '建议停留 15 分钟',
    soundType: 'lake',
    soundLabel: '泛月桥 · 湖畔流水与晚风鸟鸣',
    quoteUndergrad: '“走过泛月桥，把今天的叹气留在桥那一头。”',
    quotePostgrad: '“桥上视野开阔，很多难题退后一步就会变小。”'
  },
  ginkgo_avenue: {
    id: 'ginkgo_avenue',
    placeName: '银杏大道',
    herbName: '银杏大道赏秋漫行',
    category: '限定秋景',
    photos: ['assets/real/100.jpg'],
    intro: '重师大学城极具诗意的金色银杏长廊，秋意渐浓时满树灿烂、落叶铺金，每一步都踩在温柔的季节里。',
    healingMeaning: '暖金色的视觉疗愈能显著提振低落情绪，让你在抬头看叶的瞬间从屏幕焦虑回到真实四季。',
    actionUndergrad: '沿银杏大道放慢脚步慢慢走完一整段，抬头看看逆光下发亮的扇形银杏叶，顺手收藏一片好看的秋叶。',
    actionPostgrad: '在论文修改或备考疲惫时，抽 20 分钟来银杏大道赏秋散心，让暖色调的树影为大脑彻底换场。',
    stayTime: '建议停留 20 分钟',
    soundType: 'road',
    soundLabel: '银杏大道 · 清脆鸟鸣与秋风拂叶',
    quoteUndergrad: '“重师的金色银杏会如约盛放，你的努力也终会闪光。”',
    quotePostgrad: '“不必一直低头赶路，抬头看看满目金黄，四季正为你停留。”'
  },
  hongde_building: {
    id: 'hongde_building',
    placeName: '弘德楼',
    herbName: '弘德楼午后光影漫行',
    category: '地标建筑',
    photos: ['assets/real/026.jpg'],
    intro: '呼应重师“厚德、笃学、砺志、创新”校训的标志性建筑，线条大气舒展，午后走廊与立面光影极富层次感。',
    healingMeaning: '工整开阔的建筑几何秩序与温暖日光，能迅速抚平内心的慌乱，带来踏实而温和的前行力量。',
    actionUndergrad: '下午三点前后在弘德楼连廊慢步 15 分钟，观察阳光在墙面拉出的斜影，顺手记下一个今天的小确幸。',
    actionPostgrad: '组会或实验间隙在弘德楼开阔廊道远眺校园绿意，用 15 分钟物理抽离帮大脑重启研究逻辑。',
    stayTime: '建议停留 15 分钟',
    soundType: 'library',
    soundLabel: '弘德楼 · 静谧廊道微风与轻响',
    quoteUndergrad: '“阳光穿过弘德楼的走廊，也正好照亮你前行的方向。”',
    quotePostgrad: '“秩序感藏在光影里，也在你稳步前行的节奏里。”'
  },
  tubei_building: {
    id: 'tubei_building',
    placeName: '图北楼',
    herbName: '图北楼隅安静自习',
    category: '教学建筑',
    photos: ['assets/real/014.png'],
    intro: '坐落于图书馆北侧的教学与研习空间，氛围沉静端庄，绿意环绕，适合专注沉淀与独自思考。',
    healingMeaning: '远离主干道喧闹的静谧空间，为社恐与信息过载的大脑提供一处低刺激的心理避风港。',
    actionUndergrad: '在图北楼找一间无课的空教室靠窗坐下，在纸上写下今天最困扰你的三件事，然后划掉最不急的一件。',
    actionPostgrad: '在图北楼安静角落写下不超三行的明日轻计划，把庞大的论文任务拆成一件 20 分钟就能完成的小事。',
    stayTime: '建议停留 25 分钟',
    soundType: 'library',
    soundLabel: '图北楼 · 轻微翻书与静谧空间',
    quoteUndergrad: '“把纷乱写到纸上，心里的房间就会宽敞许多。”',
    quotePostgrad: '“一次只做好眼前一小步，焦虑自然会退场。”'
  },
  fanghua_lawn: {
    id: 'fanghua_lawn',
    placeName: '芳华坪',
    herbName: '芳华坪躺平看日落',
    category: '草坪景观',
    photos: ['assets/real/013.jpg'],
    intro: '重师校园内极具松弛感的开阔绿地草坪，晴好午后阳光洒满草坡，是晒太阳、野餐与看晚霞的宝藏地。',
    healingMeaning: '亲近大面积绿色草地与开阔天空，能快速修复注意力疲劳，把紧绷神经切换为柔软松弛模式。',
    actionUndergrad: '晴天 17:30 带张垫子或垫本书坐到芳华坪上，看晚霞慢慢染红天边，彻底躺平 25 分钟。',
    actionPostgrad: '从高强度的论文与组会焦虑里抽身，在芳华坪晒 20 分钟太阳，感受一下不被进度条追赶的下午。',
    stayTime: '建议停留 25 分钟',
    soundType: 'road',
    soundLabel: '芳华坪 · 晴空鸟鸣与草坪微风',
    quoteUndergrad: '“芳华坪的晚霞不收门票，专门送给认真生活的你。”',
    quotePostgrad: '“阳光落在草地上，也同样温柔地落在疲惫的你身上。”'
  },
  zhiwei_canteen: {
    id: 'zhiwei_canteen',
    placeName: '知味园食堂',
    herbName: '知味园热腾腾一餐',
    category: '校园食堂',
    photos: ['assets/real/028.jpg', 'assets/real/640.jpg'],
    intro: '大学城校区人气满满的学生食堂，汇聚地道川渝小面、米线、盖饭与热汤，是充满烟火气的干饭补给站。',
    healingMeaning: '温热食物与碳水能迅速安抚疲惫与想家情绪，热腾腾的烟火气是最接地气的现实锚定剂。',
    actionUndergrad: '错峰 11:40 或 17:30 去知味园，点一碗最馋的热辣汤面或加个煎蛋，专心吃完不刷手机。',
    actionPostgrad: '别再凑合点冷掉的外卖了，下楼去知味园吃一顿热乎现炒的正餐，认真照顾好科研人的胃。',
    stayTime: '建议停留 30 分钟',
    soundType: 'canteen',
    soundLabel: '知味园 · 温暖食堂烟火声',
    quoteUndergrad: '“世间烦恼万千，先被知味园的一碗热面温柔接住。”',
    quotePostgrad: '“天大的学术难题，也得等你吃饱喝足再慢慢谈。”'
  },
  huiwei_canteen: {
    id: 'huiwei_canteen',
    placeName: '回味园食堂',
    herbName: '回味园治愈加餐',
    category: '校园食堂',
    photos: ['assets/real/640.png', 'assets/real/028.jpg', 'assets/real/641.png'],
    intro: '重师学子熟悉的生活食堂，红烧硬菜、早点煎饼与特色窗口风味暖心，无论是独自简餐还是约友小聚都倍感亲切。',
    healingMeaning: '熟悉而温暖的味觉记忆能迅速唤起安全感，把压抑的情绪转化为踏实的幸福感。',
    actionUndergrad: '去回味园挑两样自己最爱的硬菜，或约室友拼一顿热气腾腾的美食，大口干饭满血回魂。',
    actionPostgrad: '完成一小段文献阅读或实验后，去回味园给自己加个喜欢的肉菜或小吃，给研途明确的正反馈。',
    stayTime: '建议停留 30 分钟',
    soundType: 'canteen',
    soundLabel: '回味园 · 轻柔餐具与烟火人声',
    quoteUndergrad: '“好好吃饭，就是给今天最实在的夸奖。”',
    quotePostgrad: '“生活需要回味，别让忙碌冲淡了舌尖的甜辣烟火。”'
  },
  bowang_pavilion: {
    id: 'bowang_pavilion',
    placeName: '博望亭',
    herbName: '博望亭下听风发呆',
    category: '校园亭台',
    photos: ['assets/real/078.jpg', 'assets/real/080.jpg'],
    intro: '掩映于校园山水绿意间的雅致亭台，坐落高敞、视野开阔，是独处听风与放空思绪的诗意角落。',
    healingMeaning: '半开放的亭台庇护感与远眺视野相结合，极度契合社交内耗独处与科研放空需求。',
    actionUndergrad: '在博望亭坐下发呆 15 分钟，什么都不干、不刷短视频，只数天上飘过的云朵形状。',
    actionPostgrad: '带一杯温水到博望亭静坐片刻，让紧盯文献屏幕一整天的双目远眺绿树与天际线。',
    stayTime: '建议停留 15 分钟',
    soundType: 'lake',
    soundLabel: '博望亭 · 亭畔鸟鸣与轻柔水波',
    quoteUndergrad: '“在博望亭里，允许自己理直气壮地发一会儿呆。”',
    quotePostgrad: '“片刻的留白不是浪费时间，是为了走得更远。”'
  },
  sanchun_trail: {
    id: 'sanchun_trail',
    placeName: '三春步道',
    herbName: '三春步道环湖缓步',
    category: '湖滨步道',
    photos: ['assets/real/058.jpg', 'assets/real/059.jpg'],
    intro: '依三春湖而建的环湖步行道，一侧波光潋滟，一侧绿树掩映，是清晨诵读与傍晚散心的绝佳路线。',
    healingMeaning: '规律的环湖步行配合柔和自然水声，可有效缓解思绪反刍，让注意力回到当下呼吸。',
    actionUndergrad: '沿三春步道不设目的地绕湖走一圈，看看岸边的柳枝与湖面光影，把早八的困意和烦躁走散。',
    actionPostgrad: '在卡文或代码报错时立刻离开座椅，沿三春步道匀速快走 20 分钟，灵感往往在走动时出现。',
    stayTime: '建议停留 20 分钟',
    soundType: 'lake',
    soundLabel: '三春步道 · 环湖水声与清脆鸟鸣',
    quoteUndergrad: '“走完一圈三春步道，心里的结也松了一半。”',
    quotePostgrad: '“身体先动起来，卡住的思路自然会跟着流动。”'
  },
  playground_1: {
    id: 'playground_1',
    placeName: '第一运动场',
    herbName: '第一运动场夜跑释压',
    category: '体育设施',
    photos: ['assets/real/106.png'],
    intro: '宽阔充满活力的校园塑胶田径场，傍晚微风徐徐，跑道上满是挥洒汗水与释放压力的重师学子。',
    healingMeaning: '有氧慢跑能高效消耗过剩压力激素并分泌内啡肽，是化解期末与组会高压最直接的物理良方。',
    actionUndergrad: '傍晚 19:00 换上运动鞋去第一运动场慢跑 3 圈，跑完在看台坐 5 分钟吹吹晚风。',
    actionPostgrad: '久坐工位腰酸背痛时，来第一运动场快走或慢跑 25 分钟，把一整天的脑力透支转换成畅快微汗。',
    stayTime: '建议停留 30 分钟',
    soundType: 'basketball',
    soundLabel: '第一运动场 · 活力律动与晚风鸟鸣',
    quoteUndergrad: '“风从耳边掠过的那一刻，所有焦虑都被甩在了身后。”',
    quotePostgrad: '“跑完这两公里，身体重启了，大脑也会重新上线。”'
  },
  basketball_court: {
    id: 'basketball_court',
    placeName: '篮球场',
    herbName: '篮球场多巴胺投篮',
    category: '体育设施',
    photos: ['assets/real/117.jpg'],
    intro: '重师大学城校区极具朝气的室外篮球场，夕阳余晖洒在篮板与球网上，清脆的运球声永远充满生命力。',
    healingMeaning: '富有节奏感的运球与投篮动作能立刻打断过度思考，将压抑情绪痛快释放出来。',
    actionUndergrad: '带颗篮球去篮球场练 20 分钟投篮，哪怕不打全场，听着篮球空心入网的声音也超解压。',
    actionPostgrad: '把“改稿/调参/组会”的郁闷全部发泄到 20 分钟投篮里，流一场痛快的汗再冲个热水澡。',
    stayTime: '建议停留 25 分钟',
    soundType: 'basketball',
    soundLabel: '篮球场 · 篮球落地弹跳声',
    quoteUndergrad: '“篮球落地很有节奏，你的生活也可以重新找回节拍。”',
    quotePostgrad: '“瞄准篮筐投出那一球，把卡壳的烦恼一起抛出去。”'
  },
  taoshan_hill: {
    id: 'taoshan_hill',
    placeName: '桃山',
    herbName: '桃山登高舒怀',
    category: '自然山景',
    photos: ['assets/real/062.webp'],
    intro: '重师大学城校区独具山城韵味的校园绿丘，林木葱郁、鸟语花香，沿石阶而上可俯瞰校园错落景致。',
    healingMeaning: '微喘的登高过程能释放内啡肽，居高临下的开阔视角能瞬间缩小眼前的烦恼尺度。',
    actionUndergrad: '沿桃山石阶慢慢走上去，在树荫处大口深呼吸，俯瞰一眼熟悉的大学城校园屋顶与绿海。',
    actionPostgrad: '压力爆表时来桃山爬坡 15 分钟，让轻微的心率上升替代焦虑性的心慌，出一点微汗最解压。',
    stayTime: '建议停留 25 分钟',
    soundType: 'road',
    soundLabel: '桃山 · 山林鸟鸣与微风拂叶',
    quoteUndergrad: '“站上桃山看一眼，今天的烦恼其实没那么大。”',
    quotePostgrad: '“登高一望，连心头的雾气也会顺着山风散去。”'
  },
  campus_cat: {
    id: 'campus_cat',
    placeName: '校园猫咪',
    herbName: '撸一只重师校园小猫咪',
    category: '校园萌宠',
    photos: [
      'assets/real/125.jpg',
      'assets/real/127.jpg',
      'assets/real/129.jpg'
    ],
    intro: '常在芳华坪草边、三春步道与宿舍楼下晒太阳的重师“猫学长”们，被热心师生温柔照料，是校园里的毛绒治愈担当。',
    healingMeaning: '与温柔小动物的短暂互动及低频猫咪呼噜声，能迅速促进催产素分泌，软化内心所有坚硬的委屈与孤独。',
    actionUndergrad: '在芳华坪或三春步道旁偶遇晒太阳的校园小猫，蹲下来轻声打个招呼，温柔摸摸下巴（文明撸猫哦）。',
    actionPostgrad: '科研心累或觉得孤单时，带一小条猫条下楼找重师“猫学长”充 15 分钟毛绒电，听它眯眼打呼噜瞬间回血。',
    stayTime: '建议停留 15 分钟',
    soundType: 'cat',
    soundLabel: '校园猫咪 · 真实猫咪呼噜与软萌喵叫',
    quoteUndergrad: '“连校园小猫都在晒太阳打盹，你也可以先歇一会儿。”',
    quotePostgrad: '“毛茸茸的小家伙不管你的论文进度，它只希望你摸摸它。”'
  },
  xingtan_road: {
    id: 'xingtan_road',
    placeName: '杏坛路',
    herbName: '杏坛路落叶漫步',
    category: '校园道路',
    photos: ['assets/photos/cqnu_ginkgo_real.jpg'],
    intro: '充满人文气息的校园林荫道，树影婆娑，光影温柔，是重师极具诗意的散步路段。',
    healingMeaning: '放慢步频的线性行走与自然树叶声，能够安抚紧绷神经，唤醒对四季流转的敏锐感知。',
    actionUndergrad: '沿杏坛路不戴耳机慢慢走一个来回，留意脚下叶片与树影变化，捡一片好看的叶子夹进课本。',
    actionPostgrad: '连续伏案两小时后走上杏坛路，刻意把步速放慢一半，让紧绷的肩颈与眼睛彻底松弛。',
    stayTime: '建议停留 20 分钟',
    soundType: 'road',
    soundLabel: '杏坛路 · 清脆鸟鸣与轻柔微风',
    quoteUndergrad: '“四季都会按时落在杏坛路上，你只需慢慢走过。”',
    quotePostgrad: '“不必急着抵达终点，脚下的每一步风景都算数。”'
  },
  guhua_avenue: {
    id: 'guhua_avenue',
    placeName: '桂花大道',
    herbName: '桂花大道闻香缓行',
    category: '校园道路',
    photos: ['assets/real/092.jpg'],
    intro: '两旁广植桂树与青绿草坡的校园林荫道，绿荫浓密，金秋时暗香浮动，穿行其间惬意非凡。',
    healingMeaning: '植物气息与绿意开阔视野的慢步体验，能从嗅觉与视觉双重通道温和抚慰焦虑。',
    actionUndergrad: '下课后不急着回宿舍，沿桂花大道慢慢走完全程，看看远处钟楼与风吹过的绿叶光斑。',
    actionPostgrad: '傍晚沿着桂花大道散步 20 分钟，用轻缓的脚步替代刷手机，睡前入眠会轻松很多。',
    stayTime: '建议停留 20 分钟',
    soundType: 'road',
    soundLabel: '桂花大道 · 清新鸟鸣与树影微风',
    quoteUndergrad: '“哪怕不在花期，桂花大道的绿荫也在替你遮挡疲惫。”',
    quotePostgrad: '“把急躁留在树荫外，只带一身清爽回宿舍。”'
  }
};

/** 从地点的配图数组中随机抽取一张实景照片 */
export function pickRandomPhoto(place) {
  if (!place || !Array.isArray(place.photos) || place.photos.length === 0) return '';
  if (place.photos.length === 1) return place.photos[0];
  const idx = Math.floor(Math.random() * place.photos.length);
  return place.photos[idx];
}

/** 药引位置随机定位一张校园实景图片 */
export function pickRandomPrimerSpot(excludeIds = []) {
  const candidates = Object.values(PLACES).filter(p => !excludeIds.includes(p.id) && p.photos?.length);
  const pool = candidates.length ? candidates : Object.values(PLACES);
  const spot = pool[Math.floor(Math.random() * pool.length)];
  return {
    placeId: spot.id,
    placeName: spot.placeName,
    photo: pickRandomPhoto(spot)
  };
}

// 本科生 vs 研究生专属药引库
export const PRIMER_POOL = {
  undergrad: {
    negative: [
      '把教务系统与课程群暂时折叠 30 分钟，去打卡下方随机定位的校园角落',
      '买一杯三分糖奶茶握在手心，慢慢走到这处重师风景里喘口气',
      '带一小包猫条，顺路去看看重师校园里晒太阳的小猫咪',
      '摘下耳机 15 分钟，认真听听大学城校园真实的风声与鸟鸣',
      '深呼吸三次，在手机备忘录写一句“今天的我已经很努力了”'
    ],
    positive: [
      '去下方随机定位的校园角落，拍 3 张不加滤镜的实景照存进相册',
      '约上最好的室友或搭子，一起分享重师此刻的好天气',
      '捡一片完整好看的银杏或树叶夹进课本，留住青春纪念',
      '顺路去食堂或校门口奖励自己一份最爱的小吃'
    ]
  },
  postgrad: {
    negative: [
      '把导师消息与文献 PDF 暂停 30 分钟，去下方随机定位的校园角落透透气',
      '离开工位时不带电脑、不带平板，只带一颗放空的心走一走',
      '泡一杯温热清茶或买杯热饮，让紧绷的肩颈与思绪先松下来',
      '在去往这处地标的路上做 5 次慢速深呼吸，把组会节奏先按暂停键',
      '顺路带包猫条，找重师校园小猫咪做一次 15 分钟毛绒疗愈'
    ],
    positive: [
      '去下方随机定位的重师地标，给完成阶段进度的自己拍张纪念照',
      '约同门或好友一起散步，约定半小时内绝不聊论文、代码与考公',
      '趁光线正好记录下重师大学城此刻的晚霞与建筑剪影',
      '把今天的好心情写进日记，留给下次赶稿时的自己翻看'
    ]
  }
};

// 本科生 vs 研究生专属医嘱与禁忌库
export const ADVICE_POOL = {
  undergrad: {
    negative: [
      '【本科生医嘱】忌：期末周熬夜通宵刷题硬扛早八，忌反复对比绩点内耗；宜：去三春湖吹风、去运动场跑两圈。',
      '【本科生医嘱】忌：在实习与简历焦虑里陷入自我否定；宜：拆解成每天一件小事，按自己的节奏慢慢成长。',
      '【本科生医嘱】忌：社交疲惫时还勉强自己迎合热闹；宜：去图北楼或博望亭安静独处，先把自己照顾舒服。',
      '【本科生医嘱】忌：想家委屈时一个人闷在被窝刷手机；宜：去知味园吃碗热汤面，再给家里打通温暖的电话。'
    ],
    positive: [
      '【本科生医嘱】忌：把好心情藏着掖着不记录；宜：趁阳光正好去银杏大道或芳华坪拍张实景照，定格重师青春。',
      '【本科生医嘱】忌：太开心结果忘了按时吃晚饭；宜：去知味园或回味园炫顿热辣美食，把快乐稳稳锁住。',
      '【本科生医嘱】忌：辜负大学城难得的晴好晚风；宜：约搭子走过泛月桥，把这份松弛感分享出去。'
    ]
  },
  postgrad: {
    negative: [
      '【研究生医嘱】忌：论文卡壳时盯着空白文档死磕到凌晨，忌把组会恐惧带进睡眠；宜：立刻离开工位走去户外 20 分钟。',
      '【研究生医嘱】忌：被“延毕”与同辈进度绑架情绪、靠冰美式硬撑；宜：去食堂吃顿热腾腾现炒正餐再重新出发。',
      '【研究生医嘱】忌：在就业、考公与读博的纠结中反复内耗；宜：去弘德楼或泛月桥登高远眺，听从内心真实排序。',
      '【研究生医嘱】忌：研途孤独时把所有压力独自咽下；宜：去撸撸校园小猫咪、和信任的朋友聊聊学术以外的生活。'
    ],
    positive: [
      '【研究生医嘱】忌：刚结束阶段汇报或实验就立刻无缝开启下一轮内卷；宜：大方给自己放半天假，去银杏大道赏秋散心。',
      '【研究生医嘱】忌：错过大学城限定的金色银杏与三春湖晚霞；宜：带好心情走出实验室，把研途的温柔时刻存进记忆。',
      '【研究生医嘱】忌：在难得轻松的日子里反复刷新工作群；宜：彻底离线半小时，享受属于研究生的松弛下午。'
    ]
  }
};

// 记录近期已生成的 (主药+辅药) 组合，确保点击“换一剂配方”大幅多样化
const recentPairs = [];

export function generatePrescription({
  emotionIds,
  pressure,
  battery,
  social,
  role,
  nickname,
  regNumber = '1024',
  seedOffset = 0
}) {
  const roleKey = role === 'postgrad' ? 'postgrad' : 'undergrad';
  const roleEmotions = getEmotionsByRole(roleKey);
  const primaryEmotion = roleEmotions.find(e => e.id === emotionIds[0]) || roleEmotions[0];
  const secondaryEmotion = emotionIds[1] ? roleEmotions.find(e => e.id === emotionIds[1]) : null;
  const isPositive = primaryEmotion.polarity === 'positive';

  const allPlaceIds = Object.keys(PLACES);
  const scoredMains = allPlaceIds.map(id => {
    let score = 10;
    if (primaryEmotion.mainPool.includes(id)) score += 34;
    if (secondaryEmotion && secondaryEmotion.mainPool.includes(id)) score += 18;

    if (roleKey === 'postgrad') {
      if (['library', 'tubei_building', 'hongde_building', 'sanchun_trail', 'bowang_pavilion', 'fanyue_bridge', 'campus_cat'].includes(id)) {
        score += 12;
      }
    } else {
      if (['sanchun_lake', 'fanghua_lawn', 'playground_1', 'basketball_court', 'zhiwei_canteen', 'huiwei_canteen', 'ginkgo_avenue'].includes(id)) {
        score += 12;
      }
    }

    if (pressure >= 72 && ['basketball_court', 'playground_1', 'taoshan_hill', 'sanchun_lake', 'fanyue_bridge'].includes(id)) score += 15;
    if (battery <= 30 && ['zhiwei_canteen', 'huiwei_canteen', 'campus_cat', 'fanghua_lawn', 'ginkgo_avenue'].includes(id)) score += 15;
    if (social <= 25 && ['library', 'tubei_building', 'bowang_pavilion', 'hongde_building', 'sanchun_trail'].includes(id)) score += 15;
    if (social >= 70 && ['huiwei_canteen', 'fanghua_lawn', 'ginkgo_avenue', 'fanyue_bridge'].includes(id)) score += 15;

    return { id, score };
  });

  scoredMains.sort((a, b) => b.score - a.score);

  const topMains = scoredMains.slice(0, 12).map(x => x.id);
  const regInt = parseInt(regNumber, 10) || 1024;
  const baseHash = Math.abs(
    Math.floor(pressure * 7 + battery * 11 + social * 13) +
    (nickname ? nickname.length * 17 : 19) +
    regInt +
    (roleKey === 'postgrad' ? 29 : 5) +
    seedOffset * 5
  );

  let mainId = topMains[baseHash % topMains.length];
  let subId = allPlaceIds[(baseHash + 3) % allPlaceIds.length];

  for (let attempt = 0; attempt < 18; attempt++) {
    const candidateMain = topMains[(baseHash + attempt) % topMains.length];
    const subPool = [
      ...primaryEmotion.subPool,
      ...allPlaceIds
    ].filter(id => id !== candidateMain);
    const candidateSub = subPool[(baseHash + attempt * 3 + 1) % subPool.length];
    const pairKey = `${candidateMain}|${candidateSub}`;
    if (!recentPairs.includes(pairKey)) {
      mainId = candidateMain;
      subId = candidateSub;
      recentPairs.push(pairKey);
      if (recentPairs.length > 14) recentPairs.shift();
      break;
    }
  }

  const mainPlace = PLACES[mainId];
  const subPlace = PLACES[subId];

  // 多图地点随机抽取展示图
  const mainPhoto = pickRandomPhoto(mainPlace);
  const subPhoto = pickRandomPhoto(subPlace);
  // 药引位置随机定位一张校园实景图
  const primerSpot = pickRandomPrimerSpot([mainId, subId]);

  const primers = PRIMER_POOL[roleKey][isPositive ? 'positive' : 'negative'];
  const primer = primers[(baseHash + seedOffset) % primers.length];

  const advices = ADVICE_POOL[roleKey][isPositive ? 'positive' : 'negative'];
  const advice = advices[(baseHash + seedOffset * 2) % advices.length];

  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const code = `CQNU-${roleKey === 'postgrad' ? 'PG' : 'UG'}-${pad(now.getMonth() + 1)}${pad(now.getDate())}-${regNumber}`;

  const baseSyndrome = primaryEmotion.syndrome;
  const syndrome = secondaryEmotion
    ? `${baseSyndrome.split('·')[0].trim()} · 兼${secondaryEmotion.name.split('/')[0].trim()}`
    : baseSyndrome;

  return {
    code,
    regNumber,
    dateStr: `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
    nickname: (nickname || `重师er${regNumber}`).trim(),
    role: roleKey,
    deptName: roleKey === 'postgrad' ? '研究生科室' : '本科生科室',
    roleLabel: roleKey === 'postgrad' ? '研究生专方' : '本科生专方',
    emotionNames: secondaryEmotion ? `${primaryEmotion.name} + ${secondaryEmotion.name}` : primaryEmotion.name,
    syndrome,
    pressure,
    battery,
    social,
    isPositive,
    mainPlace,
    subPlace,
    mainPhoto,
    subPhoto,
    primerSpot,
    primer,
    advice
  };
}
