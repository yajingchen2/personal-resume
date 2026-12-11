export const chapterOrder = [
  "about",
  "skills",
  "photography",
  "records",
  "design",
  "experiments",
  "contact",
];

// Only a contiguous sequence of completed chapters unlocks the next chapter.
export function normalizeCompleted(value) {
  const saved = new Set(Array.isArray(value) ? value : []);
  const completed = [];
  for (const id of chapterOrder) {
    if (!saved.has(id)) break;
    completed.push(id);
  }
  return completed;
}
export function nextChapterIndex(completed) {
  return normalizeCompleted(completed).length;
}
export function canOpenVisit(id, completed) {
  const index = chapterOrder.indexOf(id);
  return index >= 0 && index <= nextChapterIndex(completed);
}
export function canEnterRoom(room, completed) {
  return (
    room === "studio" ||
    (room === "darkroom" && nextChapterIndex(completed) >= 2)
  );
}
export function completeVisit(id, completed) {
  const progress = normalizeCompleted(completed);
  return chapterOrder[progress.length] === id ? [...progress, id] : progress;
}
