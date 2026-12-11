import React, { useEffect, useRef, useState } from "react";
import { DeskPanel } from "./CreativeDesk";
import BlurText from "./BlurText";
import TiltedCard from "./TiltedCard";
import CountUp from "./CountUp";
import { profile, experiences, projects, strengths } from "./content";

export const visitPages = {
  about: { title: "关于我", english: "ABOUT ME", room: "studio" },
  skills: { title: "个人能力", english: "SKILLS & PRACTICE", room: "studio" },
  photography: { title: "摄影档案", room: "darkroom" },
  records: {
    title: "内容策划",
    english: "CONTENT & CONNECTION",
    room: "studio",
  },
  design: { title: "设计作品册", room: "studio" },
  experiments: { title: "互动与影像", room: "studio" },
  contact: {
    title: "联系我",
    english: "THANK YOU FOR VISITING",
    room: "studio",
  },
};
// Descriptions for #visit/about only; shared experience metadata stays unchanged.
const aboutExperienceDescriptions = {
  香港岭南大学:
    "从广告与影像出发，进一步探索艺术、技术与商业的交叉地带。在课程中主导或参与了 PawGo 智能宠物项圈方案迭代与第一人称网页小游戏开发，结合生成式 AI（图像/视频/3D 模型）与 Vibe Coding 完成从概念到前端原型的完整搭建。",
  稿定科技:
    "负责花瓣网、稿定设计平台的节日与节气主题内容运营。把控从选题洞察、文案撰写、设计需求对接到素材入库上线及数据复盘的全流程。",
  高顿集团:
    "独立负责“财经证书 + 职场干货”账号日更，3 个月产出图文 60+ 篇；通过评论区互动与私信路径优化，累计输送 50+ 有效线索，站内引流至私域转化率提升 25%。",
  厦门建投建筑材料:
    "结合企业形象独立设计多组普法宣传海报并实际落地张贴于办公区域，同时负责春节主题宣传视频的剪辑与后期制作。",
  仰恩大学:
    "系统学习广告策划、消费者行为与新媒体运营；在校学生通讯社及中青校媒期间累计参与 30+ 场活动影像记录，摄影作品曾获《中国青年报》刊登。",
};
const aboutExperienceSections = [
  {
    id: "about-education",
    title: "教育背景",
    items: experiences.filter((item) => item.type === "education"),
  },
  {
    id: "about-practice",
    title: "实习与实践经历",
    items: [
      ...experiences.filter((item) => item.type === "work"),
      {
        date: "2023.12 — 至今",
        title: "个人摄影抖音账号「Niio」",
        role: "独立运营与内容创作",
        description:
          "围绕“风景与生活记录”打造视觉内容风格，独立完成选题策划、拍摄剪辑、配乐及数据复盘；账号累计获赞 6.2 万+，多条视频播放破万，单条最高播放量达 31 万。",
      },
    ],
  },
];
const asset = (name) =>
  `/assets/${name.includes(".") ? name : `${name}.${name.startsWith("game-") ? "jpg" : name.endsWith("-cutout") ? "png" : "webp"}`}`;

