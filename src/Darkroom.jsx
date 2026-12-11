import React, { useEffect, useRef, useState } from "react";
import { projects } from "./content";
import { canAgitatePhoto, canViewPhoto } from "./photo-access";
import VisitPage, { visitPages } from "./VisitPage";
import {
  canOpenVisit,
  canEnterRoom,
  nextChapterIndex,
  completeVisit,
  chapterOrder,
} from "./visit-access";
import VisitStory, { VisitGate, storySteps } from "./VisitStory";
import "./darkroom.css";
import "./visit-story.css";

const stations = {
  about: {
    room: "studio",
    object: "相框照片",
    title: "关于我",
    text: "认识陈雅静，再次点击相框即可进入。",
    action: "查看关于我",
  },
  skills: {
    room: "studio",
    object: "个人履历夹",
    title: "个人能力",
    text: "摄影、视觉设计、内容策划与 AI 互动原型，以及对应的代表作品。",
    action: "翻阅个人能力",
  },
  photography: {
    room: "darkroom",
    object: "显影台",
    title: "摄影档案",
    text: "翻阅自然、城市、人物与纪实摄影的六个系列档案。",
    action: "打开摄影档案",
  },
  records: {
    room: "studio",
    object: "桌面手机",
    title: "内容策划",
    text: "个人摄影抖音账号「Niio」从定位、制作到单条破 30 万播放的运营记录。",
    action: "查看内容策划",
  },
  design: {
    room: "studio",
    object: "设计作品册",
    title: "设计与视觉",
    text: "按类别翻阅品牌、包装、标志、海报与三维设计，点击图片查看详情。",
    action: "翻阅设计作品",
  },
  experiments: {
    room: "studio",
    object: "数字工作站",
    title: "互动与影像",
    text: "网页小游戏、文化 H5、广告短片与动效，欢迎点开体验。",
    action: "打开互动与影像",
  },
  contact: {
    room: "studio",
    object: "名片",
    title: "联系我",
    text: "谢谢你来书房做客。如果想聊聊作品或合作，可以在这里找到我。",
    action: "拿起名片",
  },
};
const photoSeries = projects
  .filter((project) => project.category === "摄影")
  .map((project, index) => ({
    id: project.id,
    title: project.title,
    label: [
      "自然光影",
      "城市漫游",
      "旷野风光",
      "人物摄影",
      "活动纪实",
      "山水生活",
    ][index],
    url: `/assets/${project.image.includes(".") ? project.image : project.image + ".webp"}`,
  }));
const designCategoryOrder = [
  "品牌视觉",
  "包装设计",
  "标志设计",
  "宣传海报",
  "三维设计",
];
const designWorks = projects
  .filter((project) => ["设计", "3D"].includes(project.category))
  .sort((a, b) => {
    const ai = designCategoryOrder.indexOf(a.designCategory);
    const bi = designCategoryOrder.indexOf(b.designCategory);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });
const computerFolders = [
  {
    id: "interactive",
    title: "01 互动体验",
    subtitle: "网页与文化交互",
    files: [
      { id: "game", media: "3D 网页游戏" },
      { id: "h5", media: "文化 H5" },
    ],
  },
  {
    id: "films",
    title: "02 影像短片",
    subtitle: "日常、广告与成长",
    files: [
      { id: "film", media: "广告短片" },
      { id: "narrative-film", media: "剧情短片" },
    ],
  },
  {
    id: "motion",
    title: "03 动效设计",
    subtitle: "空间与文字的运动",
    files: [
      { id: "earth-motion", media: "AE 动效" },
      { id: "particle-motion", media: "AE 动效" },
    ],
  },
];
const computerAsset = (name) =>
  `/assets/${name.includes(".") ? name : `${name}.${name.startsWith("game-") ? "jpg" : name.endsWith("-cutout") ? "png" : "webp"}`}`;
