import React, { useEffect, useRef, useState } from "react";

export const storySteps = [
  {
    id: "about",
    room: "studio",
    object: "相框照片",
    lines: [
      "你好，我是【陈雅静】。欢迎来我的书房，平时的照片、设计和一些交互尝试都放在这里。",
      "桌角那张【相框照片】是我，先认识一下吧。点两下可以凑近看，里面有我的介绍和一路走来的经历。",
    ],
    travel: "先回【书房】吧，桌角的相框里有我的介绍。",
  },
  {
    id: "skills",
    room: "studio",
    object: "个人履历夹",
    lines: [
      "我一直在【摄影、设计、内容与互动】之间工作，它们是我把想法落地的几种方式。",
      "左侧的【个人履历夹】整理了我的专业能力与工具，先翻一翻，再从作品里看它们如何被使用。",
    ],
    travel: "我的能力记录放在【书房】的履历夹里，我们回去看看。",
  },
  {
    id: "photography",
    room: "darkroom",
    object: "晾晒照片",
    lines: [
      "举起相机时，我经常被【光线、颜色和街角的安静瞬间】留住。这些照片，是我观察世界的笔记。",
      "先到【显影台】，倒入显影液、晃盘，再完成定影。等【城市漫游】显影好了，墙上的照片就会一起解锁。挑选感兴趣的作品看看，之后可以【继续浏览】，也可以随时【前往下一站】。",
    ],
    travel:
      "先看看我是怎样观察世界的。推开左边的门，我们去隔壁的【摄影暗房】。",
  },
  {
    id: "records",
    room: "studio",
    object: "桌面手机",
    lines: [
      "拍完之后我常会想：怎样整理这些零散的画面，让别人愿意【停下来看看】？",
      "【桌面上的手机】里放着我做个人抖音号的经历——从账号定位到单条突破 30 万播放，思路和复盘都在里面。",
    ],
    travel:
      "照片留下了观察，接下来回【书房】，看看我怎样把它们做成持续更新的内容。",
  },
  {
    id: "design",
    room: "studio",
    object: "设计作品册",
    lines: [
      "有些想法相机拍不出来，我会换一种方式表达：比如【图形、包装和空间造型】。",
      "台灯旁翻开的【设计作品册】，收着我的品牌视觉、产品包装和宣传海报。",
    ],
    travel: "设计作品都放在【书房】的台灯下，我们回去翻翻。",
  },
  {
    id: "experiments",
    room: "studio",
    object: "数字工作站",
    lines: [
      "后来我开始好奇：如果作品不只是被观看，还能让人【亲自参与进来】，会发生什么？",
      "桌上这台【电脑】里放着我的互动尝试，包括那个在教室和地铁里偷吃零食的 3D 小游戏，点开就能直接试玩。",
    ],
    travel: "还有一些可以参与的互动作品，放在【书房】的电脑里。",
  },
  {
    id: "contact",
    room: "studio",
    object: "名片",
    lines: [
      "书房里的内容就先介绍到这里。桌边留了一张【名片】，欢迎带走。",
      "【谢谢你来做客。】如果对我的作品感兴趣，或者有适合的合作机会，随时可以联系我。",
    ],
    travel: "最后回【书房】吧，我在桌上为你留了一张名片。",
  },
];

function ColoredText({ text, visible }) {
  let offset = 0;
  return text.split(/(【[^】]+】)/g).map((piece, index) => {
    const marked = piece.startsWith("【");
    const clean = marked ? piece.slice(1, -1) : piece;
    const content = [...clean].slice(0, Math.max(0, visible - offset)).join("");
    offset += [...clean].length;
    return marked ? (
      <strong key={index}>{content}</strong>
    ) : (
      <React.Fragment key={index}>{content}</React.Fragment>
    );
  });
}
export default function VisitStory({
  stepIndex,
  lineIndex,
  room,
  motion,
  onContinue,
  onFinish,
  onPointerMove,
  onPointerLeave,
  onExplore,
}) {
  const step = storySteps[stepIndex];
  const needsTravel = step && step.room !== room;
  const text = step
    ? needsTravel
      ? step.travel
      : step.lines[lineIndex]
    : "【谢谢你来做客。】名片已经留给你，接下来可以在房间里自由看看。";
  const total = [...text.replace(/[【】]/g, "")].length;
  const [visible, setVisible] = useState(motion ? 0 : total);
  useEffect(() => {
    if (!motion) {
      setVisible(total);
      return;
    }
    setVisible(0);
    const timer = setInterval(
      () =>
        setVisible((count) => {
          if (count >= total) {
            clearInterval(timer);
            return total;
          }
          return count + 1;
        }),
      30,
    );
    return () => clearInterval(timer);
  }, [text, motion, total]);
  const done = visible >= total;
  const clickTarget = useRef(null);
  useEffect(() => {
    clickTarget.current?.focus({ preventScroll: true });
  }, []);
  const advance = () => {
    if (!done) setVisible(total);
    else if (!step) onExplore();
    else if (!needsTravel && lineIndex < step.lines.length - 1) onContinue();
    else onFinish();
  };
  return (
    <div
      className="visit-dialogue-layer"
      role="region"
      aria-label="参观引导"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <button
        className="visit-dialogue-hit"
        ref={clickTarget}
        onClick={advance}
        aria-label="点击画面继续对话"
        aria-describedby="visit-dialogue-text"
      />
      <div className="visit-story">
        <p
          className="visit-dialogue"
          id="visit-dialogue-text"
          aria-label={text.replace(/[【】]/g, "")}
        >
          <ColoredText text={text} visible={visible} />
        </p>
      </div>
    </div>
  );
}

export function VisitGate({ text, onDismiss, onPointerMove, onPointerLeave }) {
  const clickTarget = useRef(null);
  useEffect(() => {
    clickTarget.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div
      className="visit-dialogue-layer visit-gate-layer"
      role="alert"
      aria-label="参观顺序提示"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <button
        className="visit-dialogue-hit"
        ref={clickTarget}
        onClick={onDismiss}
        aria-label="点击画面结束提示"
        aria-describedby="visit-gate-text"
      />
      <div className="visit-story">
        <p className="visit-dialogue" id="visit-gate-text">
          <ColoredText text={text} visible={Infinity} />
        </p>
      </div>
    </div>
  );
}
