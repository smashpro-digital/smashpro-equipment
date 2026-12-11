/**
 * Centralized manufacturer media library (SP-LiveView first).
 *
 * Every manufacturer image or logo SmashPro holds is registered here with its
 * source, integrity hash and usage permission. Public components render an
 * asset only when `usage.status === "approved"` AND `publicPath` is set, so a
 * file can be catalogued (and kept privately) long before it is allowed on a
 * public page. This repository is public: do not add pending files under
 * `images/`, and do not record private contacts, message IDs, prices or
 * shipment details here. Private originals live in SmashPro's private storage
 * (see docs/media-equipment/manufacturer-media-library.md).
 */

export type ManufacturerMediaKind = "logo" | "product" | "packaging" | "document";

export type UsageStatus =
  /** Written permission on file for public SmashPro use. */
  | "approved"
  /** Received from the manufacturer; written usage rights not yet confirmed. */
  | "pending-written-approval"
  /** Reference only (e.g. third-party web page); never displayed. */
  | "reference-only";

export type ManufacturerMediaVariant = { width: number; height: number; webp: string; fallback: string };

export type ManufacturerMediaAsset = {
  id: string;
  manufacturer: string;
  product?: string;
  kind: ManufacturerMediaKind;
  title: string;
  alt: string;
  /** Short public caption; must stay accurate if the asset is shown. */
  caption: string;
  width?: number;
  height?: number;
  sha256: string;
  source: {
    channel: "gmail-attachment" | "gmail-attachment-embedded" | "manufacturer-website" | "wordpress-media";
    /** Public-safe description of where it came from (no names, IDs or addresses). */
    description: string;
    receivedOn: string;
    supplier: string;
  };
  attribution: string;
  usage: {
    status: UsageStatus;
    /** What the permission covers once approved, or what is still needed. */
    scope: string;
    approvalReference?: string;
    /** Explicit written permission for public SmashPro web use; other channels are not implied. */
    publicWebApproved?: boolean;
  };
  /** Public URL prefix, e.g. "/equipment/images/manufacturers/shelleyes/x". Set only after approval. */
  publicPath?: string;
  variants?: ManufacturerMediaVariant[];
  /** Private storage location label (never a link). */
  privateStorage: string;
};

const PRIVATE_LIBRARY = "Google Drive › SP-LiveView › Manufacturer Media Library (private)";
const PENDING_SCOPE =
  "Supplied to SmashPro as the buyer of one evaluation unit. No written permission yet for public web, social or print use; request sent for logo and product imagery.";

