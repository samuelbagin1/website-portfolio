/** Lets the opening loader in public/index.html leave. Safe to call more than once. */
export function finishBoot() {
  window.finishBoot?.();
}
