import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { experiences, profile, projects, strengths } from "./content";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/manrope/index.css";
import "./styles.css";
import Darkroom from "./Darkroom";
import AnimatedContent from "./AnimatedContent";
import FlexCarousel from "./FlexCarousel";
import CountUp from "./CountUp";
import TiltedCard from "./TiltedCard";
import SpotlightCard from "./SpotlightCard";
import TechText from "./TechText";
import MagicBento from "./MagicBento";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const asset = (name) =>
  name.includes(".")
    ? `/assets/${name}`
    : `/assets/${name}.${name.startsWith("game-") ? "jpg" : name.endsWith("-cutout") ? "png" : "webp"}`;

function Icon({ name, ...props }) {
  const paths = {
    camera: (
      <>
        <path d="M4 7h4l2-3h4l2 3h4v13H4z" />
        <circle cx="12" cy="13" r="4" />
      </>
    ),
    frame: (
      <>
        <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
        <path d="m8 16 8-8M8 8h8v8" />
      </>
    ),
    spark: (
      <>
        <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z" />
      </>
    ),
    chart: (
      <>
        <path d="M4 4v16h16M8 15v-4M13 15V7M18 15v-6" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    copy: (
      <>
        <rect x="8" y="8" width="12" height="12" rx="2" />
        <path d="M15 4H6a2 2 0 0 0-2 2v9" />
      </>
    ),
    pause: (
      <>
        <path d="M9 5v14M15 5v14" />
      </>
    ),
    play: <path d="m8 5 11 7-11 7z" />,
    menu: <path d="M4 8h16M4 16h16" />,
    pin: (
      <>
        <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z" />
        <circle cx="12" cy="10" r="2" />
      </>
    ),
  };
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}

function SectionHeading({ id, label, title, children }) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow">{label}</p>
        <h2 id={id}>{title}</h2>
      </div>
      {children && <div className="section-description">{children}</div>}
    </div>
  );
}

function ProjectDialog({ project, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    const root = dialog.current;
    if (!root) return;
    const elements = root.querySelectorAll(
      ".project-process-grid article, .project-notes li, .dialog-gallery figure",
    );
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const motionOff =
      document.querySelector('.darkroom[data-motion="false"]') !== null;
    root.dataset.motion = String(!motionOff);
    if (reduced || motionOff || typeof IntersectionObserver === "undefined") {
      elements.forEach((element) => element.classList.add("is-revealed"));
      return;
    }
    root.classList.add("has-scroll-reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) {
            target.classList.add("is-revealed");
            observer.unobserve(target);
          }
        });
      },
      { root, threshold: 0.08, rootMargin: "0px 0px -3% 0px" },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [project.id]);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className={`project-dialog detail-${project.id}`}
      aria-labelledby="project-dialog-title"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        className="dialog-close icon-button"
        onClick={onClose}
        aria-label="关闭作品详情"
      >
        <Icon name="close" />
      </button>
      <div className="dialog-header">
        <p className="eyebrow">
          {project.designCategory
            ? `${project.category} · ${project.designCategory}`
            : project.category}{" "}
          / {project.english}
        </p>
        <h2 id="project-dialog-title">{project.title}</h2>
        <div className="dialog-summary-block">
          <span className="dialog-summary-label">作品说明</span>
          <p className="dialog-intro">{project.intro}</p>
        </div>
        <dl className="project-facts">
          <div>
            <dt>项目 / 时间</dt>
            <dd>{project.year}</dd>
          </div>
          <div>
            <dt>实践内容</dt>
            <dd>{project.role}</dd>
          </div>
          <div>
            <dt>制作方式</dt>
            <dd>{project.tools}</dd>
          </div>
        </dl>
        {project.link && (
          <a
            className="button light"
            href={project.link}
            target="_blank"
            rel="noreferrer"
          >
            {project.linkLabel}
          </a>
        )}
      </div>
      {project.sourcePages && (
        <p className="source-pages">
          原作品集 · 第 {project.sourcePages.join("、")} 页
        </p>
      )}
      {project.process && (
        <section className="project-process" aria-label="设计过程与课程说明">
          <h3>设计过程</h3>
          <div className="project-process-grid">
            {project.process.insight && (
              <article>
                <h4>用户与受众洞察</h4>
                <p>{project.process.insight}</p>
              </article>
            )}
            {project.process.sketch && (
              <article>
                <h4>草图与构思</h4>
                <p>{project.process.sketch}</p>
              </article>
            )}
            {project.process.logic && (
              <article>
                <h4>阅读与交互逻辑</h4>
                <p>{project.process.logic}</p>
              </article>
            )}
            {project.process.parameters && (
              <article>
                <h4>关键参数与调试记录</h4>
                <p>{project.process.parameters}</p>
              </article>
            )}
          </div>
        </section>
      )}
      {project.details && (
        <div className="project-notes">
          <h3>{project.detailsTitle || "创作思路"}</h3>
          <ul>
            {project.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        </div>
      )}
      <div
        className={`dialog-gallery${project.id === "logos" ? " logo-gallery" : ""}`}
      >
        {project.gallery.map((photo, index) => (
          <React.Fragment key={photo.image}>
            {(index === 0 ||
              (photo.section || "作品展示") !==
                (project.gallery[index - 1].section || "作品展示")) && (
              <h3 className="gallery-section-heading">
                {photo.section || "作品展示"}
              </h3>
            )}
            <figure
              key={photo.image}
              className={
                photo.image.endsWith("-cutout")
                  ? "cutout-figure"
                  : photo.image === "poster"
                    ? "poster-figure"
                    : undefined
              }
            >
              <a
                href={asset(photo.image)}
                target="_blank"
                rel="noreferrer"
                aria-label={`查看大图：${photo.caption}`}
              >
                <img
                  src={asset(photo.image)}
                  alt={photo.caption}
                  loading="lazy"
                />
              </a>
              <figcaption>{photo.caption}</figcaption>
            </figure>
          </React.Fragment>
        ))}
      </div>
      <div className="dialog-end">
        <span>感谢观看。</span>
        <button className="text-button" onClick={onClose}>
          回到作品列表
        </button>
      </div>
    </dialog>
  );
}

