import React, { useEffect, useRef, useState } from "react";
import { projects } from "./content";
import "./creative-desk.css";

const asset = (name) =>
  `/assets/${name.includes(".") ? name : `${name}.${name.startsWith("game-") ? "jpg" : name.endsWith("-cutout") ? "png" : "webp"}`}`;
const photographs = projects.filter((p) => p.category === "摄影");
const photos = photographs.flatMap((project) =>
  project.gallery.map((photo) => ({
    ...photo,
    series: project.title,
    seriesId: project.id,
  })),
);
const designWorks = projects.filter((p) => ["设计", "3D"].includes(p.category));
const experiments = projects.filter((p) =>
  ["互动", "影像"].includes(p.category),
);
const numbered = (n) => String(n).padStart(2, "0");
const areas = {
  photography: {
    title: "摄影档案",
    english: "PHOTOGRAPHY ARCHIVE",
    description: "自然、城市与人物。翻阅照片，看看我如何观察世界。",
  },
  design: {
    title: "设计作品册",
    english: "DESIGN PORTFOLIO",
    description: "从品牌图形到包装与日常物件，展开一件作品背后的视觉系统。",
  },
  experiments: {
    title: "互动与影像",
    english: "INTERACTIVE LAB",
    description: "在网页游戏、H5 与动态影像之间，把想法变成可以参与的体验。",
  },
};