const niioWork = projects.find((work) => work.id === "niio");
// Keep every original gallery image; identify historic screenshots honestly.
const recordsCases = [
  {
    gallery: 1,
    label: "账号主页",
    title: "建立一个可以持续更新的影像账号",
    data: "累计获赞 6.2 万+ · 单条最高播放 31 万",
    source: "个人提供的阶段数据；截图为旧主页，显示历史获赞 8,261。",
    notes: [
      "从自然风景与城市日常出发，面向愿意为光线、颜色与情绪停留的观看者。主页是理解账号风格的第一站。",
      "以自然、旅行和生活观察建立选题范围；首图优先保留明确主体与统一的视觉气质，让不同地点仍有共同的观看感受。",
      "将单条内容的情绪节奏与主页的整体编排一起考虑。原截图未记录具体曲目，拆解重点放在画面停留与音乐情绪的匹配。",
      "区分账号累计表现与单条内容表现，也区分新旧时间点。累计获赞与最高播放用于概览，具体案例再查看各自的互动快照。",
    ],
  },
  {
    gallery: 0,
    label: "代表作品 1",
    title: "草原与风机：让画面先留住目光",
    data: "播放 97,000+ · 获赞 4,755 · 评论 1,079 · 点赞率约 4.9%",
    source: "旧作品集记录；截图另显示收藏 103，非实时数据。",
    notes: [
      "草原的开阔和风机的重复形成直接的视觉记忆点。发布文案以“不加 tag 会推给哪些 MBTI”引发互动，但不能据此推定观看者的真实人格类型。",
      "以草原、风机和天空建立鲜明主次。横向风景在竖屏发布中仍保持空间延展，让观众先看到风景再进入文字。",
      "内容以风景影像承载情绪，拆解时关注画面停留是否充分、切换是否打断空间感；截图没有完整音轨信息，不指定原曲或剪辑速度。",
      "旧记录的 4,755 次点赞与 97,000+ 播放对应约 4.9% 点赞率；1,079 条评论是观察话题反馈的入口，不等同于有效关注或商业转化。",
    ],
  },
  {
    gallery: 2,
    label: "代表作品 2",
    title: "人在学校，心已经飞走了",
    data: "获赞 678 · 评论 10 · 收藏 18",
    source: "发布截图中的历史互动快照；未记录该条最终播放量。",
    notes: [
      "以“人在学校，心已经飞走了”的日常情绪连接远方风景，让旅行向往与学生生活产生可理解的联系。",
      "绿色山坡、云影和小型动物群构成主体。文案提供情绪入口，画面保留空间层次，使标题与风景相互补充。",
      "以辽阔画面与较慢的观看感受承接向往情绪；原始配乐和完整时间线未提供，复盘重点是影像与文案是否指向相同感受。",
      "历史截图记录 678 次点赞、10 条评论与 18 次收藏。缺少同时间点播放量，因此不计算点赞率，也不与草原风机案例合并。",
    ],
  },
  {
    gallery: 3,
    label: "代表作品 3",
    title: "作品列表：让不同选题保持辨识度",
    data: "列表快照：9.7 万 / 1.0 万 / 9,493 等单条播放记录",
    source: "此页为作品列表截图，属于多条内容对照，并非另一条独立发布。",
    notes: [
      "观看者进入主页后会同时看到多个首图，因此既需要稳定的视觉识别，也需要能区分选题的画面差异。",
      "对照自然、城市、建筑与旅行细节的首图，观察色彩、主体大小与构图是否兼具统一感和差异，避免连续内容看起来完全相同。",
      "列表展示无法还原每条的完整配乐与剪辑。这里从发布节奏和首图排列拆解账号，不把静态缩略图当成完整视频来判断。",
      "列表展示多个不同时间点的播放快照，只用于寻找值得回看的选题。9.7 万与草原案例对应，不能重复计为另一条成果；不由局部截图推算账号总播放。",
    ],
  },
  {
    gallery: 4,
    label: "代表作品 4",
    title: "经幡与仰视：把一次抬头变成组图",
    data: "获赞 709 · 评论 4 · 收藏 14 · 图集 1 / 5",
    source: "发布截图中的历史快照；完整播放量与配乐未记录。",
    notes: [
      "经幡、蓝天与人的仰视关系带来身临其境的观看入口，文案以再次出发的愿望连接个人经验与旅行期待。",
      "首图利用放射状线条引导视线，人物轮廓提供尺度与代入感；文化元素作为现场观察呈现，避免凭画面附会未记录的背景故事。",
      "截图显示五张图的发布形式，可围绕首图吸引、后续细节与情绪收束检查组图节奏；没有原曲记录，因此不补写具体配乐名称。",
      "截图记录 709 次点赞、4 条评论和 14 次收藏。收藏反映后续回看的可能性，仍不能直接等同于实际出行意愿或转化结果。",
    ],
  },
].map((item, index) => ({
  ...item,
  screen: [
    { width: 456, height: 843, viewBox: "51 80 350 700" },
    { width: 399, height: 797, viewBox: "17 15 355 770" },
    ...Array.from({ length: 3 }, () => ({
      width: 462,
      height: 1004,
      viewBox: "0 0 462 1004",
    })),
  ][index],
  image: niioWork.gallery[item.gallery].image,
  caption: niioWork.gallery[item.gallery].caption,
}));
const recordsNoteTitles = [
  "受众洞察",
  "选题与封面思路",
  "配乐与剪辑节奏",
  "数据复盘",
];
const readPage = () => {
  const id = window.location.hash.match(/^#visit\/([a-z]+)$/)?.[1];
  return visitPages[id] ? id : null;
};

export default function Darkroom({
  onOpenProject,
  openProjectId = null,
  onBrowseAll,
  active = true,
}) {
  const host = useRef(null),
    engine = useRef(null);
  const projectOpener = useRef(onOpenProject);
  projectOpener.current = onOpenProject;
  const labels = useRef(
    Object.fromEntries(
      [...Object.keys(stations), "portal"].map((key) => [
        key,
        React.createRef(),
      ]),
    ),
  );
  // A fresh page load always starts the visit from the introduction.
  // Chapter progress lives in React, so opening and closing reading pages preserves it.
  const initial = useRef({ completed: [], guided: true });
  const requestedPage = readPage();
  const initialRoom = useRef(
    canOpenVisit(requestedPage, initial.current.completed)
      ? visitPages[requestedPage].room
      : "studio",
  );
  const [page, setPage] = useState(() =>
    canOpenVisit(readPage(), initial.current.completed) ? readPage() : null,
  );
  const pageRef = useRef(page);
  pageRef.current = page;

  const [completed, setCompleted] = useState(initial.current.completed);
  const step = nextChapterIndex(completed);
  const finished = step === chapterOrder.length;
  const [guided, setGuided] = useState(initial.current.guided);
  const [notice, setNotice] = useState(null);
  const chooseRef = useRef(null);
  const [line, setLine] = useState(0),
    [speechDone, setSpeechDone] = useState(false);
  const [menu, setMenu] = useState(false),
    [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false);
  const [motion, setMotion] = useState(
    () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [entered, setEntered] = useState(
    () => !motion || window.location.hash.startsWith("#visit/"),
  );
  const [focus, setFocus] = useState(
    initialRoom.current === "studio" ? "studio" : "overview",
  );
  const [room, setRoom] = useState(initialRoom.current),
    [hover, setHover] = useState(null),
    [travelling, setTravelling] = useState(false);
  const [blinking, setBlinking] = useState(false);
  const blinkTimers = useRef([]);
  useEffect(
    () => () => {
      blinkTimers.current.forEach(clearTimeout);
    },
    [],
  );
  const [initialPhotoSeries, setInitialPhotoSeries] = useState(null);
  const photoPaperId = "city";
  const openedPhotoProject = useRef(null);
  const [photoViewed, setPhotoViewed] = useState(false);
  const [photoChoice, setPhotoChoice] = useState(false);
  const [photoState, setPhotoState] = useState({
    stage: "latent",
    progress: 0,
    unlocked: false,
    developerAdded: false,
  });
  const photoAccess = useRef(photoState);
  const photoDeveloped = canViewPhoto(photoState);
  const [photoSound, setPhotoSound] = useState(true);
  const photoSoundPlayer = useRef(null),
    photoDetailOpener = useRef(null);
  const photoInstructions = {
    latent: "点击桌上高亮的 DEV 显影液瓶身，倒入显影液",
    "pour-dev": "正在倒入显影液…",
    agitating: `持续点击显影盘（或按住左右晃动），让照片慢慢显影 (${photoState.progress}%)`,
    "ready-fix": "显影完成，点击桌上的 FIX 定影液瓶身完成定影",
    "pour-fix": "正在倒入定影液…",
    fixed: "定影完成！点击盘中相纸或上方晾晒照片即可查看作品详情",
  };
  const computerDesktop = useRef(null);
  const [computerFolder, setComputerFolder] = useState(null);
  const computerFolderOpenedAt = useRef(0);
  const [recordsIndex, setRecordsIndex] = useState(0);
  const recordsScreen = useRef(null),
    recordsSlide = useRef(null),
    recordsGesture = useRef(null),
    recordsSelector = useRef(null);
  const [recordsSwiping, setRecordsSwiping] = useState(false);
  const [recordsSound, setRecordsSound] = useState(true);
  const [recordsCourse, setRecordsCourse] = useState(false);
  const recordsCase = recordsCases[recordsIndex];
  const recordsIndexRef = useRef(recordsIndex);
  recordsIndexRef.current = recordsIndex;
  const [desktopSound, setDesktopSound] = useState(true);
  const openedComputerFolder = computerFolders.find(
    (folder) => folder.id === computerFolder,
  );
  const [designIndex, setDesignIndex] = useState(0);
  const [designFlip, setDesignFlip] = useState(null);
  const [designTurning, setDesignTurning] = useState(false);
  const designBusy = useRef(false);
  const [bookSound, setBookSound] = useState(true);
  const bookAudio = useRef(null);
  useEffect(
    () => () => {
      bookAudio.current?.close().catch(() => {});
    },
    [],
  );
  const playPhotoSound = async (kind) => {
    if (!motion || !photoSound) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      const context = bookAudio.current || (bookAudio.current = new Audio());
      if (context.state === "suspended") await context.resume();
      if (context.state !== "running") return;
      const now = context.currentTime,
        gain = context.createGain();
      gain.connect(context.destination);
      const duration = kind === "pour" ? 0.65 : kind === "swish" ? 0.2 : 0.35;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(
        kind === "ding" ? 0.035 : 0.055,
        now + 0.035,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      if (kind === "ding") {
        const osc = context.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1320, now);
        osc.frequency.exponentialRampToValueAtTime(1040, now + 0.2);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + duration);
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
        };
      } else {
        const buffer = context.createBuffer(
            1,
            Math.ceil(context.sampleRate * duration),
            context.sampleRate,
          ),
          data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++)
          data[i] =
            (Math.random() * 2 - 1) *
            (0.6 + 0.4 * Math.sin((i / context.sampleRate) * 42));
        const noise = context.createBufferSource(),
          filter = context.createBiquadFilter();
        noise.buffer = buffer;
        filter.type = "bandpass";
        filter.Q.value = 0.7;
        filter.frequency.setValueAtTime(kind === "pour" ? 950 : 430, now);
        filter.frequency.exponentialRampToValueAtTime(180, now + duration);
        noise.connect(filter);
        filter.connect(gain);
        noise.start(now);
        noise.stop(now + duration);
        noise.onended = () => {
          noise.disconnect();
          filter.disconnect();
          gain.disconnect();
        };
      }
    } catch {
      /* Audio stays optional when the browser suspends playback. */
    }
  };
  photoSoundPlayer.current = playPhotoSound;
  const openPhotoDetail = (id) => {
    if (!canViewPhoto(photoAccess.current)) return;
    const work = projects.find(
      (work) => work.id === id && work.category === "摄影",
    );
    if (work) {
      setPhotoChoice(false);
      playPhotoSound("ding");
      projectOpener.current?.(work);
    }
  };
  photoDetailOpener.current = openPhotoDetail;
  useEffect(() => {
    engine.current?.setPhotoPaper?.(photoPaperId);
  }, [photoPaperId, ready]);
  useEffect(() => {
    if (!active || room !== "darkroom") {
      openedPhotoProject.current = null;
      return;
    }
    if (openProjectId) {
      if (
        canViewPhoto(photoAccess.current) &&
        projects.some(
          (work) => work.id === openProjectId && work.category === "摄影",
        )
      ) {
        openedPhotoProject.current = openProjectId;
        setPhotoChoice(false);
      }
      return;
    }
    if (!openedPhotoProject.current) return;
    openedPhotoProject.current = null;
    setPhotoViewed(true);
    setFocus("overview");
    setMenu(false);
    if (!completed.includes("photography")) {
      setNotice(null);
      setSpeechDone(true);
      setPhotoChoice(true);
    }
  }, [openProjectId, active, room, completed]);
  const nextAfterPhotography = () => {
    if (!photoViewed || !canViewPhoto(photoAccess.current)) return;
    setPhotoChoice(false);
    setNotice(null);
    setMenu(false);
    setCompleted((previous) => completeVisit("photography", previous));
    setFocus("overview");
    setLine(0);
    setSpeechDone(false);
  };
  const playRecordsSound = async (kind) => {
    if (!motion || !recordsSound) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      const context = bookAudio.current || (bookAudio.current = new Audio());
      if (context.state === "suspended") await context.resume();
      if (context.state !== "running") return;
      const now = context.currentTime;
      const notes = kind === "wake" ? [523.25, 783.99] : [740];
      notes.forEach((frequency, index) => {
        const osc = context.createOscillator(),
          gain = context.createGain();
        const start = now + index * 0.055,
          duration = kind === "wake" ? 0.23 : 0.085;
        osc.type = "sine";
        osc.frequency.setValueAtTime(frequency, start);
        osc.frequency.exponentialRampToValueAtTime(
          frequency * 0.93,
          start + duration,
        );
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(
          kind === "wake" ? 0.018 : 0.024,
          start + 0.012,
        );
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain).connect(context.destination);
        osc.start(start);
        osc.stop(start + duration);
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
        };
      });
    } catch {
      /* The phone remains usable if audio is unavailable. */
    }
  };
  const selectRecordsCase = (index) => {
    const next =
      ((index % recordsCases.length) + recordsCases.length) %
      recordsCases.length;
    if (next === recordsIndex) return;
    recordsScreen.current?.style.setProperty(
      "--records-entry-x",
      index > recordsIndex ? "32px" : "-32px",
    );
    recordsSlide.current?.style.setProperty("--records-drag-x", "0px");
    setRecordsIndex(next);
    playRecordsSound("tap");
  };
  recordsSelector.current = selectRecordsCase;
  const resetRecordsDrag = () => {
    recordsGesture.current = null;
    recordsSlide.current?.style.setProperty("--records-drag-x", "0px");
    setRecordsSwiping(false);
  };
  const startRecordsDrag = (event) => {
    if (
      event.isPrimary === false ||
      (event.button !== undefined && event.button !== 0)
    )
      return;
    const bounds = event.currentTarget.getBoundingClientRect();
    recordsGesture.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      travel: 0,
      axis: null,
      width: bounds.width,
      left: bounds.left,
      index: recordsIndex,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.focus({ preventScroll: true });
  };
  const moveRecordsDrag = (event) => {
    const gesture = recordsGesture.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x,
      dy = event.clientY - gesture.y;
    gesture.travel += Math.hypot(
      event.clientX - gesture.lastX,
      event.clientY - gesture.lastY,
    );
    gesture.lastX = event.clientX;
    gesture.lastY = event.clientY;
    if (!gesture.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 6)
      gesture.axis =
        Math.abs(dx) > Math.abs(dy) * 1.15 ? "horizontal" : "vertical";
    if (gesture.axis !== "horizontal") return;
    setRecordsSwiping(true);
    const offset = dx / (1 + Math.abs(dx) / (gesture.width * 0.8));
    recordsSlide.current?.style.setProperty("--records-drag-x", `${offset}px`);
  };
  const finishRecordsDrag = (event, cancelled = false) => {
    const gesture = recordsGesture.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x,
      dy = event.clientY - gesture.y;
    resetRecordsDrag();
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    if (cancelled || gesture.axis === "vertical") return;
    if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      selectRecordsCase(gesture.index + (dx < 0 ? 1 : -1));
      return;
    }
    if (gesture.travel < 7 && Math.hypot(dx, dy) < 7) {
      const x = event.clientX - gesture.left;
      if (x < gesture.width * 0.22) selectRecordsCase(gesture.index - 1);
      else if (x > gesture.width * 0.78) selectRecordsCase(gesture.index + 1);
    }
  };
  useEffect(() => {
    resetRecordsDrag();
    const screen = recordsScreen.current;
    if (!screen || focus !== "records" || travelling || page || !active) return;
    recordsCases.forEach((item) => {
      const preview = new Image();
      preview.decoding = "async";
      preview.src = computerAsset(item.image);
    });
    let distance = 0,
      locked = false,
      timer;
    const wheel = (event) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      clearTimeout(timer);
      timer = setTimeout(() => {
        distance = 0;
        locked = false;
      }, 200);
      if (locked) return;
      distance += event.deltaX * (event.deltaMode === 1 ? 16 : 1);
      if (Math.abs(distance) >= 36) {
        locked = true;
        recordsSelector.current?.(
          recordsIndexRef.current + (distance > 0 ? 1 : -1),
        );
      }
    };
    screen.addEventListener("wheel", wheel, { passive: false });
    return () => {
      clearTimeout(timer);
      screen.removeEventListener("wheel", wheel);
      recordsGesture.current = null;
    };
  }, [focus, travelling, page, active]);
  const playPaperSound = async () => {
    if (!motion || !bookSound) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      const context = bookAudio.current || (bookAudio.current = new Audio());
      if (context.state === "suspended") await context.resume();
      if (context.state !== "running") return;
      const duration = 0.26;
      const buffer = context.createBuffer(
        1,
        Math.ceil(context.sampleRate * duration),
        context.sampleRate,
      );
      const noise = buffer.getChannelData(0);
      for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1;
      const source = context.createBufferSource();
      source.buffer = buffer;
      const filter = context.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 0.7;
      const gain = context.createGain();
      const now = context.currentTime;
      filter.frequency.setValueAtTime(850, now);
      filter.frequency.linearRampToValueAtTime(1650, now + 0.12);
      filter.frequency.linearRampToValueAtTime(650, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.018, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.003, now + 0.09);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      source.connect(filter).connect(gain).connect(context.destination);
      source.onended = () => {
        source.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
      source.start(now);
      source.stop(now + duration);
    } catch {
      /* Browsers without audio support keep the book fully usable. */
    }
  };
  useEffect(() => {
    engine.current?.setDesignWork?.(
      designWorks[designIndex],
      designIndex,
      designWorks.length,
      designFlip,
    );
  }, [designIndex, designFlip, ready]);
  const playDesktopSound = async (kind) => {
    if (!motion || !desktopSound) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      const context = bookAudio.current || (bookAudio.current = new Audio());
      if (context.state === "suspended") await context.resume();
      if (context.state !== "running") return;
      const now = context.currentTime;
      if (kind === "folder") {
        const duration = 0.055;
        const buffer = context.createBuffer(
          1,
          Math.ceil(context.sampleRate * duration),
          context.sampleRate,
        );
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const source = context.createBufferSource();
        const filter = context.createBiquadFilter();
        const gain = context.createGain();
        source.buffer = buffer;
        filter.type = "bandpass";
        filter.frequency.value = 1600;
        filter.Q.value = 0.9;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.027, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        source.connect(filter).connect(gain).connect(context.destination);
        source.onended = () => {
          source.disconnect();
          filter.disconnect();
          gain.disconnect();
        };
        source.start(now);
        source.stop(now + duration);
      } else {
        const notes = kind === "wake" ? [440, 659.25] : [660, 880];
        const duration = kind === "wake" ? 0.24 : 0.13;
        notes.forEach((frequency, index) => {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          const start = now + index * (kind === "wake" ? 0.045 : 0.025);
          oscillator.type = "sine";
          oscillator.frequency.value = frequency;
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(0.018, start + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
          oscillator.connect(gain).connect(context.destination);
          oscillator.onended = () => {
            oscillator.disconnect();
            gain.disconnect();
          };
          oscillator.start(start);
          oscillator.stop(start + duration);
        });
      }
    } catch {
      /* Interaction remains available when browser audio is unavailable. */
    }
  };
  const openComputerFolder = (id) => {
    computerFolderOpenedAt.current = performance.now();
    playDesktopSound("folder");
    setComputerFolder(id);
  };
  const flipDesignPage = (nextIndex, direction) => {
    const total = designWorks.length;
    if (!total || designBusy.current) return;
    const target = ((nextIndex % total) + total) % total;
    if (target === designIndex) return;
    designBusy.current = true;
    setDesignTurning(true);
    playPaperSound();
    setDesignFlip(direction);
    setDesignIndex(target);
  };
  useEffect(() => {
    if (focus !== "design" || travelling || page || menu || !active) return;
    const onKey = (event) => {
      if (document.querySelector("dialog[open]")) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        flipDesignPage(designIndex + 1, "next");
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        flipDesignPage(designIndex - 1, "prev");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focus, travelling, page, menu, active, designIndex, motion, bookSound]);
  useEffect(() => {
    if (!motion || page) {
      setEntered(true);
      if (focus === "lamp") setFocus("studio");
    }
  }, [motion, page, focus]);
  useEffect(() => {
    engine.current?.setLit?.(entered);
  }, [entered, ready]);
  const stepInfo = storySteps[step];
  const inStudio = room === "studio",
    wideView = inStudio ? "studio" : "overview",
    portalTarget = inStudio ? "overview" : "studio";
  const series = focus.startsWith("photo:")
    ? photoSeries.find((item) => item.id === focus.slice(6))
    : null;
  const current = series
    ? { ...stations.photography, object: "晾晒照片", title: series.title }
    : stations[focus];
  const near = Boolean(current && current.room === room);
  const speaking =
    active &&
    ready &&
    entered &&
    !near &&
    !travelling &&
    !page &&
    !menu &&
    guided &&
    !notice &&
    !speechDone;
  const guideTarget =
    entered && guided && !speaking && !notice && stepInfo
      ? stepInfo.room === room
        ? stepInfo.id
        : "portal"
      : null;

  useEffect(() => {
    let cancelled = false;
    import("./darkroom-scene")
      .then(({ makeDarkroom }) => {
        if (cancelled) return;
        engine.current = makeDarkroom(host.current, {
          initialRoom: initialRoom.current,
          initialView: focus,
          onLampPull: () => {
            setEntered(true);
            setFocus("studio");
          },
          onReady: () => setReady(true),
          onError: () => setFailed(true),
          onSelect: (value) => chooseRef.current?.(value),
          onPhotoState: (state) => {
            const wasDeveloped = canViewPhoto(photoAccess.current);
            photoAccess.current = state;
            setPhotoState(state);
            if (!wasDeveloped && canViewPhoto(state))
              photoDetailOpener.current?.("city");
          },
          onPhotoSound: (kind) => photoSoundPlayer.current?.(kind),
          onPhotoOpen: (id) => photoDetailOpener.current?.(id),
          onDesignOpen: (work) => projectOpener.current?.(work),
          onComputerScreenRect: (rect) => {
            const desktop = computerDesktop.current;
            if (!desktop) return;
            desktop.style.left = `${rect.left}px`;
            desktop.style.top = `${rect.top}px`;
            desktop.style.width = `${rect.width}px`;
            desktop.style.height = `${rect.height}px`;
            desktop.dataset.screenReady = String(rect.ready);
          },
          onDesignFlipChange: (busy) => {
            designBusy.current = busy;
            setDesignTurning(busy);
          },
          designWorks,
          onHover: setHover,
          onRoomChange: setRoom,
          onTransition: (busy) => setTravelling(busy),
          photoSeries,
          labels: labels.current,
        });
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      engine.current?.dispose();
      engine.current = null;
    };
  }, []);
  useEffect(() => {
    engine.current?.focus?.(focus);
  }, [focus, ready]);
  useEffect(() => {
    engine.current?.setStoryTarget?.(guideTarget);
  }, [guideTarget, ready]);
  useEffect(() => {
    engine.current?.setAllowedAreas?.([
      ...chapterOrder.filter((id) => canOpenVisit(id, completed)),
      "studio",
      ...(canEnterRoom("darkroom", completed) ? ["overview"] : []),
    ]);
  }, [completed, ready]);
  useEffect(() => {
    engine.current?.setMotion?.(motion);
  }, [motion, ready]);
  useEffect(() => {
    engine.current?.setInspection?.(Boolean(page || menu || !active));
    engine.current?.setPaused?.(Boolean(page || !active));
  }, [page, menu, active, ready]);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setMotion(!preference.matches);
    preference.addEventListener("change", change);
    return () => preference.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    setLine(0);
    setSpeechDone(false);
  }, [step, room]);
  const explainLocked = () => {
    setNotice(
      step === 0
        ? "我们先从桌上的【相框照片】开始吧。认识一下【陈雅静】，我再带你看看接下来的作品。"
        : `这部分我们稍后再看。先翻完【${visitPages[storySteps[step]?.id]?.title || "当前章节"}】，我们再继续这次参观。`,
    );
    setMenu(false);
    setGuided(true);
  };
  const canChoose = (value) => {
    if (!entered) return ["lamp", "lamp-pull", "studio"].includes(value);
    if (["studio", "overview"].includes(value))
      return canEnterRoom(
        value === "studio" ? "studio" : "darkroom",
        completed,
      );
    return canOpenVisit(
      value.startsWith("photo:") ? "photography" : value,
      completed,
    );
  };
  const choose = (value) => {
    if (travelling || blinking || !active) return;
    engine.current?.holdPointer?.(false);
    if (!entered) {
      if (value === "lamp" || value === "lamp-pull") setFocus("lamp");
      else if (value === "studio") setFocus("studio");
      return;
    }
    if (!canChoose(value)) {
      explainLocked();
      return;
    }
    if (value.startsWith("photo:")) {
      if (!canViewPhoto(photoAccess.current)) {
        setMenu(false);
        setNotice(
          "墙上的相纸还没有显影。请先在【显影台】倒入【DEV 显影液】，晃盘至【100%】，再用【FIX 定影液】完成定影，就能查看墙上的作品了。",
        );
        return;
      }
      setNotice(null);
      setMenu(false);
      openPhotoDetail(value.slice(6));
      return;
    }
    if (value === "photography") {
      setNotice(null);
      setMenu(false);
      setFocus("photography");
      return;
    }
    if (["design", "experiments", "records"].includes(value) && focus === value)
      return;
    if (value === "records") playRecordsSound("wake");
    if (value === "experiments") playDesktopSound("wake");
    if (value === focus && (stations[value] || value.startsWith("photo:"))) {
      triggerBlinkOpen(
        value.startsWith("photo:") ? "photography" : value,
        value.startsWith("photo:") ? value.slice(6) : null,
      );
      return;
    }
    setNotice(null);
    setFocus(value);
    setMenu(false);
    if (failed)
      setRoom(
        value === "overview" ||
          value === "photography" ||
          value.startsWith("photo:")
          ? "darkroom"
          : "studio",
      );
  };
  chooseRef.current = choose;
  const enterPage = (id) => {
    if (!visitPages[id]) return;
    if (!canOpenVisit(id, completed)) {
      explainLocked();
      return;
    }
    setNotice(null);
    setMenu(false);
    setPage(id);
    window.location.hash = `visit/${id}`;
  };
  const triggerBlinkOpen = (id, photoSeriesId = null) => {
    if (travelling || blinking || !active || !entered || !visitPages[id])
      return;
    if (!canOpenVisit(id, completed)) {
      explainLocked();
      return;
    }
    blinkTimers.current.forEach(clearTimeout);
    blinkTimers.current = [];
    if (!motion) {
      setInitialPhotoSeries(photoSeriesId);
      enterPage(id);
      return;
    }
    setBlinking(true);
    blinkTimers.current = [
      setTimeout(() => {
        setInitialPhotoSeries(photoSeriesId);
        enterPage(id);
      }, 320),
      setTimeout(() => {
        setBlinking(false);
        blinkTimers.current = [];
      }, 720),
    ];
  };
  useEffect(() => {
    const sync = () => {
      const next = readPage();
      if (next && !canOpenVisit(next, completed)) {
        const previous =
          pageRef.current && canOpenVisit(pageRef.current, completed)
            ? pageRef.current
            : null;
        setPage(previous);
        if (!previous) setFocus(room === "studio" ? "studio" : "overview");
        explainLocked();
        history.replaceState(
          null,
          "",
          previous ? `#visit/${previous}` : "#home",
        );
        window.dispatchEvent(new HashChangeEvent("hashchange"));
        return;
      }
      if (!next && pageRef.current) {
        const returnRoom = visitPages[pageRef.current].room;
        setFocus(returnRoom === "studio" ? "studio" : "overview");
      }
      setPage(next);
      setMenu(false);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [completed, room]);
  const returnToRoom = (finish = false) => {
    setNotice(null);
    const active = pageRef.current;
    if (!active) {
      choose(wideView);
      return;
    }
    const returnRoom = visitPages[active].room;
    if (finish) {
      setCompleted((previous) => completeVisit(active, previous));
    }
    setFocus(returnRoom === "studio" ? "studio" : "overview");
    setPage(null);
    setLine(0);
    setSpeechDone(false);
    window.location.hash = "home";
  };
  useEffect(() => {
    const escape = (event) => {
      if (
        !entered ||
        event.key !== "Escape" ||
        document.querySelector("dialog[open]") ||
        (window.location.hash &&
          window.location.hash !== "#home" &&
          !window.location.hash.startsWith("#visit/"))
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      if (focus === "experiments" && computerFolder) {
        setComputerFolder(null);
        return;
      }
      if (notice) setNotice(null);
      else if (pageRef.current) returnToRoom(false);
      else if (menu) setMenu(false);
      else if (photoChoice) setPhotoChoice(false);
      else if (!travelling) setFocus(room === "studio" ? "studio" : "overview");
    };
    window.addEventListener("keydown", escape, true);
    return () => window.removeEventListener("keydown", escape, true);
  }, [
    room,
    menu,
    travelling,
    notice,
    entered,
    focus,
    computerFolder,
    photoChoice,
  ]);
  const restart = () => {
    openedPhotoProject.current = null;
    setPhotoViewed(false);
    setPhotoChoice(false);
    setCompleted([]);
    setNotice(null);
    setGuided(true);
    setMenu(false);
    setLine(0);
    setSpeechDone(false);
    choose("studio");
  };

  const updateEdgeCursor = (event) => {
    const target = event.currentTarget;
    if (
      event.pointerType !== "mouse" ||
      !entered ||
      near ||
      page ||
      menu ||
      travelling ||
      !canChoose(portalTarget)
    ) {
      delete target.dataset.pointerEdge;
      return;
    }
    const bounds = target.getBoundingClientRect();
    const edgeWidth = Math.max(80, Math.min(120, bounds.width * 0.075));
    const x = event.clientX - bounds.left;
    const direction =
      x <= edgeWidth ? "left" : x >= bounds.width - edgeWidth ? "right" : null;
    if (direction) target.dataset.pointerEdge = direction;
    else delete target.dataset.pointerEdge;
  };
  const moveDialoguePointer = (event) => {
    updateEdgeCursor(event);
    if (event.pointerType === "mouse")
      engine.current?.lookAround?.(event.clientX, event.clientY);
  };
  const leaveDialoguePointer = (event) => {
    if (event?.currentTarget) delete event.currentTarget.dataset.pointerEdge;
    engine.current?.restPointer?.();
  };

  return (
    <>
      <section
        className="darkroom"
        id="home"
        aria-hidden={Boolean(page || speaking || notice)}
        inert={page || speaking || notice ? true : undefined}
        aria-labelledby="hero-title"
        data-room={room}
        data-motion={motion}
        data-focus={focus}
        data-travelling={travelling}
        data-story-step={step}
        data-guided={guided}
        data-speaking={Boolean(speaking || notice)}
        onPointerMove={moveDialoguePointer}
        onPointerLeave={leaveDialoguePointer}
      >
        <div className="darkroom-canvas" ref={host} />
        <div className="darkroom-vignette" aria-hidden="true" />
        <header className="darkroom-intro">
          <p>YAJING CHEN / {inStudio ? "01" : "02"}</p>
          <h1 id="hero-title">{inStudio ? "书房" : "摄影暗房"}</h1>
          <span>{inStudio ? "欢迎来做客" : "摄影档案 · 安全灯"}</span>
        </header>

        {(menu || failed) && (
          <div
            className="darkroom-region-menu"
            role="group"
            aria-label="当前房间区域"
          >
            {Object.entries(stations)
              .filter(([, station]) => station.room === room)
              .map(([id, station]) => (
                <button
                  key={id}
                  className={
                    !canOpenVisit(id, completed) ? "visit-locked-item" : ""
                  }
                  onClick={() => choose(id)}
                >
                  <span>
                    {completed.includes(id)
                      ? "✓"
                      : canOpenVisit(id, completed)
                        ? "·"
                        : "◇"}
                  </span>
                  {station.object}
                  <small>
                    {canOpenVisit(id, completed)
                      ? `${station.title} ↗`
                      : "完成前序章节后解锁"}
                  </small>
                </button>
              ))}
            <button onClick={() => choose(portalTarget)}>
              <span>→</span>
              {inStudio ? "前往暗房" : "返回书房"}
              <small>穿过遮光门</small>
            </button>
            <button onClick={restart}>
              <span>↶</span>重新开始参观<small>从认识陈雅静开始</small>
            </button>
          </div>
        )}
        {!ready && !failed && (
          <div className="darkroom-loading" role="status">
            <span />
            正在打开书房…
          </div>
        )}
        {ready && !failed && !entered && !page && (
          <>
            <div className="darkroom-lamp-hint" aria-hidden="true">
              {focus === "lamp"
                ? "↓ 按住灯绳往下拉，点亮书房"
                : "点击微光处的台灯，靠近看看"}
            </div>
            {focus === "lamp" && (
              <button
                className="room-return-overview"
                onClick={() => choose("studio")}
                disabled={travelling}
              >
                ↶ 返回全景
              </button>
            )}
          </>
        )}
        {failed && (
          <div className="darkroom-fallback" role="status">
            <p>当前设备无法显示三维场景。</p>
            <p>可以通过探索区域浏览内容。</p>
          </div>
        )}
        {near && !travelling && !page && focus === "photography" && (
          <section className="darkroom-dev-hud" aria-label="暗房显影台">
            <header className="darkroom-dev-top">
              <div
                className="darkroom-dev-instruction"
                role="status"
                aria-live="polite"
              >
                <span>
                  {photoState.stage === "fixed"
                    ? "摄影档案已解锁"
                    : `显影步骤 ${["latent", "pour-dev"].includes(photoState.stage) ? "01" : ["agitating"].includes(photoState.stage) ? "02" : "03"} / 03`}
                </span>
                <p>{photoInstructions[photoState.stage]}</p>
              </div>
              <nav aria-label="显影台操作">
                <div className="hud-pill-group">
                  <button
                    aria-pressed={photoSound}
                    onClick={() => setPhotoSound(!photoSound)}
                  >
                    音效 {photoSound ? "开" : "关"}
                  </button>
                  <button onClick={() => choose("overview")}>
                    ↶ 返回暗房全景
                  </button>
                </div>
                {photoViewed && !completed.includes("photography") && (
                  <button
                    className="photo-next-link"
                    onClick={nextAfterPhotography}
                  >
                    前往下一站（内容策划） →
                  </button>
                )}
              </nav>
            </header>
            {!photoDeveloped && (
              <footer className="darkroom-dev-bottom">
                <div className="darkroom-dev-actions">
                  <button
                    disabled={photoState.stage !== "latent"}
                    data-current={photoState.stage === "latent"}
                    onClick={() => engine.current?.pourPhotoChemical?.("dev")}
                  >
                    DEV · 倒入显影液
                  </button>
                  <button
                    disabled={!canAgitatePhoto(photoState)}
                    data-current={canAgitatePhoto(photoState)}
                    onClick={() => engine.current?.tapPhotoTray?.()}
                  >
                    点击晃盘 · {photoState.progress}%
                  </button>
                  <button
                    disabled={photoState.stage !== "ready-fix"}
                    data-current={photoState.stage === "ready-fix"}
                    onClick={() => engine.current?.pourPhotoChemical?.("fix")}
                  >
                    FIX · 定影锁影
                  </button>
                </div>
              </footer>
            )}
          </section>
        )}
        {near && !travelling && !page && focus === "records" && (
          <section
            className="records-studio-hud"
            data-motion={motion}
            aria-label="内容策划双栏工作台"
          >
            <header className="records-studio-bar">
              <h2>Niiio · 内容策划与账号运营</h2>
              <nav aria-label="内容策划操作">
                <button
                  aria-pressed={recordsSound}
                  onClick={() => setRecordsSound(!recordsSound)}
                >
                  音效 {recordsSound ? "开" : "关"}
                </button>
                <button onClick={() => choose("studio")}>↶ 返回书房全景</button>
                <button
                  className="visit-complete-cta"
                  onClick={() => {
                    setCompleted((previous) =>
                      completeVisit("records", previous),
                    );
                    setLine(0);
                    setSpeechDone(false);
                    choose("studio");
                  }}
                >
                  完成内容策划浏览 ✓
                </button>
              </nav>
            </header>
            <div className="records-studio-columns">
              <div className="records-preview-column">
                <div
                  className="records-phone"
                  aria-label="手机预览"
                  data-motion={motion}
                  onKeyDown={(event) => {
                    if (
                      [
                        "ArrowLeft",
                        "ArrowRight",
                        "ArrowUp",
                        "ArrowDown",
                      ].includes(event.key)
                    ) {
                      event.preventDefault();
                      selectRecordsCase(
                        recordsIndex +
                          (["ArrowRight", "ArrowDown"].includes(event.key)
                            ? 1
                            : -1),
                      );
                    }
                  }}
                >
                  <div className="records-phone-status">
                    <i aria-hidden="true" />
                    <span aria-live="polite">
                      {String(recordsIndex + 1).padStart(2, "0")} / 05 ·{" "}
                      {recordsCase.label}
                    </span>
                  </div>
                  <div
                    className={`records-phone-screen ${recordsSwiping ? "is-dragging" : ""}`}
                    ref={recordsScreen}
                    role="group"
                    tabIndex={0}
                    aria-label="手机屏幕，左右拖动或按左右方向键切换案例"
                    aria-describedby="records-screen-source records-swipe-instruction"
                    onPointerDown={startRecordsDrag}
                    onPointerMove={moveRecordsDrag}
                    onPointerUp={(event) => finishRecordsDrag(event)}
                    onPointerCancel={(event) => finishRecordsDrag(event, true)}
                    onLostPointerCapture={resetRecordsDrag}
                  >
                    <div className="records-phone-slide" ref={recordsSlide}>
                      <svg
                        key={recordsCase.image}
                        viewBox={recordsCase.screen.viewBox}
                        preserveAspectRatio="xMidYMid meet"
                        role="img"
                        aria-label={recordsCase.caption}
                      >
                        <defs>
                          <clipPath id="records-source-crop">
                            <rect
                              x={Number(
                                recordsCase.screen.viewBox.split(" ")[0],
                              )}
                              y={Number(
                                recordsCase.screen.viewBox.split(" ")[1],
                              )}
                              width={Number(
                                recordsCase.screen.viewBox.split(" ")[2],
                              )}
                              height={Number(
                                recordsCase.screen.viewBox.split(" ")[3],
                              )}
                            />
                          </clipPath>
                        </defs>
                        <image
                          clipPath="url(#records-source-crop)"
                          href={computerAsset(recordsCase.image)}
                          width={recordsCase.screen.width}
                          height={recordsCase.screen.height}
                        />
                      </svg>
                    </div>
                  </div>
                  <div className="records-phone-overlay">
                    <div
                      className="records-phone-dots"
                      role="group"
                      aria-label="手机案例切换"
                    >
                      {recordsCases.map((item, index) => (
                        <button
                          key={item.label}
                          id={`records-case-${index}`}
                          aria-label={`查看${item.label}`}
                          aria-pressed={recordsIndex === index}
                          aria-controls="records-case-panel"
                          onClick={() => selectRecordsCase(index)}
                        >
                          <span aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                    <p
                      className="records-phone-metric"
                      aria-live="polite"
                      title={recordsCase.data}
                    >
                      {
                        [
                          "6.2 万+ 获赞 · 最高播放 31 万",
                          "9.7 万+ 播放 · 4.9% 点赞率",
                          "678 赞 · 10 评论 · 18 收藏",
                          "9.7 万 / 1.0 万 · 播放快照",
                          "709 赞 · 4 评论 · 14 收藏",
                        ][recordsIndex]
                      }
                    </p>
                  </div>
                  <div className="records-phone-bottom">
                    <i aria-hidden="true" />
                  </div>
                </div>
                <p
                  className="records-swipe-hint"
                  id="records-swipe-instruction"
                >
                  ← 左右滑动切换 →
                </p>
                <p className="sr-only" id="records-screen-source">
                  {recordsCase.data}。{recordsCase.source}
                </p>
                <a
                  className="records-original-link"
                  href={niioWork.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  抖音原主页 ↗
                </a>
              </div>
              <section
                className="records-breakdown"
                key={recordsIndex}
                id="records-case-panel"
                role="region"
                aria-labelledby={`records-case-${recordsIndex}`}
                tabIndex={0}
              >
                <p className="records-kicker">
                  CONTENT NOTES / {String(recordsIndex + 1).padStart(2, "0")}
                </p>
                <h3>{recordsCase.title}</h3>
                <div className="records-note-grid" key={recordsIndex}>
                  {recordsCase.notes.map((note, index) => (
                    <article key={recordsNoteTitles[index]}>
                      <h4>
                        <span>0{index + 1}</span>
                        {recordsNoteTitles[index]}
                      </h4>
                      <p>{note}</p>
                    </article>
                  ))}
                </div>
                <div className="records-course-controls">
                  <button
                    aria-expanded={recordsCourse}
                    aria-controls="records-course-detail"
                    onClick={() => {
                      setRecordsCourse(!recordsCourse);
                      playRecordsSound("tap");
                    }}
                  >
                    {recordsCourse ? "收起完整策划说明 −" : "完整策划说明 ＋"}
                  </button>
                  <button
                    onClick={() => {
                      playRecordsSound("tap");
                      projectOpener.current?.(niioWork);
                    }}
                  >
                    打开完整详情页 ↗
                  </button>
                </div>
                {recordsCourse && (
                  <section
                    className="records-course-detail"
                    id="records-course-detail"
                  >
                    <h4>作品说明</h4>
                    <p>{niioWork.intro}</p>
                    {Object.entries(niioWork.process).map(
                      ([key, text], index) => (
                        <article key={key}>
                          <h4>
                            {
                              [
                                "平台受众与情绪洞察",
                                "选题规划与视觉基调",
                                "拍摄剪辑与发布逻辑",
                                "关键指标与复盘记录",
                              ][index]
                            }
                          </h4>
                          <p>{text}</p>
                        </article>
                      ),
                    )}
                  </section>
                )}
              </section>
            </div>
          </section>
        )}
        {near && !travelling && !page && focus === "design" && (
          <div
            className="design-book-hud"
            role="region"
            aria-label="3D设计作品册"
          >
            <div className="design-book-top">
              <div
                className="design-book-categories"
                role="tablist"
                aria-label="设计作品类别"
              >
                {designCategoryOrder.map((category) => {
                  const first = designWorks.findIndex(
                    (work) => work.designCategory === category,
                  );
                  return first < 0 ? null : (
                    <button
                      key={category}
                      role="tab"
                      aria-selected={
                        designWorks[designIndex]?.designCategory === category
                      }
                      disabled={designTurning}
                      onClick={() =>
                        flipDesignPage(
                          first,
                          first >= designIndex ? "next" : "prev",
                        )
                      }
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
              <button
                className="design-book-back"
                onClick={() => choose(wideView)}
              >
                ↶ 返回全景
              </button>
            </div>
            <button
              className="design-book-arrow design-book-prev"
              aria-label="上一页作品"
              disabled={designTurning}
              onClick={() => flipDesignPage(designIndex - 1, "prev")}
            >
              ‹
            </button>
            <button
              className="design-book-arrow design-book-next"
              aria-label="下一页作品"
              disabled={designTurning}
              onClick={() => flipDesignPage(designIndex + 1, "next")}
            >
              ›
            </button>
            <div className="design-book-bottom">
              <p
                className={`design-book-image-hint ${hover === "design-image" ? "is-visible" : ""}`}
              >
                点击图片查看作品详情与设计过程 ↗
              </p>
              <p className="design-book-current" role="status">
                {designWorks[designIndex]?.designCategory} /{" "}
                {designWorks[designIndex]?.title}
              </p>
              <div className="design-book-controls">
                <span className="design-book-pager">
                  {String(designIndex + 1).padStart(2, "0")} /{" "}
                  {String(designWorks.length).padStart(2, "0")}
                </span>
                <button
                  className="design-book-sound"
                  aria-pressed={bookSound}
                  onClick={() => setBookSound(!bookSound)}
                >
                  音效 {bookSound ? "开" : "关"}
                </button>
                <button
                  className="design-book-complete visit-complete-cta"
                  disabled={designTurning}
                  onClick={() => {
                    setCompleted((previous) =>
                      completeVisit("design", previous),
                    );
                    setLine(0);
                    setSpeechDone(false);
                    choose(wideView);
                  }}
                >
                  完成设计册阅读 ✓
                </button>
              </div>
            </div>
          </div>
        )}
        {near && !travelling && !page && focus === "experiments" && (
          <div
            className="computer-desktop-hud"
            ref={computerDesktop}
            role="region"
            aria-label="互动与影像电脑桌面"
          >
            <header className="computer-statusbar">
              <div className="computer-os-name">
                <strong>YAJING OS</strong>
                <span>/ 互动与影像工作站</span>
              </div>
              <div className="computer-status-actions">
                <button
                  aria-pressed={desktopSound}
                  onClick={() => setDesktopSound(!desktopSound)}
                >
                  音效 {desktopSound ? "开" : "关"}
                </button>
                <button onClick={() => choose(wideView)}>↶ 返回书房全景</button>
                <button
                  className="computer-complete-cta"
                  onClick={() => {
                    setCompleted((previous) =>
                      completeVisit("experiments", previous),
                    );
                    setLine(0);
                    setSpeechDone(false);
                    choose(wideView);
                  }}
                >
                  完成互动与影像浏览 ✓
                </button>
              </div>
            </header>
            <div className="computer-desktop-body">
              <div className="computer-folder-icons" aria-label="桌面文件夹">
                {computerFolders.map((folder) => (
                  <button
                    className="computer-folder-icon"
                    key={folder.id}
                    onClick={() => openComputerFolder(folder.id)}
                    aria-label={`打开文件夹：${folder.title}`}
                  >
                    <svg viewBox="0 0 64 50" aria-hidden="true">
                      <path d="M4 10V5h22l6 7h28v33H4Z" fill="#a5b287" />
                      <path d="M3 16h58l-4 30H7Z" fill="#d5dcb4" />
                      <path
                        d="M10 22h42"
                        stroke="#f5f1d1"
                        strokeWidth="1.5"
                        opacity=".6"
                      />
                    </svg>
                    <strong>{folder.title}</strong>
                    <span>{folder.subtitle}</span>
                  </button>
                ))}
              </div>
              {openedComputerFolder && (
                <section
                  className="computer-folder-window"
                  aria-label={`${openedComputerFolder.title}文件夹`}
                >
                  <header className="computer-window-title">
                    <h2>{openedComputerFolder.title}</h2>
                    <button
                      aria-label="关闭文件夹"
                      onClick={() => setComputerFolder(null)}
                    >
                      ×
                    </button>
                  </header>
                  <nav className="computer-window-tabs" aria-label="工作站分类">
                    {computerFolders.map((folder) => (
                      <button
                        key={folder.id}
                        aria-pressed={computerFolder === folder.id}
                        onClick={() => openComputerFolder(folder.id)}
                      >
                        {folder.title}
                      </button>
                    ))}
                  </nav>
                  <div className="computer-window-files">
                    {openedComputerFolder.files.map((file) => {
                      const work = projects.find(
                        (project) => project.id === file.id,
                      );
                      if (!work) return null;
                      return (
                        <button
                          className="computer-file-card"
                          key={work.id}
                          aria-label={`打开作品详情：${work.title}`}
                          onClick={(event) => {
                            // A folder double-click must not activate a newly appearing file beneath it.
                            if (
                              event.detail > 1 ||
                              (event.detail > 0 &&
                                performance.now() -
                                  computerFolderOpenedAt.current <
                                  350)
                            )
                              return;
                            playDesktopSound("confirm");
                            projectOpener.current?.(work);
                          }}
                        >
                          <img
                            src={computerAsset(work.image)}
                            alt={work.title}
                            decoding="async"
                          />
                          <span className="computer-file-media">
                            {file.media}
                          </span>
                          <strong>{work.title}</strong>
                          <span className="computer-file-subtitle">
                            {work.subtitle}
                          </span>
                          <span className="computer-file-link">
                            {work.link
                              ? "详情内可打开在线成品 ↗"
                              : "查看作品记录 ↗"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
            <footer className="computer-desktop-footer">
              <span>3 个文件夹 · 6 件作品</span>
              <span>YAJING CHEN / PERSONAL STUDIO</span>
            </footer>
          </div>
        )}
        {near &&
          !travelling &&
          !page &&
          !["design", "experiments", "photography", "records"].includes(
            focus,
          ) && (
            <>
              <button
                className="room-return-overview"
                onClick={() => choose(wideView)}
              >
                ↶ 返回全景
              </button>
              <aside className="darkroom-inspector" key={focus}>
                <p className="eyebrow">{current.object}</p>
                <h2>{current.title}</h2>
                <p>{current.text}</p>
                <p className="darkroom-reclick-hint">
                  <small>再次点击该物品即可进入</small>
                </p>
              </aside>
            </>
          )}
        {ready &&
          entered &&
          !page &&
          !menu &&
          !["design", "experiments", "photography", "records"].includes(
            focus,
          ) && (
            <button
              className={`room-edge room-edge-${inStudio ? "left" : "right"} ${!canChoose(portalTarget) ? "visit-locked-edge" : ""}`}
              aria-label={inStudio ? "从左侧进入摄影暗房" : "从右侧返回书房"}
              onClick={() => choose(portalTarget)}
              disabled={travelling}
            >
              <span className="room-edge-arrow" aria-hidden="true">
                {inStudio ? "‹" : "›"}
              </span>
              <span className="room-edge-caption">
                <strong>{inStudio ? "摄影暗房" : "书房"}</strong>
                <small>
                  {canChoose(portalTarget) ? "点击进入" : "稍后解锁"}
                </small>
              </span>
            </button>
          )}
        {travelling && entered && (
          <div className="room-travel-status" role="status">
            <span />
            {focus === "studio" && completed.length === 0
              ? "正在走进书房…"
              : "正在穿过遮光门…"}
          </div>
        )}
        {active &&
          entered &&
          room === "darkroom" &&
          photoViewed &&
          !completed.includes("photography") &&
          !openProjectId &&
          !page &&
          !travelling &&
          !menu &&
          !notice &&
          !speaking && (
            <div
              className={`photo-visit-choices ${photoChoice ? "is-expanded" : "is-compact"}`}
              aria-label="摄影作品浏览选择"
            >
              {photoChoice && (
                <>
                  <p>墙上的照片都已显影，可以继续挑选，也可以前往下一站。</p>
                  <div className="photo-visit-options">
                    <button onClick={() => setPhotoChoice(false)}>
                      继续看其他摄影作品
                    </button>
                    <button
                      className="photo-next-link"
                      onClick={nextAfterPhotography}
                    >
                      前往下一站（内容策划） →
                    </button>
                  </div>
                </>
              )}
              {!photoChoice && focus !== "photography" && (
                <button
                  className="photo-next-link"
                  onClick={nextAfterPhotography}
                >
                  前往下一站（内容策划） →
                </button>
              )}
            </div>
          )}
        <div className="darkroom-help">
          <div>
            <button
              className="room-route-button"
              onClick={() => choose(portalTarget)}
              disabled={travelling}
            >
              {inStudio ? "← 摄影暗房" : "返回书房 →"}
            </button>
            <button
              onClick={() => setMotion(!motion)}
              aria-pressed={motion}
              disabled={travelling}
            >
              {motion ? "动效 开" : "动效 关"}
            </button>
          </div>
        </div>
      </section>
      {active && !page && (
        <nav className="darkroom-navigation" aria-label="空间菜单">
          {entered && !notice && (
            <button
              onClick={() => {
                setSpeechDone(true);
                setNotice(null);
                setMenu((previous) => !previous);
              }}
              aria-expanded={menu}
              disabled={travelling}
            >
              探索区域 {menu ? "−" : "+"}
            </button>
          )}
          {entered && !speaking && !notice && finished && (
            <button
              onClick={() => {
                setGuided(!guided);
                setLine(0);
                choose(wideView);
              }}
            >
              {guided ? "自由探索" : "继续导览"}
            </button>
          )}
          <a href="#flat-overview">平面速览 ↗</a>
        </nav>
      )}
      {speaking && (
        <VisitStory
          key={`${step}-${room}`}
          stepIndex={step}
          lineIndex={line}
          room={room}
          motion={motion}
          onContinue={() => setLine((previous) => previous + 1)}
          onFinish={() => setSpeechDone(true)}
          onExplore={() => {
            setSpeechDone(true);
            setGuided(false);
          }}
          onPointerMove={moveDialoguePointer}
          onPointerLeave={leaveDialoguePointer}
        />
      )}
      {speaking &&
        stepInfo &&
        stepInfo.room !== room &&
        canChoose(portalTarget) && (
          <button
            className={`room-edge room-edge-dialogue room-edge-${inStudio ? "left" : "right"}`}
            aria-label={inStudio ? "从左侧进入摄影暗房" : "从右侧返回书房"}
            onPointerMove={moveDialoguePointer}
            onPointerLeave={leaveDialoguePointer}
            onClick={() => {
              setLine(0);
              choose(portalTarget);
            }}
            disabled={travelling}
          >
            <span className="room-edge-arrow" aria-hidden="true">
              {inStudio ? "‹" : "›"}
            </span>
            <span className="room-edge-caption">
              <strong>{inStudio ? "摄影暗房" : "书房"}</strong>
              <small>点击进入</small>
            </span>
          </button>
        )}
      {active && notice && entered && (
        <VisitGate
          text={notice}
          onDismiss={() => setNotice(null)}
          onPointerMove={moveDialoguePointer}
          onPointerLeave={leaveDialoguePointer}
        />
      )}
      {page && (
        <VisitPage
          key={page}
          page={page}
          motion={motion}
          onReturn={() => returnToRoom(false)}
          onComplete={() => returnToRoom(true)}
          onOpenProject={onOpenProject}
          canOpenChapter={(id) => canOpenVisit(id, completed)}
          initialPhotoSeries={initialPhotoSeries}
        />
      )}
      {blinking && (
        <div className="eyelid-transition" aria-hidden="true">
          <div className="eyelid-top" />
          <div className="eyelid-bottom" />
        </div>
      )}
    </>
  );
}
