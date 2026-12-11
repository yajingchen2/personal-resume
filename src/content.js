import { buildCompleteCollection } from "./pdf-collection";
export const profile = {
  name: "陈雅静",
  englishName: "Yajing Chen",
  email: "yajing200302@gmail.com",
  phone: "13600908507",
  douyin:
    "https://www.douyin.com/user/MS4wLjABAAAADvf9qsiU9GI7P1zlToGgoDKcPHhEndXQ_NSv0y0hBIKooqkQl4cJGYkbtPbzBqbG",
  github: "https://github.com/yajingchen2",
};

export const experiences = [
  {
    date: "2026.08 — 至今",
    title: "香港岭南大学",
    role: "艺术科技与商业 · 硕士在读",
    description:
      "从广告与影像出发，进一步探索艺术、技术与商业的交叉地带。在课程中主导或参与了 PawGo 智能宠物项圈方案迭代与第一人称网页小游戏开发，结合生成式 AI（图像/视频/3D 模型）与 Vibe Coding 完成从概念到前端原型的完整搭建。",
    type: "education",
  },
  {
    date: "2026.04 — 2026.05",
    title: "稿定科技",
    role: "内容运营实习",
    description:
      "负责花瓣网、稿定设计平台的节日与节气主题内容运营。把控从选题洞察、文案撰写、设计需求对接到素材入库上线及数据复盘的全流程。",
    type: "work",
  },
  {
    date: "2025.07 — 2025.09",
    title: "高顿集团",
    role: "小红书运营实习",
    description:
      "独立负责“财经证书 + 职场干货”账号日更，3 个月产出图文 60+ 篇；通过评论区互动与私信路径优化，累计输送 50+ 有效线索，站内引流至私域转化率提升 25%。",
    type: "work",
  },
  {
    date: "2025.01 — 2025.02",
    title: "厦门建投建筑材料",
    role: "新媒体运营实习",
    description:
      "结合企业形象独立设计多组普法宣传海报并实际落地张贴于办公区域，同时负责春节主题宣传视频的剪辑与后期制作。",
    type: "work",
  },
  {
    date: "2022.09 — 2026.06",
    title: "仰恩大学",
    role: "广告学 · 本科",
    description:
      "系统学习广告策划、消费者行为与新媒体运营；在校学生通讯社及中青校媒期间累计参与 30+ 场活动影像记录，摄影作品曾获《中国青年报》刊登。",
    type: "education",
  },
];

