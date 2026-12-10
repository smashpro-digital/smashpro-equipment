// Workwear owner-review hold.
//
// `__SP_WORKWEAR_PREVIEW__` is defined by vite.config.ts: true for the local dev
// server; for `vite build` it follows src/workwear/releaseState.ts. While the
// release is held, production builds drop the Workwear navigation link, routes,
// landing page and passports, and the fail-closed artifact guard rejects any held
// identifier or route that leaks. Only an owner-approved commit that sets
// `workwearRelease.public` (with its approval record) includes them.
declare const __SP_WORKWEAR_PREVIEW__: boolean | undefined;

export const workwearPreviewEnabled: boolean =
  typeof __SP_WORKWEAR_PREVIEW__ !== "undefined" && __SP_WORKWEAR_PREVIEW__ === true;
