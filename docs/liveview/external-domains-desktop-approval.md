# SP-LiveView visual integration: external domains for desktop approval

The cloud build environment reaches only the package registries and GitHub. Direct requests to the hosts below returned no connection on 2026-12-02. Everything else (registry, components, tests, build) is done without them. Approving these hosts lets the remaining media steps run directly instead of through connectors.

| Host | Purpose | Needed for | Priority |
| --- | --- | --- | --- |
| `shelleyes.com` | Official S7+ product page and the manufacturer's SVG logo (`/wp-content/uploads/…`) | Fetching official vector logo and high-resolution product images **after** written permission | High |
| `www.shelleyes.com` | Redirect alias of the above | Same | High |
| `smashpro.app` | WordPress REST API and `/wp-content/uploads/` media | Uploading approved images to the media library; verifying the deployed passport | High |
| `i0.wp.com`, `i1.wp.com`, `i2.wp.com` | Jetpack image CDN for smashpro.app | Verifying responsive renditions served on the live site | Medium |
| `public-api.wordpress.com` | WordPress.com/Jetpack REST API | Media upload and audit without the connector | Medium |
| `www.hologram.io` | Hologram brand/press pages | Hologram logo only if approved for display | Low |
| `cdn.sanity.io` | Hologram's image CDN | Same | Low |
| `docs.hologram.io` | APN/SIM setup documentation | Connectivity setup notes (not media) | Low |

Not needed: carrier tracking sites, social networks and marketplace pages. No security restriction was bypassed; connectors (Gmail, Google Drive, WordPress) were used instead where they cover the step.
