// Workwear owner-review hold.
//
// `__SP_WORKWEAR_PREVIEW__` is defined by vite.config.ts: true for the local dev
// server, false for every `vite build`. Production builds therefore drop the
// Workwear navigation link, routes, landing page and passports, and the build's
// fail-closed artifact guard rejects any held identifier or route that leaks.
// Do not add an opt-in production mode without separate owner release approval.
declare const __SP_WORKWEAR_PREVIEW__: boolean | undefined;

export const workwearPreviewEnabled: boolean =
  typeof __SP_WORKWEAR_PREVIEW__ !== "undefined" && __SP_WORKWEAR_PREVIEW__ === true;