function PhotoArchive({ initialSeries }) {
  const [active, setActive] = useState(() =>
    Math.max(
      0,
      photos.findIndex((photo) => photo.seriesId === initialSeries),
    ),
  );
  const [overview, setOverview] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const zoom = useRef(null);
  const photo = photos[active];
  const move = (direction) =>
    setActive(
      (current) => (current + direction + photos.length) % photos.length,
    );
  useEffect(() => {
    const onKey = (event) => {
      if (overview) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        move(1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        move(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [overview]);
  useEffect(() => {
    if (zoomed && !zoom.current.open) zoom.current.showModal();
    if (!zoomed && zoom.current.open) zoom.current.close();
  }, [zoomed]);
  return (
    <>
      <div className="archive-toolbar">
        <p>
          {photos.length} 张照片 / {photographs.length} 个系列
        </p>
        <button onClick={() => setOverview(!overview)} aria-pressed={overview}>
          {overview ? "返回翻阅 ←" : "查看全部照片 ↗"}
        </button>
      </div>
      {overview ? (
        <div className="archive-overview">
          {photos.map((item, index) => (
            <button
              key={item.image}
              onClick={() => {
                setActive(index);
                setOverview(false);
              }}
              aria-label={`翻阅照片：${item.caption}`}
            >
              <img src={asset(item.image)} alt={item.caption} loading="lazy" />
              <span>
                {numbered(index + 1)} / {item.caption}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="photo-explorer">
            <aside className="archive-series">
              <p className="eyebrow">选择系列</p>
              {photographs.map((item, index) => (
                <button
                  key={item.id}
                  aria-pressed={photo.seriesId === item.id}
                  onClick={() =>
                    setActive(photos.findIndex((p) => p.seriesId === item.id))
                  }
                >
                  <span>{numbered(index + 1)}</span>
                  {item.title}
                </button>
              ))}
              <p className="archive-tip">
                用左右箭头翻阅，
                <br />
                点击照片查看完整大图。
              </p>
            </aside>
            <div className="archive-main">
              <div className="archive-sheet">
                <button
                  className="archive-photo"
                  onClick={() => setZoomed(true)}
                  aria-label={`放大照片：${photo.caption}`}
                >
                  <img
                    key={photo.image}
                    src={asset(photo.image)}
                    alt={photo.caption}
                  />
                  <span>查看大图 ↗</span>
                </button>
              </div>
              <div className="archive-caption" aria-live="polite">
                <div>
                  <p>{photo.caption}</p>
                  <span>{photo.series}</span>
                </div>
                <div className="archive-controls">
                  <button onClick={() => move(-1)} aria-label="上一张档案照片">
                    ←
                  </button>
                  <span>
                    {numbered(active + 1)} / {numbered(photos.length)}
                  </span>
                  <button onClick={() => move(1)} aria-label="下一张档案照片">
                    →
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div
            className="archive-filmstrip"
            role="group"
            aria-label="照片缩略图"
          >
            {photos.map((item, index) => (
              <button
                key={item.image}
                onClick={() => setActive(index)}
                aria-pressed={active === index}
                aria-label={`选择照片：${item.caption}`}
              >
                <img src={asset(item.image)} alt="" loading="lazy" />
                <span>{numbered(index + 1)}</span>
              </button>
            ))}
          </div>
        </>
      )}
      <dialog
        className="desk-photo-zoom"
        ref={zoom}
        aria-label="摄影原图"
        onCancel={(event) => {
          event.stopPropagation();
          setZoomed(false);
        }}
      >
        <button
          className="desk-photo-close"
          onClick={() => setZoomed(false)}
          aria-label="关闭摄影大图"
        >
          关闭 ×
        </button>
        <img src={asset(photo.image)} alt={photo.caption} />
        <div className="desk-photo-caption">
          <button onClick={() => move(-1)} aria-label="上一张摄影大图">
            ←
          </button>
          <span>
            {photo.caption} / {numbered(active + 1)}
          </span>
          <button onClick={() => move(1)} aria-label="下一张摄影大图">
            →
          </button>
        </div>
      </dialog>
    </>
  );
}

function StudioProject({ project, index, onOpen }) {
  return (
    <button
      className="studio-project"
      onClick={() => onOpen(project)}
      aria-label={`展开项目：${project.title}`}
    >
      <div className={`studio-project-art studio-art-${project.category}`}>
        <img src={asset(project.image)} alt={project.title} loading="lazy" />
        <span>展开作品 ↗</span>
      </div>
      <div className="studio-project-label">
        <span>{numbered(index + 1)}</span>
        <h3>{project.title}</h3>
        <span>{project.category}</span>
      </div>
    </button>
  );
}

export function DeskPanel({
  area,
  onClose,
  onOpenProject,
  context = "创作工作台",
  initialPhotoSeries,
  asPage = false,
  onComplete,
}) {
  const dialog = useRef(null);
  const progressBar = useRef(null);
  const scrollFrame = useRef(null);
  const updateReadingProgress = () => {
    const container = dialog.current;
    if (!asPage || !container) return;
    const range = container.scrollHeight - container.clientHeight;
    const progress =
      range > 0 ? Math.min(1, Math.max(0, container.scrollTop / range)) : 0;
    if (progressBar.current)
      progressBar.current.style.transform = `scaleX(${progress})`;
  };
  const handleReadingScroll = () => {
    if (scrollFrame.current !== null) return;
    scrollFrame.current = requestAnimationFrame(() => {
      scrollFrame.current = null;
      updateReadingProgress();
    });
  };
  useEffect(() => {
    if (!asPage) return;
    const container = dialog.current;
    if (!container) return;
    const observed = new Set();
    const measured = new Set();
    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) =>
                entry.target.classList.toggle(
                  "is-visible",
                  entry.isIntersecting,
                ),
              );
            },
            { root: container, threshold: 0.12, rootMargin: "-4% 0px -4% 0px" },
          )
        : null;
    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(handleReadingScroll)
        : null;
    resizeObserver?.observe(container);
    const scanContent = () => {
      observed.forEach((element) => {
        if (!container.contains(element)) {
          observer?.unobserve(element);
          observed.delete(element);
        }
      });
      if (observer)
        container
          .querySelectorAll(
            ".studio-project, .archive-overview button, .experiment-feature, .design-note, .photo-explorer, .desk-panel-footer",
          )
          .forEach((element) => {
            if (observed.has(element)) return;
            observed.add(element);
            element.classList.add("visit-reveal");
            observer.observe(element);
          });
      measured.forEach((element) => {
        if (!container.contains(element)) {
          resizeObserver?.unobserve(element);
          measured.delete(element);
        }
      });
      Array.from(container.children).forEach((element) => {
        if (measured.has(element)) return;
        measured.add(element);
        resizeObserver?.observe(element);
      });
      handleReadingScroll();
    };
    scanContent();
    // Watch only DOM content changes; visibility class updates cannot retrigger this observer.
    const mutations = new MutationObserver(scanContent);
    mutations.observe(container, { childList: true, subtree: true });
    return () => {
      mutations.disconnect();
      observer?.disconnect();
      resizeObserver?.disconnect();
      if (scrollFrame.current !== null)
        cancelAnimationFrame(scrollFrame.current);
      scrollFrame.current = null;
      observed.forEach((element) =>
        element.classList.remove("visit-reveal", "is-visible"),
      );
    };
  }, [asPage, area]);
  const info = areas[area];
  useEffect(() => {
    if (!asPage) dialog.current.showModal();
    else dialog.current.focus({ preventScroll: true });
  }, [asPage]);
  const sortedDesign = [...designWorks].sort((a, b) =>
    a.id === "brand" ? -1 : b.id === "brand" ? 1 : 0,
  );
  const game = experiments.find((p) => p.id === "game");
  const Surface = asPage ? "div" : "dialog";
  return (
    <Surface
      tabIndex={-1}
      className={`desk-panel desk-panel-${area}${asPage ? " visit-page visit-archive" : ""}`}
      ref={dialog}
      onScroll={asPage ? handleReadingScroll : undefined}
      onCancel={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      aria-labelledby="desk-panel-title"
    >
      <div className="desk-panel-bar">
        <span>陈雅静 / {context}</span>
        <button onClick={onClose} aria-label={`返回${context}`}>
          返回{context} ×
        </button>
        {asPage && (
          <div className="visit-reading-progress" aria-hidden="true">
            <span ref={progressBar} />
          </div>
        )}
      </div>
      <header className="desk-panel-heading">
        <div>
          <p className="eyebrow">{info.english}</p>
          <h2 id="desk-panel-title">{info.title}</h2>
        </div>
        <p>{info.description}</p>
      </header>
      {area === "photography" && (
        <PhotoArchive initialSeries={initialPhotoSeries} />
      )}
      {area === "design" && (
        <>
          <div className="design-note">
            <span>从一个品牌开始</span>
            <p>
              点击「桃花姬」，展开标志、包装、海报与品牌应用。其余作品可逐项浏览。
            </p>
          </div>
          <div className="studio-project-grid">
            {sortedDesign.map((project, index) => (
              <StudioProject
                key={project.id}
                project={project}
                index={index}
                onOpen={onOpenProject}
              />
            ))}
          </div>
        </>
      )}
      {area === "experiments" && (
        <>
          <section className="experiment-feature">
            <div>
              <p className="eyebrow">PLAYABLE WEB GAME / 01</p>
              <h3>本来没想吃的</h3>
              <p>
                从学校教室到地铁车厢，选择角色，在不同场景里完成一场偷吃冒险。
              </p>
              <div className="experiment-actions">
                <a href={game.link} target="_blank" rel="noreferrer">
                  打开原游戏试玩 ↗
                </a>
                <button onClick={() => onOpenProject(game)}>
                  查看项目介绍
                </button>
              </div>
              <span className="experiment-note">试玩将在新窗口打开。</span>
            </div>
            <img src={asset(game.image)} alt="网页游戏真实画面" />
          </section>
          <div className="studio-project-grid">
            {experiments
              .filter((p) => p.id !== "game")
              .map((project, index) => (
                <StudioProject
                  key={project.id}
                  project={project}
                  index={index + 1}
                  onOpen={onOpenProject}
                />
              ))}
          </div>
        </>
      )}
      <footer className="desk-panel-footer">
        <span>YAJING CHEN / PERSONAL STUDIO</span>
        <button onClick={onComplete || onClose}>
          {onComplete
            ? `完成阅读，回到${context.replace("全景", "")}`
            : `返回${context}`}{" "}
          ↑
        </button>
      </footer>
    </Surface>
  );
}

export default function CreativeDesk({ onOpenProject, onBrowseAll }) {
  const [area, setArea] = useState(null);
  const [motion, setMotion] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const opener = useRef(null);
  const surface = useRef(null);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setMotion(!query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  const open = (value) => {
    opener.current = document.activeElement;
    setArea(value);
  };
  const close = () => {
    setArea(null);
    requestAnimationFrame(() => opener.current?.focus());
  };
  const point = (event) => {
    if (!motion || event.pointerType === "touch") return;
    const r = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--desk-x",
      `${((event.clientX - r.left) / r.width - 0.5) * 18}px`,
    );
    event.currentTarget.style.setProperty(
      "--desk-y",
      `${((event.clientY - r.top) / r.height - 0.5) * 12}px`,
    );
  };
  return (
    <>
      <section
        className={`creative-desk${motion ? "" : " desk-still"}`}
        id="home"
        aria-labelledby="hero-title"
      >
        <div className="desk-introduction shell">
          <div>
            <p className="eyebrow">YAJING CHEN / PERSONAL STUDIO</p>
            <h1 id="hero-title">
              个人创作空间<span>陈雅静的工作台</span>
            </h1>
          </div>
          <div className="desk-intro-right">
            <p>
              摄影、设计与互动，
              <br />
              是我记录和表达想法的不同方式。
            </p>
            <a href="#work" onClick={onBrowseAll}>
              直接浏览全部作品 ↗
            </a>
          </div>
        </div>
        <div
          className="desk-surface shell"
          ref={surface}
          onPointerMove={point}
          onPointerLeave={(event) => {
            event.currentTarget.style.setProperty("--desk-x", "0px");
            event.currentTarget.style.setProperty("--desk-y", "0px");
          }}
        >
          <div className="desk-grain" aria-hidden="true" />
          <div className="desk-light" aria-hidden="true" />
          <span className="desk-edition" aria-hidden="true">
            ARCHIVE — 2026
          </span>
          <div className="desk-camera" aria-hidden="true">
            <div className="camera-top" />
            <div className="camera-lens" />
            <span>Y. CHEN</span>
          </div>
          <button
            className="desk-object desk-photos"
            onClick={() => open("photography")}
            aria-label="打开摄影档案"
          >
            <span className="photo-behind">
              <img src={asset("city")} alt="" />
            </span>
            <span className="photo-on-desk">
              <span className="photo-corner">01 / SELECTED MOMENTS</span>
              <img src={asset("green")} alt="南湖公园的树与光摄影作品" />
              <span className="photo-paper-caption">
                南湖公园 · 树与光<span>CHEN YAJING</span>
              </span>
            </span>
            <span className="desk-object-label">
              <span>01</span>
              <strong>摄影档案</strong>
              <span>{photos.length} 张照片 ↗</span>
            </span>
          </button>
          <button
            className="desk-object desk-design"
            onClick={() => open("design")}
            aria-label="打开设计作品册"
          >
            <span className="design-paper">
              <span className="design-paper-heading">
                TAOHUAJI<span>VISUAL IDENTITY</span>
              </span>
              <span className="design-swatches">
                <i />
                <i />
                <i />
                <i />
              </span>
              <img src={asset("taohuaji-cutout")} alt="桃花姬包装设计" />
              <span className="design-paper-foot">品牌 / 包装 / 图形</span>
            </span>
            <span className="desk-object-label">
              <span>02</span>
              <strong>设计作品册</strong>
              <span>{designWorks.length} 个项目 ↗</span>
            </span>
          </button>
          <button
            className="desk-object desk-game"
            onClick={() => open("experiments")}
            aria-label="打开互动实验"
          >
            <span className="game-window">
              <span className="game-window-bar">
                <span>
                  <i />
                  <i />
                  <i />
                </span>
                <span>PLAY / EXPLORE</span>
                <span>↗</span>
              </span>
              <img src={asset("game-menu")} alt="本来没想吃的网页游戏" />
              <span className="game-window-bottom">
                <span className="game-led" />
                CLICK TO EXPLORE<span>START →</span>
              </span>
            </span>
            <span className="desk-object-label">
              <span>03</span>
              <strong>互动实验</strong>
              <span>{experiments.length} 个项目 ↗</span>
            </span>
          </button>
          <a className="desk-personal-card" href="#about">
            <span>ABOUT ME ↗</span>
            <strong>陈雅静</strong>
            <p>
              广告学 → 艺术科技与商业
              <br />
              在影像、设计与互动之间持续探索。
            </p>
            <span>YAJING CHEN / 厦门 · 香港</span>
          </a>
          <button
            className="desk-account-note"
            onClick={() => onOpenProject(projects.find((p) => p.id === "niio"))}
          >
            Niiio<span>摄影账号 · 内容策划案例 ↗</span>
          </button>
          <div className="desk-caption">
            点击桌上的物件，展开作品。
            <span>每一个入口，都是一种创作方式。</span>
          </div>
        </div>
        <div className="desk-bottom shell">
          <a href="#about">认识我 ↓</a>
          <button onClick={() => setMotion(!motion)} aria-pressed={motion}>
            {motion ? "空间视差：开" : "空间视差：关"}
          </button>
          <span>PHOTOGRAPHY / DESIGN / EXPERIMENTS</span>
        </div>
      </section>
      {area && (
        <DeskPanel area={area} onClose={close} onOpenProject={onOpenProject} />
      )}
    </>
  );
}