const baseProjects = [
  {
    id: "green",
    category: "摄影",
    title: "像树一样，生生不息",
    subtitle: "在绿意与光之间，留住片刻安静。",
    english: "STILLNESS, ALIVE",
    image: "green",
    year: "2026",
    shape: "landscape",
    tags: ["自然摄影", "光影", "个人创作"],
    intro:
      "阳光穿过树冠，在交错的枝条与草地上留下层次。以一棵树为中心，记录日常环境里安静而持续的生命力。",
    role: "摄影与影像表达",
    tools: "摄影 / 后期 / 社交平台发布",
    gallery: [{ image: "green", caption: "南湖公园 · 树与光" }],
    link: "https://www.douyin.com/note/7593058261025193841",
    linkLabel: "在抖音查看原作品",
  },
  {
    id: "city",
    category: "摄影",
    title: "陌生城市，是我的养料",
    subtitle: "吉隆坡与槟城的街角、颜色与生活痕迹。",
    english: "WANDERING, NOTICING",
    image: "city",
    year: "2025",
    shape: "portrait",
    tags: ["城市漫游", "街头摄影", "马来西亚"],
    intro:
      "旅行中的目光停留在街角、旧墙与建筑之间。把城市全景和微小细节放在一起，保留初次走进陌生地方时的好奇。",
    role: "摄影与选片",
    tools: "摄影 / 调色 / 组图编辑",
    gallery: [
      { image: "city", caption: "城市建筑与街道" },
      { image: "street", caption: "转角里的日常" },
      { image: "wall", caption: "旧墙、壁画与摩托车" },
      { image: "temple", caption: "街道的颜色" },
    ],
    link: "https://www.douyin.com/note/7537737715246681404",
    linkLabel: "在抖音查看摄影日记",
  },
  {
    id: "game",
    category: "互动",
    title: "本来没想吃的",
    subtitle: "学校教室与地铁车厢中的 3D 偷吃冒险。",
    english: "DIDN’T MEAN TO EAT",
    image: "game-menu",
    year: "课程实践",
    shape: "landscape",
    tags: ["网页游戏", "AI 辅助原型", "互动探索"],
    intro:
      "以偷吃零食为主题的 3D 网页游戏。从场景地图选择学校教室或地铁站，选择角色、携带食物，留意老师或工作人员的动静，在不同情境中完成偷吃挑战。",
    role: "网页游戏课程实践",
    tools: "生成式 AI / 网页原型 / GitHub Pages",
    gallery: [
      { image: "game-menu", caption: "在线游戏实拍：当前首页与主菜单" },
      { image: "game-map", caption: "场景地图：学校与地铁站均可进入" },
      { image: "game-classroom", caption: "学校场景：教室偷吃与角色选择入口" },
      { image: "game-subway", caption: "地铁场景：港岛线 · 地铁偷吃行动" },
    ],
    details: [
      "以“趁对方不注意偷吃”为核心情境，分别延展至教室和地铁场景。",
      "地图连接两个场景，场景入口提供角色选择与开始游戏。",
      "地铁场景标明 60 秒车厢冒险、随机巡逻与 3 次机会。",
      "借助 AI 探索素材制作与网页原型实现。",
    ],
    link: "https://yajingchen2.github.io/game/",
    linkLabel: "打开游戏试玩",
  },
  {
    id: "package",
    category: "设计",
    title: "击退火气，粽享清凉",
    subtitle: "把端午意象与草本护理，融入包装叙事。",
    english: "A FRESH TAKE ON TRADITION",
    image: "toothpaste-cutout",
    year: "2025 作品集",
    shape: "landscape",
    tags: ["包装设计", "插画", "创意实践"],
    intro:
      "纳爱斯牙膏主题包装设计。以龙舟、草本植物与拟人化牙齿构建插画，将端午节的视觉意象与清凉护龈的产品概念连接起来。",
    role: "包装与视觉设计实践",
    tools: "Illustrator / Photoshop",
    gallery: [
      { image: "toothpaste-cutout", caption: "包装组合效果" },
      { image: "toothpaste-set-cutout", caption: "主题插画与系列包装" },
    ],
    details: [
      "提取金银花、黄芩、连翘等草本元素。",
      "用牙刷船桨与龙舟组织画面的故事。",
      "将插画延展至盒装和软管的不同版面。",
    ],
  },
  {
    id: "brand",
    category: "设计",
    title: "桃花姬 · 视觉识别",
    subtitle: "从品牌图形到包装与日常应用。",
    english: "A VISUAL WORLD IN BLOOM",
    image: "taohuaji-cutout",
    year: "2025 作品集",
    shape: "landscape",
    tags: ["品牌视觉", "包装", "视觉延展"],
    intro:
      "围绕人物、花卉与粉色系建立视觉语言，探索品牌图形在包装、纸品与日常物件中的延展。",
    role: "品牌视觉设计实践",
    tools: "Illustrator / Photoshop",
    gallery: [
      { image: "taohuaji-cutout", caption: "品牌视觉应用" },
      { image: "taohuaji-pack", caption: "系列包装" },
      { image: "taohuaji-print", caption: "纸品与印刷应用" },
    ],
  },
  {
    id: "landscape",
    category: "摄影",
    title: "旷野里的秩序",
    subtitle: "远处是风，近处是形状与色彩。",
    english: "PATTERNS OF THE OPEN LAND",
    image: "patterns",
    year: "2025",
    shape: "landscape",
    tags: ["内蒙古", "风光摄影", "构图"],
    intro:
      "从草原上的风机到成排的彩色建筑，在开阔空间里寻找线条、重复与色块之间的关系。",
    role: "摄影与选片",
    tools: "摄影 / 后期 / 组图编辑",
    gallery: [
      { image: "grassland", caption: "风机与草原" },
      { image: "patterns", caption: "俯瞰建筑的重复与变化" },
      { image: "yurts", caption: "色彩、地平线与远方" },
    ],
    link: "https://www.douyin.com/note/7531335513493769481",
    linkLabel: "在抖音查看原作品",
  },
  {
    id: "portraits",
    category: "摄影",
    title: "人物，留在光里",
    subtitle: "人物与环境之间的短暂相遇。",
    english: "PEOPLE IN THE LIGHT",
    image: "portrait-work",
    year: "摄影选集",
    shape: "portrait",
    tags: ["人物摄影", "个人创作"],
    intro: "从人物的姿态与环境出发，记录光线、颜色与神情之间的关系。",
    role: "摄影",
    tools: "摄影 / Photoshop",
    gallery: [
      { image: "portrait-work", caption: "人像摄影选集" },
      { image: "person", caption: "自然光下的人物" },
    ],
  },
  {
    id: "h5",
    category: "互动",
    title: "闽台同根，文脉相承",
    subtitle: "闽台缘博物馆主题 H5 交互实践。",
    english: "CULTURE, MADE INTERACTIVE",
    image: "h5",
    year: "2025 作品集",
    shape: "landscape",
    tags: ["H5", "文化传播", "交互实践"],
    intro:
      "围绕闽台缘博物馆的文化内容，以移动端页面组织图文与交互，让文化信息形成可以逐步浏览的体验。",
    role: "H5 内容与交互设计实践",
    tools: "木疙瘩 / 视觉设计",
    gallery: [{ image: "h5", caption: "页面流程与作品展示" }],
  },
  {
    id: "film",
    category: "影像",
    title: "陪你酸酸甜甜",
    subtitle: "AD 钙奶广告短片 · 摄影、剪辑与配音。",
    english: "LITTLE MOMENTS, TOGETHER",
    image: "film",
    year: "2025 作品集",
    shape: "landscape",
    tags: ["广告短片", "摄影", "剪辑"],
    intro:
      "以小男孩的一天为线索，让产品自然进入早餐、学习与玩耍的日常场景，尝试用明亮、轻快的画面表达陪伴。",
    role: "摄影、剪辑与配音",
    tools: "拍摄 / Premiere Pro / 音频后期",
    gallery: [{ image: "film", caption: "广告短片画面选集" }],
  },
  {
    id: "posters",
    category: "设计",
    title: "普法宣传海报",
    subtitle: "宣传海报与日常视觉设计。",
    english: "DESIGNED TO COMMUNICATE",
    image: "poster",
    year: "实习实践",
    shape: "portrait",
    tags: ["海报", "信息设计", "宣传物料"],
    intro:
      "在实际宣传任务中整理信息层级，让文字、图形与阅读顺序共同服务于内容传达。",
    role: "海报设计",
    tools: "Photoshop / Illustrator",
    gallery: [{ image: "poster", caption: "普法宣传海报" }],
  },
];