function ProjectCard({ project, onOpen }) {
  return (
    <button
      className={`project-card project-${project.id}`}
      data-category={project.category}
      onClick={() => onOpen(project)}
      aria-label={`查看作品：${project.title}`}
    >
      <div className="project-image">
        {["设计", "3D"].includes(project.category) ? (
          <TiltedCard
            imageSrc={asset(project.image)}
            altText={project.subtitle}
            containerWidth="100%"
            containerHeight="100%"
            imageWidth="100%"
            imageHeight="100%"
            radius={6}
            rotateAmplitude={9}
            scaleOnHover={1.03}
            perspective={900}
            smoothness={0.65}
            glare={0.32}
            glareColor="#e6e6d6"
            shadow={0.45}
            parallax={0.8}
            showTooltip={false}
            intro={false}
            gyroscope={false}
            className="project-tilted-card"
          />
        ) : (
          <img
            src={asset(project.image)}
            alt={project.subtitle}
            loading="lazy"
          />
        )}
        <span className="image-category">
          {project.category} / {project.year}
        </span>
        <span className="project-open">
          <Icon name="plus" />
          <span>查看项目</span>
        </span>
      </div>
      <div className="project-caption">
        <div>
          <p className="project-english">{project.english}</p>
          <h4>{project.title}</h4>
          <p>{project.subtitle}</p>
        </div>
        <span className="project-category">{project.category}</span>
      </div>
      <div className="flat-project-meta">
        <span>{project.tags?.[0] || project.category}</span>
        {project.process && <span className="process-marker">含设计过程</span>}
      </div>
    </button>
  );
}

