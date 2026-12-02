import type { ManufacturerMediaAsset } from "../data/manufacturerMedia";
import { approvedLogoFor, isPubliclyDisplayable, mediaFor, publicMediaFor } from "../data/manufacturerMedia";
import "../styles/manufacturer-media.css";

const DEFAULT_SIZES = "(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw";

/** Responsive <picture> for an approved library asset (WebP + JPEG/PNG fallback). Renders nothing if not approved. */
export function ResponsiveManufacturerImage({ asset, sizes = DEFAULT_SIZES, eager = false, className }: {
  asset: ManufacturerMediaAsset; sizes?: string; eager?: boolean; className?: string;
}) {
  if (!isPubliclyDisplayable(asset) || !asset.variants?.length) return null;
  const variants = [...asset.variants].sort((a, b) => a.width - b.width);
  const largest = variants[variants.length - 1];
  const url = (file: string) => `${asset.publicPath}/${file}`;
  return <picture className={className}>
    <source type="image/webp" srcSet={variants.map((v) => `${url(v.webp)} ${v.width}w`).join(", ")} sizes={sizes} />
    <img
      src={url(largest.fallback)}
      srcSet={variants.map((v) => `${url(v.fallback)} ${v.width}w`).join(", ")}
      sizes={sizes}
      width={largest.width}
      height={largest.height}
      alt={asset.alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  </picture>;
}

/**
 * Manufacturer badge. Shows the approved logo when usage rights are on file,
 * otherwise a neutral text badge (naming a supplier needs no logo licence).
 */
export function ManufacturerLogoBadge({ manufacturer, relationship = "Manufacturer", href }: {
  manufacturer: string; relationship?: string; href?: string;
}) {
  const logo = approvedLogoFor(manufacturer);
  const body = <>
    <span className="mfr-badge__label">{relationship}</span>
    {logo
      ? <ResponsiveManufacturerImage asset={logo} sizes="160px" className="mfr-badge__logo" eager />
      : <strong className="mfr-badge__name">{manufacturer}</strong>}
  </>;
  const className = logo ? "mfr-badge mfr-badge--logo" : "mfr-badge mfr-badge--text";
  return href
    ? <a className={className} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${manufacturer} (${relationship.toLowerCase()}), opens manufacturer website`}>{body}</a>
    : <div className={className} aria-label={`${manufacturer} (${relationship.toLowerCase()})`}>{body}</div>;
}

/**
 * Product gallery fed only by approved library assets. While rights are pending
 * it shows an honest placeholder instead of substituting unrelated imagery.
 */
export function ManufacturerProductGallery({ manufacturer, product, heading = "Product gallery", eyebrow }: {
  manufacturer: string; product: string; heading?: string; eyebrow?: string;
}) {
  const approved = publicMediaFor(manufacturer, { product, kinds: ["product", "packaging"] });
  const held = mediaFor(manufacturer, { product, kinds: ["product", "packaging"] }).filter((asset) => !isPubliclyDisplayable(asset));

  return <section className="mfr-gallery" aria-labelledby="mfr-gallery-title" data-approved-count={approved.length}>
    {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
    <h2 id="mfr-gallery-title">{heading}</h2>
    {approved.length
      ? <div className="mfr-gallery__grid">{approved.map((asset, index) => <figure key={asset.id} className="mfr-gallery__item">
          <ResponsiveManufacturerImage asset={asset} eager={index === 0} />
          <figcaption><span>{asset.caption}</span><small>{asset.attribution}</small></figcaption>
        </figure>)}</div>
      : <div className="mfr-gallery__pending" role="status">
          <span className="mfr-gallery__frame" aria-hidden="true"><span /></span>
          <div>
            <strong>Official {manufacturer} imagery pending usage approval</strong>
            <p>{held.length
              ? `SmashPro holds ${held.length} manufacturer-supplied ${held.length === 1 ? "image" : "images"} of the ${product} privately. They will appear here once written permission for public use is on file.`
              : `No official ${product} imagery has been received yet.`} Stand-in or unrelated product photos are never used.</p>
          </div>
        </div>}
  </section>;
}