export const manufacturerMedia: readonly ManufacturerMediaAsset[] = [
  {
    id: "shelleyes-logo-horizontal-email-2026-11-30",
    manufacturer: "Shelleyes",
    kind: "logo",
    title: "Shelleyes horizontal logo (raster, email)",
    alt: "Shelleyes logo",
    caption: "Shelleyes wordmark",
    width: 319,
    height: 66,
    sha256: "59a1fa23e23696e1e5f10a1bfb3445d12b33455cb34764cda68a5cf31c403dc1",
    source: {
      channel: "gmail-attachment-embedded",
      description: "Embedded in manufacturer sales correspondence about the S7+ evaluation unit",
      receivedOn: "2026-11-30",
      supplier: "Shenzhen Shelleyes Technology Co., Ltd.",
    },
    attribution: "Logo © Shenzhen Shelleyes Technology Co., Ltd.",
    usage: { status: "pending-written-approval", scope: `${PENDING_SCOPE} A vector (SVG) master is preferred over this 319 px raster.` },
    privateStorage: PRIVATE_LIBRARY,
  },
  {
    id: "shelleyes-s7p-product-render-spec-sheet",
    manufacturer: "Shelleyes",
    product: "S7+ 4G LTE body camera",
    kind: "product",
    title: "S7+ three-quarter product render (spec sheet)",
    alt: "Shelleyes S7+ body camera, three-quarter front view showing lens, IR LEDs and side SOS, photo and audio buttons",
    caption: "S7+ 4G body camera. Manufacturer product render.",
    width: 479,
    height: 493,
    sha256: "7c71129e26f812bf1b369fa6051f61fb4b88ef36c2c4fb5333fe92e6b7ff5109",
    source: {
      channel: "gmail-attachment",
      description: "Extracted from the manufacturer's S7+ Body Camera Spec PDF supplied during pre-purchase research",
      receivedOn: "2026-11-10",
      supplier: "Shenzhen Shelleyes Technology Co., Ltd.",
    },
    attribution: "Image courtesy of Shenzhen Shelleyes Technology Co., Ltd.",
    usage: { status: "pending-written-approval", scope: `${PENDING_SCOPE} Low resolution (479 px); a high-resolution master is requested.` },
    privateStorage: PRIVATE_LIBRARY,
  },
  {
    id: "shelleyes-s7p-packed-unit-2026-11-30",
    manufacturer: "Shelleyes",
    product: "S7+ 4G LTE body camera",
    kind: "packaging",
    title: "SmashPro S7+ evaluation unit, packed for dispatch",
    alt: "Sealed cardboard shipping box printed with the Shelleyes shield logo and wordmark, on a desk",
    caption: "SmashPro's S7+ evaluation unit, packed by the manufacturer before dispatch. Photo supplied by the manufacturer.",
    width: 1702,
    height: 1276,
    sha256: "d17bea19dd5750d51692a3b7285a8745766337de2636d25f50e75372d097517d",
    source: {
      channel: "gmail-attachment",
      description: "Pre-dispatch photo of SmashPro's own unit, taken by the manufacturer at SmashPro's request",
      receivedOn: "2026-11-30",
      supplier: "Shenzhen Shelleyes Technology Co., Ltd.",
    },
    attribution: "Photo courtesy of Shenzhen Shelleyes Technology Co., Ltd.",
    usage: { status: "pending-written-approval", scope: `${PENDING_SCOPE} Shows the manufacturer's logo; no shipping label, address or tracking number is visible.` },
    privateStorage: PRIVATE_LIBRARY,
  },
  {
    id: "shelleyes-s7p-spec-sheet-pdf",
    manufacturer: "Shelleyes",
    product: "S7+ 4G LTE body camera",
    kind: "document",
    title: "S7+ Body Camera Spec (PDF)",
    alt: "S7+ specification sheet",
    caption: "Manufacturer specification sheet",
    sha256: "08f2b4d6c16307f9d4d5ae03538eb619ee1a4a2ea96d80ce3fe4a98726bb9546",
    source: {
      channel: "gmail-attachment",
      description: "Manufacturer specification sheet supplied during pre-purchase research",
      receivedOn: "2026-11-10",
      supplier: "Shenzhen Shelleyes Technology Co., Ltd.",
    },
    attribution: "© Shenzhen Shelleyes Technology Co., Ltd.",
    usage: { status: "reference-only", scope: "Internal specification reference. Specifications are cited as manufacturer-reported text; the PDF is not republished." },
    privateStorage: PRIVATE_LIBRARY,
  },
];

/** Assets that may appear on a public page. */
export function isPubliclyDisplayable(asset: ManufacturerMediaAsset): boolean {
  if (!asset || !["logo", "product", "packaging"].includes(asset.kind)
    || !asset.usage || asset.usage.status !== "approved" || asset.usage.publicWebApproved !== true
    || typeof asset.alt !== "string" || !asset.alt.trim()
    || typeof asset.caption !== "string" || !asset.caption.trim()
    || typeof asset.attribution !== "string" || !asset.attribution.trim()
    || typeof asset.usage.approvalReference !== "string" || !asset.usage.approvalReference.trim()
    || typeof asset.usage.scope !== "string" || !asset.usage.scope.trim()
    || typeof asset.publicPath !== "string"
    || !/^\/equipment\/images\/manufacturers\/[a-z0-9_-]+(?:\/[a-z0-9_-]+)*$/.test(asset.publicPath)
    || !Array.isArray(asset.variants) || !asset.variants.length) return false;
  const widths = new Set<number>();
  for (const variant of asset.variants) {
    if (!variant || !Number.isSafeInteger(variant.width) || variant.width <= 0
      || !Number.isSafeInteger(variant.height) || variant.height <= 0 || widths.has(variant.width)
      || typeof variant.webp !== "string" || !/^[a-z0-9_-]+\.webp$/i.test(variant.webp)
      || typeof variant.fallback !== "string" || !/^[a-z0-9_-]+\.(?:jpe?g|png)$/i.test(variant.fallback)) return false;
    widths.add(variant.width);
  }
  return true;
}

export function mediaFor(manufacturer: string, options: { product?: string; kinds?: ManufacturerMediaKind[] } = {}) {
  return manufacturerMedia.filter((asset) =>
    asset.manufacturer === manufacturer
    && (!options.product || asset.product === options.product)
    && (!options.kinds || options.kinds.includes(asset.kind)));
}

export function publicMediaFor(manufacturer: string, options: { product?: string; kinds?: ManufacturerMediaKind[] } = {}) {
  return mediaFor(manufacturer, options).filter(isPubliclyDisplayable);
}

export function approvedLogoFor(manufacturer: string) {
  return publicMediaFor(manufacturer, { kinds: ["logo"] })[0];
}