const designFilters = [
  "全部",
  "品牌视觉",
  "包装设计",
  "标志设计",
  "宣传海报",
  "三维设计",
];
const flatWorkGroups = [
  {
    key: "photography",
    number: "01",
    title: "摄影档案",
    english: "PHOTOGRAPHY ARCHIVE",
    categories: ["摄影"],
    cover: "green",
    summary: "6 个系列 · 自然 / 城市 / 人物 / 纪实",
    description:
      "从自然光影到城市、人像与现场纪实，六组摄影记录不同的观看距离。",
  },
  {
    key: "design",
    number: "02",
    title: "设计与三维",
    english: "DESIGN & THREE DIMENSIONS",
    categories: ["设计", "3D"],
    cover: "brand",
    summary: "10 个项目 · 品牌 / 包装 / 标志 / 海报 / 3D",
    description:
      "与书房的设计作品册同源，从品牌视觉到立体造型，呈现想法如何成形。",
  },
  {
    key: "experiments",
    number: "03",
    title: "互动与影像",
    english: "INTERACTIVE & MOVING IMAGE",
    categories: ["互动", "影像"],
    cover: "game",
    summary: "6 个项目 · 3D 网页游戏 / H5 / 短片 / AE 动效",
    description:
      "以游戏、H5、短片与动效，将观看延伸为参与，探索技术与叙事的连接。",
  },
  {
    key: "records",
    number: "04",
    title: "内容策划",
    english: "CONTENT PLANNING",
    categories: ["运营"],
    cover: "niio",
    summary: "Niiio · 账号定位与爆款数据复盘",
    description: "从个人影像表达走向持续运营，回看选题、制作、发布与平台反馈。",
  },
].map((group) => ({
  ...group,
  projects: projects.filter((work) => group.categories.includes(work.category)),
}));
const gameWork = projects.find((work) => work.id === "game");
const niioWork = projects.find((work) => work.id === "niio");
function FeaturedGame({ onOpen }) {
  return (
    <article className="flat-feature flat-game-feature">
      <button
        className="flat-feature-image"
        onClick={() => onOpen(gameWork)}
        aria-label="查看游戏作品详情：本来没想吃的"
      >
        <TiltedCard
          imageSrc={asset("game-classroom")}
          altText="本来没想吃的：教室场景与角色选择实拍"
          containerWidth="100%"
          containerHeight="100%"
          imageWidth="100%"
          imageHeight="100%"
          radius={8}
          rotateAmplitude={7}
          scaleOnHover={1.025}
          perspective={1000}
          smoothness={0.65}
          glare={0.3}
          glareColor="#e6e6d6"
          shadow={0.45}
          parallax={0.8}
          showTooltip={false}
          intro={false}
          gyroscope={false}
          className="flat-feature-tilted"
        />
        <span>3D WEB GAME / 可在线试玩</span>
      </button>
      <div className="flat-feature-copy">
        <p className="eyebrow">FEATURED EXPERIENCE / 领衔作品</p>
        <h4>本来没想吃的</h4>
        <p>
          在教室和地铁车厢里，寻找不被发现的偷吃时机。将日常情境、生成式 AI
          素材与 Vibe Coding 结合，搭建可以亲自参与的 3D 网页游戏。
        </p>
        <div className="flat-feature-tags">
          <span>3D 网页游戏</span>
          <span>AI 辅助原型</span>
          <span>课堂与通勤叙事</span>
        </div>
        <div className="flat-action-row">
          <a
            className="flat-button flat-button-primary"
            href={gameWork.link}
            target="_blank"
            rel="noreferrer"
          >
            打开游戏试玩 ↗
          </a>
          <button className="flat-button" onClick={() => onOpen(gameWork)}>
            查看设计与过程详情
          </button>
        </div>
        {gameWork.process && <span className="process-marker">含设计过程</span>}
      </div>
    </article>
  );
}
function ContentCase({ onOpen, startCount }) {
  return (
    <article className="flat-feature flat-content-case">
      <div className="flat-account-images">
        <div className="flat-account-profile-wrap">
          <TiltedCard
            imageSrc={asset(niioWork.image)}
            altText="Niiio 摄影账号的历史主页截图"
            containerWidth="100%"
            containerHeight="100%"
            imageWidth="100%"
            imageHeight="100%"
            radius={6}
            rotateAmplitude={6}
            scaleOnHover={1.025}
            glare={0.22}
            glareColor="#e6e6d6"
            showTooltip={false}
            intro={false}
            gyroscope={false}
            parallax={0}
            className="flat-account-profile-tilted"
          />
        </div>
        <div className="flat-account-collage">
          {[niioWork.gallery[0], niioWork.gallery[2], niioWork.gallery[4]].map(
            (item) => (
              <img
                key={item.image}
                src={asset(item.image)}
                alt={item.caption}
                loading="lazy"
              />
            ),
          )}
        </div>
        <p>账号与代表发布案例 / 原作品集截图</p>
      </div>
      <div className="flat-feature-copy">
        <p className="eyebrow">NIIIO / CONTENT CASE STUDY</p>
        <h4>让影像成为持续更新的内容</h4>
        <p>
          围绕自然、城市与生活观察独立运营个人摄影账号，以统一的视觉基调与情绪叙事连接受众，并通过平台反馈迭代选题。
        </p>
        <dl className="flat-account-metrics">
          <div>
            <dt>
              <CountUp
                to={6.2}
                decimals={1}
                duration={1.4}
                mode="count"
                easing="easeOut"
                trigger="view"
                startWhen={startCount}
              />
              万+
            </dt>
            <dd>累计获赞</dd>
          </div>
          <div>
            <dt>
              <CountUp
                to={31}
                duration={1.3}
                mode="count"
                easing="easeOut"
                trigger="view"
                startWhen={startCount}
              />
              万
            </dt>
            <dd>单条最高播放</dd>
          </div>
          <div>
            <dt>
              <CountUp
                to={4.9}
                decimals={1}
                duration={1.2}
                mode="count"
                easing="easeOut"
                trigger="view"
                startWhen={startCount}
              />
              %
            </dt>
            <dd>草原案例点赞率</dd>
          </div>
        </dl>
        <p className="flat-data-note">
          累计及最高播放依据个人提供的阶段数据；4.9%
          来自旧作品集草原案例（97,000+ 播放、4,755 赞）。截图为历史快照。
        </p>
        <ul className="flat-strategy-list">
          <li>定位：以自然与城市影像建立清晰的内容辨识度。</li>
          <li>制作：独立完成选题、拍摄、选片、剪辑与配乐。</li>
          <li>复盘：结合播放、点赞与评论，回看画面和情绪的连接。</li>
        </ul>
        <div className="flat-action-row">
          <button
            className="flat-button flat-button-primary"
            onClick={() => onOpen(niioWork)}
          >
            查看完整策划案 ↗
          </button>
          <a
            className="flat-button"
            href={niioWork.link}
            target="_blank"
            rel="noreferrer"
          >
            打开抖音主页 ↗
          </a>
        </div>
        {niioWork.process && <span className="process-marker">含设计过程</span>}
      </div>
    </article>
  );
}