export const projects = buildCompleteCollection(baseProjects);

export const strengths = [
  {
    icon: "camera",
    english: "A VISUAL EYE",
    title: "摄影与影像制作",
    description:
      "从取景、构图到后期调色，关注光线、颜色与瞬间情绪。累计参与 30+ 场活动影像拍摄，摄影作品曾获《中国青年报》刊登，并独立完成广告短片的拍摄、剪辑与配音。",
    tools: "单反 / 无人机 · Premiere Pro · 剪映 · Audition · Photoshop",
  },
  {
    icon: "frame",
    english: "IDEAS INTO FORM",
    title: "品牌与视觉设计",
    description:
      "将品牌主题与传播信息转化为包装、海报与视觉识别系统，兼顾审美表达与落地规范。代表实践包括「桃花姬」品牌延展、纳爱斯端午主题包装与企业普法海报设计。",
    tools: "Illustrator · Photoshop · 品牌 VI · 包装与海报设计",
  },
  {
    icon: "spark",
    english: "CURIOUS BY NATURE",
    title: "AI 与交互原型",
    description:
      "使用即梦、可灵与腾讯混元 3D 制作图像、视频及角色资产，结合 Vibe Coding 与 H5 工具完成互动原型开发，独立搭建《本来没想吃的》3D 网页小游戏。",
    tools:
      "即梦 / 可灵 · 腾讯混元 3D · Vibe Coding (VS Code / GitHub) · 木疙瘩 H5",
  },
  {
    icon: "chart",
    english: "MAKE IT CONNECT",
    title: "内容策划与运营",
    description:
      "兼具品牌实习与个人账号实操经验。高顿小红书 3 个月产出图文 60+ 篇、私域转化率提升 25%；个人摄影抖音账号「Niio」累计获赞 6.2 万+，单条最高播放 31 万。",
    tools: "小红书 / 抖音运营 · 选题策划 · Excel 数据复盘 · 用户转化",
  },
];
