import test from "node:test";
import assert from "node:assert/strict";
import {
  chapterOrder,
  normalizeCompleted,
  nextChapterIndex,
  canOpenVisit,
  canEnterRoom,
  completeVisit,
} from "../src/visit-access.js";

test("a new visit only opens the introduction and keeps the darkroom locked", () => {
  assert.equal(canOpenVisit("about", []), true);
  for (const id of chapterOrder.slice(1))
    assert.equal(canOpenVisit(id, []), false);
  assert.equal(canEnterRoom("darkroom", []), false);
  assert.equal(canOpenVisit("unknown", []), false);
});
test("finishing each chapter unlocks exactly the next one and preserves revisits", () => {
  let completed = [];
  for (const [index, id] of chapterOrder.entries()) {
    completed = completeVisit(id, completed);
    assert.equal(nextChapterIndex(completed), index + 1);
    for (const prior of chapterOrder.slice(0, index + 1))
      assert.equal(canOpenVisit(prior, completed), true);
    if (index + 1 < chapterOrder.length)
      assert.equal(canOpenVisit(chapterOrder[index + 1], completed), true);
    if (index + 2 < chapterOrder.length)
      assert.equal(canOpenVisit(chapterOrder[index + 2], completed), false);
  }
  assert.equal(completed.length, 7);
});
test("skipped, out-of-order and duplicate completion cannot advance the story", () => {
  assert.deepEqual(completeVisit("contact", []), []);
  assert.deepEqual(normalizeCompleted(["about", "design", "contact"]), [
    "about",
  ]);
  assert.deepEqual(completeVisit("about", ["about"]), ["about"]);
  assert.equal(canEnterRoom("darkroom", ["about"]), false);
  assert.equal(canEnterRoom("darkroom", ["about", "skills"]), true);
  assert.deepEqual(normalizeCompleted(null), []);
});