function App() {
  const [gameMode, setGameMode] = useState(
    () =>
      !window.location.hash ||
      window.location.hash === "#home" ||
      window.location.hash.startsWith("#visit/"),
  );
  useEffect(() => {
    const update = () =>
      setGameMode(
        !window.location.hash ||
          window.location.hash === "#home" ||
          window.location.hash.startsWith("#visit/"),
      );
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    requestAnimationFrame(() =>
      document
        .getElementById(window.location.hash.slice(1) || "home")
        ?.scrollIntoView({ behavior: "instant" }),
    );
  }, [gameMode]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [filter, setFilter] = useState("全部");
  const [designFilter, setDesignFilter] = useState("全部");
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [pendingGroup, setPendingGroup] = useState(null);
  const jumpToGroup = (event, key) => {
    event.preventDefault();
    setFilter("全部");
    setDesignFilter("全部");
    setPendingGroup(key);
  };
  useEffect(() => {
    if (!pendingGroup) return;
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(`work-${pendingGroup}`);
      if (target) {
        window.history.replaceState(null, "", `#work-${pendingGroup}`);
        target.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
          block: "start",
        });
      }
      setPendingGroup(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [pendingGroup, filter, designFilter]);
  const [project, setProject] = useState(null);
  const [experienceTab, setExperienceTab] = useState("work");
  // Flat content becomes measurable only after leaving the full-screen 3D mode.
  useEffect(() => {
    if (gameMode) return;
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [gameMode, filter, designFilter, experienceTab]);

  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(null);
  const projectTrigger = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 35);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActiveSection(entry.target.id);
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: 0 },
    );
    document
      .querySelectorAll("main > section[id]")
      .forEach((element) => observer.observe(element));
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
      clearTimeout(copyTimer.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const nav = [
    { id: "work", label: "精选作品" },
    { id: "strengths", label: "个人能力" },
    { id: "about", label: "关于我" },
  ];
  const visibleGroups = flatWorkGroups
    .filter((group) => filter === "全部" || filter === group.key)
    .map((group) => ({
      ...group,
      total: group.projects.length,
      projects:
        group.key === "design"
          ? group.projects
              .filter(
                (work) =>
                  designFilter === "全部" ||
                  work.designCategory === designFilter,
              )
              .sort(
                (a, b) =>
                  designFilters.indexOf(a.designCategory) -
                  designFilters.indexOf(b.designCategory),
              )
          : group.projects,
    }));
  const closeProject = () => {
    setProject(null);
    requestAnimationFrame(() => projectTrigger.current?.focus());
  };
  const openProject = (item) => {
    projectTrigger.current = document.activeElement;
    setProject(item);
  };
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <>
      <a className="skip-link" href="#flat-overview">
        跳到主要内容
      </a>
      <header
        className={`site-header ${scrolled ? "scrolled" : ""} ${gameMode ? "game-header-hidden" : ""}`}
      >
        <div className="nav-inner shell">
          <a
            className="brand"
            href="#flat-overview"
            aria-label="陈雅静，返回平面页面顶部"
          >
            <span className="brand-name">
              陈雅静<span>YAJING CHEN</span>
            </span>
          </a>
          <div className="header-location">
            <span>厦门 · 香港</span>
            <span>视觉 / 内容 / 互动</span>
          </div>
          <nav
            className={menuOpen ? "navigation open" : "navigation"}
            aria-label="主导航"
            id="main-navigation"
          >
            {nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={activeSection === item.id ? "active" : ""}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <a
              href="#contact"
              className="mobile-contact"
              onClick={() => setMenuOpen(false)}
            >
              联系我
            </a>
          </nav>
          <div className="nav-actions">
            <a
              className="nav-back-3d"
              href="#home"
              onClick={() => setMenuOpen(false)}
            >
              ← 3D 书房
            </a>
            <a className="nav-contact" href="#contact">
              <Icon name="mail" width="17" height="17" />
              联系我
            </a>
          </div>
          <button
            className="menu-toggle icon-button"
            aria-label={menuOpen ? "关闭导航菜单" : "打开导航菜单"}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </header>

      <main className={gameMode ? "portfolio-game-mode" : ""}>
        <Darkroom
          active={gameMode}
          onOpenProject={openProject}
          openProjectId={project?.id || null}
          onBrowseAll={() => setFilter("全部")}
        />

        <section
          className="flat-overview section shell"
          id="flat-overview"
          aria-labelledby="flat-overview-title"
        >
          <AnimatedContent
            trigger="mount"
            enabled={!gameMode}
            className="flat-overview-copy"
          >
            <p className="eyebrow">CURATORIAL INDEX / 技术 · 艺术 · 文化</p>
            <h1 id="flat-overview-title">
              陈雅静的
              <br />
              <span>平面作品集</span>
            </h1>
            <p className="flat-overview-intro">
              从广告学出发，在艺术科技与商业的学习中，将影像、设计与内容策划延伸为跨媒介实践。以技术承载想法、以艺术组织表达，在日常与文化观察中寻找可以被看见、也可以被体验的作品。
            </p>
            <div className="flat-action-row">
              <a className="flat-button" href="#home">
                ← 回到 3D 书房体验
              </a>
              <a className="flat-button flat-button-primary" href="#work">
                浏览全部精选作品 ↓
              </a>
            </div>
            <p className="flat-overview-note">
              23 件作品 / 4 个板块 / 与 3D 书房同源
            </p>
          </AnimatedContent>
          <AnimatedContent
            as="nav"
            trigger="mount"
            stagger={0.08}
            enabled={!gameMode}
            className="flat-index-grid"
            aria-label="作品策展目录"
          >
            {flatWorkGroups.map((group) => {
              const cover = projects.find((work) => work.id === group.cover);
              return (
                <a
                  className="flat-index-card"
                  key={group.key}
                  href={`#work-${group.key}`}
                  onClick={(event) => jumpToGroup(event, group.key)}
                >
                  <div className="flat-index-image">
                    <img src={asset(cover.image)} alt="" decoding="async" />
                  </div>
                  <div className="flat-index-text">
                    <span className="flat-index-number">
                      {group.number} / {group.projects.length}
                      {group.key === "photography" ? " 个系列" : " 个项目"}
                    </span>
                    <h2>
                      {group.title}
                      <span aria-hidden="true">↗</span>
                    </h2>
                    <p>{group.summary}</p>
                  </div>
                </a>
              );
            })}
          </AnimatedContent>
        </section>

        <section
          className="work section flat-work"
          id="work"
          aria-labelledby="work-title"
        >
          <div className="shell">
            <AnimatedContent enabled={!gameMode}>
              <SectionHeading
                id="work-title"
                label="SELECTED WORK / 01—04"
                title="精选作品"
              >
                <p>
                  摄影、设计与三维、互动与影像、内容策划。
                  <br />
                  沿四条创作线索，浏览作品与过程。
                </p>
              </SectionHeading>
            </AnimatedContent>
            <div className="work-toolbar">
              <div className="filters" role="group" aria-label="作品分类">
                {[
                  { key: "全部", title: "全部", projects },
                  ...flatWorkGroups,
                ].map((group) => (
                  <button
                    key={group.key}
                    aria-pressed={filter === group.key}
                    onClick={() => {
                      setFilter(group.key);
                      if (group.key !== "design") setDesignFilter("全部");
                    }}
                  >
                    {group.title}
                    <sup>{group.projects.length}</sup>
                  </button>
                ))}
              </div>
              <span className="work-hint" role="status">
                {visibleGroups.reduce(
                  (total, group) => total + group.projects.length,
                  0,
                )}{" "}
                件作品 · 点击查看详情与过程
              </span>
            </div>
            <div className="project-groups" id="project-list">
              {visibleGroups.map((group) => (
                <section
                  className={`project-group flat-group flat-group-${group.key}`}
                  key={group.key}
                  id={`work-${group.key}`}
                  aria-labelledby={`category-${group.key}`}
                >
                  <AnimatedContent
                    as="header"
                    enabled={!gameMode}
                    className="project-group-heading"
                  >
                    <div>
                      <p className="eyebrow">
                        {group.number} / {group.english}
                      </p>
                      <h3 id={`category-${group.key}`}>
                        {group.title}
                        <span>
                          {group.key === "design" && designFilter !== "全部"
                            ? `${group.projects.length} / ${group.total}`
                            : group.total}
                          {group.key === "photography" ? " 个系列" : " 个项目"}
                        </span>
                      </h3>
                    </div>
                    <p className="project-group-description">
                      {group.description}
                    </p>
                  </AnimatedContent>
                  {group.key === "photography" && !gameMode && (
                    <>
                      <div className="flat-photo-carousel">
                        <FlexCarousel
                          items={group.projects.map((work) => ({
                            src: asset(work.image),
                            alt: work.subtitle,
                            title: work.title,
                            subtitle: work.english,
                            project: work,
                          }))}
                          preset="liquid"
                          intro="rise"
                          cardHeight={0.56}
                          gap={16}
                          radius={8}
                          squeeze={0.18}
                          focusOnClick={false}
                          captureWheel={false}
                          captions
                          onChange={(index) => setActivePhotoIndex(index)}
                          onSelect={(_index, item) =>
                            item?.project && openProject(item.project)
                          }
                        />
                      </div>
                      <div className="flat-photo-carousel-hint">
                        <span>← 左右拖拽或点击两侧切换</span>
                        <button
                          type="button"
                          onClick={() =>
                            openProject(
                              group.projects[activePhotoIndex] ||
                                group.projects[0],
                            )
                          }
                        >
                          查看「
                          {group.projects[activePhotoIndex]?.title ||
                            group.projects[0]?.title}
                          」完整系列与设计过程 ↗
                        </button>
                      </div>
                    </>
                  )}
                  {group.key === "design" && (
                    <div
                      className="flat-design-filters"
                      role="group"
                      aria-label="设计与三维细分分类"
                    >
                      {designFilters.map((category) => (
                        <button
                          key={category}
                          aria-pressed={designFilter === category}
                          onClick={() => setDesignFilter(category)}
                        >
                          {category}
                        </button>
                      ))}
                    </div>
                  )}
                  {group.key === "experiments" && (
                    <>
                      <AnimatedContent enabled={!gameMode}>
                        <FeaturedGame onOpen={openProject} />
                      </AnimatedContent>
                      {!gameMode && (
                        <div className="flat-experiments-bento">
                          <MagicBento
                            items={group.projects
                              .filter((work) => work.id !== "game")
                              .map((work, index) => ({
                                id: work.id,
                                label: `${work.category} · ${work.year}`,
                                title: work.title,
                                description: work.subtitle,
                                image: asset(work.image),
                                colSpan: 2,
                                rowSpan: index === 0 ? 2 : 1,
                                project: work,
                              }))}
                            columns={4}
                            rowHeight={200}
                            gap={14}
                            radius={10}
                            theme="dark"
                            glowColor="#c3af7b"
                            enableBorderGlow={true}
                            enableSpotlight={true}
                            spotlightRadius={280}
                            enableStars={true}
                            particleCount={14}
                            enableTilt={true}
                            enableMagnetism={true}
                            clickEffect={true}
                            textAutoHide={true}
                            intro={true}
                            onItemClick={(item) =>
                              item?.project && openProject(item.project)
                            }
                          />
                        </div>
                      )}
                    </>
                  )}
                  {group.key === "records" ? (
                    <AnimatedContent enabled={!gameMode}>
                      <ContentCase
                        onOpen={openProject}
                        startCount={!gameMode}
                      />
                    </AnimatedContent>
                  ) : !["photography", "experiments"].includes(group.key) ? (
                    <AnimatedContent
                      key={`${filter}-${designFilter}`}
                      stagger={0.06}
                      enabled={!gameMode}
                      className="projects-grid"
                    >
                      {group.projects
                        .filter(
                          (work) =>
                            group.key !== "experiments" || work.id !== "game",
                        )
                        .map((work) => (
                          <ProjectCard
                            key={work.id}
                            project={work}
                            onOpen={openProject}
                          />
                        ))}
                    </AnimatedContent>
                  ) : null}
                </section>
              ))}
            </div>
          </div>
        </section>

        <section
          className="strengths section shell"
          id="strengths"
          aria-labelledby="strengths-title"
        >
          <AnimatedContent enabled={!gameMode}>
            <SectionHeading
              id="strengths-title"
              label="SKILLS & CAPABILITIES"
              title="个人能力"
            >
              <p>
                摄影、视觉设计、互动原型与内容运营，
                <br />
                来自实际项目的能力积累。
              </p>
            </SectionHeading>
          </AnimatedContent>
          <AnimatedContent
            stagger={0.08}
            enabled={!gameMode}
            className="strength-grid"
          >
            {!gameMode &&
              strengths.map((strength, index) => (
                <SpotlightCard
                  key={strength.title}
                  theme="dark"
                  spotlightColor="#c3af7b"
                  intensity={0.22}
                  spotlightSize={280}
                  softness={0.75}
                  shape="circle"
                  borderGlow={0.75}
                  proximity={90}
                  smoothing={0.3}
                  grain={0.08}
                  flare
                  className="strength-card"
                >
                  <div className="strength-card-head">
                    <p className="eyebrow">
                      0{index + 1} / {strength.english}
                    </p>
                    <div className="strength-icon">
                      <Icon name={strength.icon} />
                    </div>
                  </div>
                  <h3>{strength.title}</h3>
                  <p className="strength-description">{strength.description}</p>
                  <ul className="strength-tool-tags" aria-label="常用工具">
                    {strength.tools.split(" · ").map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                  <button
                    className="flat-representative"
                    onClick={() =>
                      openProject(
                        projects.find(
                          (work) =>
                            work.id ===
                            ["green", "brand", "game", "niio"][index],
                        ),
                      )
                    }
                  >
                    查看代表作品 <span>↗</span>
                  </button>
                </SpotlightCard>
              ))}
          </AnimatedContent>
        </section>

        <section
          className="about section shell"
          id="about"
          aria-labelledby="about-title"
        >
          <AnimatedContent enabled={!gameMode}>
            <SectionHeading id="about-title" label="ABOUT ME" title="关于我">
              <p>
                从广告学到艺术科技，
                <br />
                在影像、设计与互动之间持续探索。
              </p>
            </SectionHeading>
          </AnimatedContent>
          <div className="about-grid">
            <div className="about-visual">
              <img
                className="about-photo"
                src={asset("about-portrait-new.jpg")}
                alt="陈雅静的个人照片"
                loading="lazy"
              />
            </div>
            <div className="about-copy">
              <p className="eyebrow accent">PROFILE</p>
              <h3>个人介绍</h3>
              <p>
                你好，我是陈雅静。摄影是我观察世界的方式：街角的一面旧墙、树叶间的一束光、旅途中反复出现的颜色，都是我愿意停下来的理由。
              </p>
              <p>
                本科就读于广告学，目前在香港岭南大学学习艺术科技与商业。从个人影像账号，到包装、海报与网页游戏，我尝试把观察到的感受，转化为可以被看见、被体验的内容。
              </p>
              <div className="about-meta">
                <span>
                  <Icon name="pin" width="16" height="16" />
                  厦门 · 香港
                </span>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </div>
            </div>
          </div>
          <h3 className="stats-heading">项目与创作数据</h3>
          <AnimatedContent stagger={0.08} enabled={!gameMode} className="stats">
            <div>
              <strong>
                <CountUp
                  to={6.2}
                  decimals={1}
                  duration={1.4}
                  mode="count"
                  easing="easeOut"
                  trigger="view"
                  startWhen={!gameMode}
                />
                <span>万+</span>
              </strong>
              <p>个人摄影账号累计获赞</p>
            </div>
            <div>
              <strong>
                <CountUp
                  to={31}
                  duration={1.3}
                  mode="count"
                  easing="easeOut"
                  trigger="view"
                  startWhen={!gameMode}
                />
                <span>万</span>
              </strong>
              <p>单条内容最高播放量</p>
            </div>
            <div>
              <strong>
                <CountUp
                  to={30}
                  duration={1.2}
                  mode="count"
                  easing="easeOut"
                  trigger="view"
                  startWhen={!gameMode}
                />
                <span>+</span>
              </strong>
              <p>校园活动拍摄经历</p>
            </div>
            <div>
              <strong>
                <CountUp
                  to={1}
                  duration={0.9}
                  mode="count"
                  easing="easeOut"
                  trigger="view"
                  startWhen={!gameMode}
                />
                <span>幅</span>
              </strong>
              <p>摄影作品获《中国青年报》刊用</p>
            </div>
          </AnimatedContent>
          <p className="stats-note">账号及经历数据依据个人简历。</p>
          <div className="experience-block">
            <div className="experience-intro">
              <p className="eyebrow">EXPERIENCE & EDUCATION</p>
              <h3>实习与教育经历</h3>
              <div
                className="experience-tabs"
                role="group"
                aria-label="经历分类"
              >
                <button
                  aria-pressed={experienceTab === "work"}
                  onClick={() => setExperienceTab("work")}
                >
                  实习经历
                </button>
                <button
                  aria-pressed={experienceTab === "education"}
                  onClick={() => setExperienceTab("education")}
                >
                  教育经历
                </button>
              </div>
            </div>
            <AnimatedContent
              key={experienceTab}
              stagger={0.06}
              enabled={!gameMode}
              className="experience-list"
            >
              {experiences
                .filter((item) => item.type === experienceTab)
                .map((item) => (
                  <article className="experience-row" key={item.title}>
                    <span className="experience-date">{item.date}</span>
                    <div>
                      <h4>
                        {item.title}
                        <span>{item.role}</span>
                      </h4>
                      <p>{item.description}</p>
                    </div>
                  </article>
                ))}
            </AnimatedContent>
          </div>
        </section>

        <section
          className="contact"
          id="contact"
          aria-labelledby="contact-title"
        >
          <div className="contact-texture" aria-hidden="true" />
          <div className="shell contact-inner">
            <p className="eyebrow accent">CONTACT / 联系我</p>
            <AnimatedContent
              as="h2"
              enabled={!gameMode}
              id="contact-title"
              className="contact-tech-heading"
              aria-label="Get in Touch."
            >
              {!gameMode ? (
                <TechText
                  text="Get in Touch."
                  fontFamily='"Manrope Variable", sans-serif'
                  fontWeight={400}
                  fontSize={92}
                  letterSpacing={-0.03}
                  align="left"
                  color="#e6e6d6"
                  accentColor="#c3af7b"
                  reveal="letter"
                  dashLength={4}
                  dashGap={2}
                  strokeWidth={1.3}
                  specks={10}
                  intro="none"
                  sweep={true}
                  speed={0.65}
                  clickKick
                  guides={false}
                />
              ) : (
                "Get in Touch."
              )}
            </AnimatedContent>
            <p className="contact-subtitle">
              陈雅静 · 欢迎聊聊影像、设计与互动体验
            </p>
            <AnimatedContent
              stagger={0.08}
              enabled={!gameMode}
              className="contact-bottom"
            >
              <div>
                <p className="contact-intro">
                  如果你也在寻找新的视角，
                  <br />
                  欢迎聊聊内容、影像，以及新的可能。
                </p>
                <a className="contact-email" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
                <div className="contact-actions">
                  <a
                    className="flat-button flat-button-primary"
                    href={`mailto:${profile.email}`}
                  >
                    <Icon name="mail" width="18" height="18" />
                    给我写信
                  </a>
                  <button
                    className="copy-button flat-button"
                    onClick={copyEmail}
                  >
                    <Icon name="copy" width="17" height="17" />
                    {copied ? "邮箱已复制" : "复制邮箱"}
                  </button>
                  <span className="sr-only" role="status">
                    {copied ? "邮箱地址已复制到剪贴板" : ""}
                  </span>
                </div>
              </div>
              <div className="contact-links">
                <a href={profile.douyin} target="_blank" rel="noreferrer">
                  <span>抖音</span>
                  <span>Niiio</span>
                </a>
                <a href={profile.github} target="_blank" rel="noreferrer">
                  <span>GitHub</span>
                  <span>yajingchen2</span>
                </a>
                <a href={`tel:${profile.phone}`}>
                  <span>电话</span>
                  <span>{profile.phone}</span>
                </a>
              </div>
            </AnimatedContent>
            <footer>
              <a className="footer-brand" href="#flat-overview">
                Yajing Chen<span>保持好奇，持续创作。</span>
              </a>
              <p>© {new Date().getFullYear()} 陈雅静 · 个人作品集</p>
              <a className="back-top" href="#flat-overview">
                回到顶部
              </a>
            </footer>
          </div>
        </section>
      </main>
      {project && <ProjectDialog project={project} onClose={closeProject} />}
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
