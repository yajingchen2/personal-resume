import test from "node:test";
import assert from "node:assert/strict";
import { canAgitatePhoto, canViewPhoto } from "../src/photo-access.js";
const latent = {
  stage: "latent",
  developerAdded: false,
  progress: 0,
  unlocked: false,
};
test("neither a fresh tray nor a pouring developer bottle allows agitation or viewing", () => {
  for (const stage of ["latent", "pour-dev"]) {
    const state = { ...latent, stage };
    assert.equal(canAgitatePhoto(state), false);
    assert.equal(canViewPhoto(state), false);
  }
});
test("developer must finish pouring before agitation, and 100% development still needs fixation", () => {
  assert.equal(canAgitatePhoto({ ...latent, stage: "agitating" }), false);
  assert.equal(
    canAgitatePhoto({ ...latent, stage: "agitating", developerAdded: true }),
    true,
  );
  for (const stage of ["agitating", "ready-fix", "pour-fix"]) {
    assert.equal(
      canViewPhoto({
        stage,
        developerAdded: true,
        progress: 100,
        unlocked: true,
      }),
      false,
    );
  }
  assert.equal(
    canViewPhoto({
      stage: "fixed",
      developerAdded: true,
      progress: 100,
      unlocked: true,
    }),
    true,
  );
});
test("rewashing and stale unlock flags cannot open a photo or bypass adding developer", () => {
  assert.equal(canViewPhoto({ ...latent, unlocked: true }), false);
  assert.equal(
    canViewPhoto({
      stage: "fixed",
      developerAdded: false,
      progress: 100,
      unlocked: true,
    }),
    false,
  );
  assert.equal(
    canViewPhoto({
      stage: "fixed",
      developerAdded: true,
      progress: 90,
      unlocked: true,
    }),
    false,
  );
  assert.equal(canAgitatePhoto({ ...latent, unlocked: true }), false);
});
