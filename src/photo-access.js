// Shared by the 3D engine and its HTML controls: UI state alone never unlocks a step.
export function canAgitatePhoto(state) {
  return state?.stage === "agitating" && state.developerAdded === true;
}
export function canViewPhoto(state) {
  return (
    state?.stage === "fixed" &&
    state.developerAdded === true &&
    state.unlocked === true &&
    state.progress === 100
  );
}