export default function VisitPage({
  page,
  motion = true,
  onReturn,
  onComplete,
  onOpenProject,
  initialPhotoSeries,
  canOpenChapter = () => true,
}) {
  const info = visitPages[page];
  const heading = useRef(null);
  const scrollContainer = useRef(null);
  const progressBar = useRef(null);
  const readingHint = useRef(null);
  const scrollFrame = useRef(null);
  const updateReadingProgress = () => {
    const container = scrollContainer.current;
    if (!container) return;
    const range = container.scrollHeight - container.clientHeight;
    const progress =
      range > 0 ? Math.min(1, Math.max(0, container.scrollTop / range)) : 0;
    if (progressBar.current)
      progressBar.current.style.transform = `scaleX(${progress})`;
    readingHint.current?.classList.toggle(
      "is-hidden",
      container.scrollTop > 40,
    );
  };
  const handleReadingScroll = () => {
    if (scrollFrame.current !== null) return;
    scrollFrame.current = requestAnimationFrame(() => {
      scrollFrame.current = null;
      updateReadingProgress();
    });
  };
  const scrollToSection = (id) => {
    scrollContainer.current?.querySelector(`#${id}`)?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
  };
  useEffect(() => {
    const container = scrollContainer.current;
    if (!container) return;
    const elements = [
      ...container.querySelectorAll(
        ".visit-page-body h2, .visit-experiences article, .visit-page-body > .visit-skills > article, .visit-facts, .visit-account-notes p, .visit-account-gallery figure, .visit-business-tilted, .visit-contact-actions, .visit-page-end",
      ),
    ].filter(
      (element) =>
        !element.closest(
          ".visit-business-card-front, .visit-business-card-back",
        ),
    );
    let observer;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) =>
            entry.target.classList.toggle("is-visible", entry.isIntersecting),
          );
        },
        { root: container, threshold: 0.12, rootMargin: "-4% 0px -4% 0px" },
      );
      elements.forEach((element) => {
        element.classList.add("visit-reveal");
        observer.observe(element);
      });
    }
    updateReadingProgress();
    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(handleReadingScroll)
        : null;
    resizeObserver?.observe(container);
    const body = container.querySelector(".visit-page-body");
    if (body) resizeObserver?.observe(body);
    return () => {
      observer?.disconnect();
      resizeObserver?.disconnect();
      if (scrollFrame.current !== null)
        cancelAnimationFrame(scrollFrame.current);
      scrollFrame.current = null;
      elements.forEach((element) =>
        element.classList.remove("visit-reveal", "is-visible"),
      );
    };
  }, [page]);
  const [copied, setCopied] = useState(false);
  const [cardFlipped, setCardFlipped] = useState(false);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [page]);
  const roomName = info.room === "darkroom" ? "暗房" : "书房";
  if (["photography", "design", "experiments"].includes(page)) {
    return (
      <DeskPanel
        key={page}
        area={page}
        asPage
        onClose={onReturn}
        onComplete={onComplete}
        context={`${roomName}全景`}
        onOpenProject={onOpenProject}
        initialPhotoSeries={initialPhotoSeries}
      />
    );
  }
  const account = projects.find((project) => project.id === "niio");
  return (
    <div
      className={`visit-page visit-${page}`}
      data-motion={motion}
      ref={scrollContainer}
      onScroll={handleReadingScroll}
      role="region"
      aria-labelledby="visit-page-title"
      key={page}
    >
      <div className="visit-page-bar">
        <span>陈雅静 / {info.title}</span>
        {page === "about" && (
          <nav className="visit-about-anchors" aria-label="关于我页内导航">
            <button onClick={() => scrollToSection("about-introduction")}>
              个人简介
            </button>
            <button onClick={() => scrollToSection("about-education")}>
              教育背景
            </button>
            <button onClick={() => scrollToSection("about-practice")}>
              实习与实践
            </button>
          </nav>
        )}
        <button onClick={onReturn}>← 返回{roomName}全景</button>
        <div className="visit-reading-progress" aria-hidden="true">
          <span ref={progressBar} />
        </div>
      </div>
      <article className="visit-page-body">
        <header className="visit-page-heading">
          <p className="eyebrow">
            {page === "about" && motion ? (
              <BlurText
                as="span"
                text={info.english}
                effect="focus"
                animateBy="letters"
                trigger="load"
                delay={35}
                stepDuration={0.3}
                blur={6}
                distance={0}
              />
            ) : (
              info.english
            )}
          </p>
          <h1 ref={heading} tabIndex={-1} id="visit-page-title">
            {page === "about" && motion ? (
              <BlurText
                as="span"
                text={info.title}
                effect="focus"
                animateBy="letters"
                trigger="load"
                delay={80}
                stepDuration={0.38}
                blur={9}
                distance={0}
              />
            ) : (
              info.title
            )}
          </h1>
        </header>
        {page === "about" && (
          <>
            <div className="visit-profile" id="about-introduction">
              <div>
                <p className="visit-lead">
                  {motion ? (
                    <BlurText
                      as="span"
                      text="你好，我是陈雅静。"
                      effect="focus"
                      animateBy="letters"
                      trigger="load"
                      delay={45}
                      stepDuration={0.34}
                      blur={7}
                      distance={0}
                    />
                  ) : (
                    "你好，我是陈雅静。"
                  )}
                </p>
                <p>
                  欢迎来到我的书房。我习惯用影像记录日常里值得停留的瞬间，也热衷于将广告策划思维与设计、AIGC
                  及网页交互结合，把脑海里的想法变成真正可感、可体验的作品。
                </p>
                <p>
                  本科毕业于广告学，目前在香港岭南大学攻读艺术科技与商业硕士。从独立运营的个人影像账号，到海报包装、内容运营与
                  Vibe Coding
                  网页原型，我一直在内容表达与技术落地的交界处做新的尝试。
                </p>
                <p className="visit-muted">厦门 · 香港</p>
                <dl
                  className="visit-about-metrics"
                  aria-label="个人创作数据概览"
                >
                  <div>
                    <dt>
                      {motion ? (
                        <CountUp
                          to={6.2}
                          decimals={1}
                          duration={1.3}
                          mode="count"
                          easing="easeOut"
                          trigger="load"
                        />
                      ) : (
                        6.2
                      )}
                      <span>万+</span>
                    </dt>
                    <dd>个人摄影账号累计获赞</dd>
                  </div>
                  <div>
                    <dt>
                      {motion ? (
                        <CountUp
                          to={31}
                          duration={1.2}
                          mode="count"
                          easing="easeOut"
                          trigger="load"
                        />
                      ) : (
                        31
                      )}
                      <span>万</span>
                    </dt>
                    <dd>单条内容最高播放</dd>
                  </div>
                  <div>
                    <dt>
                      {motion ? (
                        <CountUp
                          to={30}
                          duration={1.1}
                          mode="count"
                          easing="easeOut"
                          trigger="load"
                        />
                      ) : (
                        30
                      )}
                      <span>+</span>
                    </dt>
                    <dd>校园活动影像记录</dd>
                  </div>
                </dl>
              </div>
              <div className="visit-profile-portrait">
                {motion ? (
                  <TiltedCard
                    imageSrc="/assets/about-portrait-new.jpg"
                    altText="陈雅静的个人照片"
                    containerWidth="100%"
                    containerHeight="100%"
                    imageWidth="100%"
                    imageHeight="100%"
                    radius={8}
                    rotateAmplitude={8}
                    scaleOnHover={1.03}
                    perspective={900}
                    smoothness={0.65}
                    glare={0.26}
                    glareColor="#e6e6d6"
                    shadow={0.45}
                    parallax={0.8}
                    showTooltip={false}
                    intro={true}
                    introDelay={180}
                    gyroscope={false}
                    className="visit-about-tilted"
                  />
                ) : (
                  <img
                    src="/assets/about-portrait-new.jpg"
                    alt="陈雅静的个人照片"
                    decoding="async"
                    width="1080"
                    height="1616"
                  />
                )}
              </div>
            </div>
            <p className="visit-reading-hint" ref={readingHint}>
              向下继续阅读 ↓
            </p>
            {aboutExperienceSections.map((section) => (
              <React.Fragment key={section.title}>
                <h2 id={section.id}>{section.title}</h2>
                <div className="visit-experiences">
                  {section.items.map((item) => (
                    <article key={item.title + item.date}>
                      <span>{item.date}</span>
                      <div>
                        <h3>{item.title}</h3>
                        <p>{item.role}</p>
                        <p className="visit-muted">
                          {aboutExperienceDescriptions[item.title] ??
                            item.description}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </React.Fragment>
            ))}
          </>
        )}
        {page === "skills" && (
          <>
            <p className="visit-lead">
              先了解我的能力，再从作品里看它们如何被运用。
            </p>
            <div className="visit-skills">
              {strengths.map((skill, index) => (
                <article key={skill.title}>
                  <span className="eyebrow">
                    0{index + 1} / {skill.english}
                  </span>
                  <h2>{skill.title}</h2>
                  <p>{skill.description}</p>
                  <ul className="visit-skill-tags" aria-label="常用工具">
                    {skill.tools.split(" · ").map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                  {canOpenChapter(
                    ["photography", "design", "experiments", "records"][index],
                  ) ? (
                    <button
                      onClick={() =>
                        onOpenProject(
                          projects.find(
                            (project) =>
                              project.id ===
                              ["green", "brand", "game", "niio"][index],
                          ),
                        )
                      }
                    >
                      查看代表作品 ↗
                    </button>
                  ) : (
                    <p className="visit-muted">
                      代表作品将在后续书房与暗房章节中展开
                    </p>
                  )}
                </article>
              ))}
            </div>
            <p className="visit-muted">
              接下来会在暗房与书房里，逐一展开这些实践。
            </p>
          </>
        )}
        {page === "records" && (
          <>
            <p className="visit-lead">{account.title}</p>
            <p>{account.intro}</p>
            <dl className="visit-facts">
              <div>
                <dt>实践内容</dt>
                <dd>{account.role}</dd>
              </div>
              <div>
                <dt>使用工具</dt>
                <dd>{account.tools}</dd>
              </div>
            </dl>
            <h2>从拍摄到发布</h2>
            <div className="visit-account-notes">
              {account.details.map((detail) => (
                <p key={detail}>{detail}</p>
              ))}
            </div>
            <div className="visit-account-gallery">
              {account.gallery.map((photo) => (
                <figure key={photo.image}>
                  <img
                    src={asset(photo.image)}
                    alt={photo.caption}
                    loading="lazy"
                  />
                  <figcaption>{photo.caption}</figcaption>
                </figure>
              ))}
            </div>
            <a
              className="visit-text-link"
              href={account.link}
              target="_blank"
              rel="noreferrer"
            >
              查看抖音账号 ↗
            </a>
          </>
        )}
        {page === "contact" && (
          <>
            <p className="visit-lead">谢谢你来做客。</p>
            <p>如果你想聊聊作品、交流想法，或讨论合作，可以在这里找到我。</p>
            <TiltedCard
              containerWidth="min(100%, 620px)"
              containerHeight="310px"
              imageWidth="100%"
              imageHeight="100%"
              radius={12}
              rotateAmplitude={motion ? 7 : 0}
              scaleOnHover={motion ? 1.02 : 1}
              glare={motion ? 0.28 : 0}
              glareColor="#fff6dc"
              shadow={0.45}
              showTooltip={false}
              flipOnClick={true}
              gyroscope={false}
              intro={false}
              parallax={motion ? 1 : 0}
              className="visit-business-tilted"
              altText="陈雅静的名片，点击翻面"
              flipped={cardFlipped}
              onFlip={setCardFlipped}
              backContent={
                <div className="visit-business-card-back">
                  <p className="visit-card-message">保持好奇，持续创作。</p>
                  <p>厦门 · 香港 / 艺术科技与商业</p>
                  <div className="visit-card-socials">
                    <a
                      href={profile.douyin}
                      target="_blank"
                      rel="noreferrer"
                      tabIndex={cardFlipped ? 0 : -1}
                      onClick={(e) => e.stopPropagation()}
                    >
                      抖音 Niiio ↗
                    </a>
                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noreferrer"
                      tabIndex={cardFlipped ? 0 : -1}
                      onClick={(e) => e.stopPropagation()}
                    >
                      GitHub yajingchen2 ↗
                    </a>
                  </div>
                  <small>点击名片翻回 ↻</small>
                </div>
              }
            >
              <div
                className="visit-business-card-front"
                aria-hidden={cardFlipped}
              >
                <p>YAJING CHEN</p>
                <h2>陈雅静</h2>
                <a
                  href={`mailto:${profile.email}`}
                  tabIndex={cardFlipped ? -1 : 0}
                  onClick={(e) => e.stopPropagation()}
                >
                  {profile.email}
                </a>
                <span>视觉 · 内容 · 互动</span>
                <small>点击名片翻面 ↻</small>
              </div>
            </TiltedCard>
            <div className="visit-contact-actions">
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(profile.email);
                    setCopied(true);
                  } catch {
                    setCopied(false);
                  }
                }}
              >
                {copied ? "邮箱已复制 ✓" : "复制邮箱"}
              </button>
              <a href={`mailto:${profile.email}`}>给我写信 ↗</a>
              <a href={profile.douyin} target="_blank" rel="noreferrer">
                抖音 ↗
              </a>
              <a href={profile.github} target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
            </div>
            <p className="visit-muted" role="status">
              {copied
                ? "可以把邮箱粘贴到你的邮件应用中。"
                : "也欢迎随时回到书房，继续看看其他作品。"}
            </p>
          </>
        )}
        <footer className="visit-page-end">
          <p>
            {page === "about"
              ? "书房里的个人介绍先到这里，欢迎回到房间，继续翻看我的具体作品。"
              : page === "contact"
                ? "这次参观到这里告一段落，空间仍然为你开放。"
                : "看完这一部分了吗？回到房间，继续下一段参观。"}
          </p>
          <button className="visit-complete-cta" onClick={onComplete}>
            {page === "about" ? (
              "回到书房全景 ←"
            ) : (
              <>
                {page === "contact"
                  ? "回到书房，继续探索"
                  : `完成阅读，回到${roomName}`}{" "}
                ↗
              </>
            )}
          </button>
        </footer>
      </article>
    </div>
  );
}
