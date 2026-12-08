# Adding equipment

1. Add approved media directly under `images/` using lowercase kebab-case names prefixed by the lowercase fleet ID. Prefer a landscape hero of at least 1600 px wide and optimized WebP/AVIF for new photography when source quality permits. Follow [media naming](media-naming.md).
2. Add a typed `Equipment` record in `src/data/equipment.ts`. Use confirmed specifications only; mark unknown values clearly instead of estimating.
3. Add compatible records in `src/data/attachments.ts`.
4. If a new indexed public path is required, add a physical HTML entry, a Vite Rollup input, and a React route. Do not rely on an unverified server fallback.
5. Add the canonical URL to `public/sitemap.xml` and provide static title, description, Open Graph, and Twitter metadata in the entry HTML.
6. If the machine (`Equipment`) or attachment (`AttachmentPassport`) will carry graphics, add a `graphics` record (standard `OVIS-01`, artwork revision, approval state, material specification, placement-register path and placement IDs). Masters stay in the private Drive Equipment Identity archive. See [Equipment Identity](equipment-identity/README.md).
7. Run `npm run validate`, preview the production build, check direct navigation, and review at 320, 375, 768, 1024, and 1440 px.

Before publication, confirm rental language, safety restrictions, attachments, public contact destination, and any downloadable documentation with the fleet owner.

Catalog products made as supplier prototype samples (for example Connected Workwear, `docs/catalog/workwear/`) use the `prototype_sample` template through the generic canonical Passport pipeline (`src/data/passportRecords.ts`). They are not `Equipment` showroom records. Keep the HTML entry `noindex` and out of `public/sitemap.xml` until the owner approves publication.
