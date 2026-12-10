import { useEffect } from "react";

interface PageMetadataProps { title: string; description: string; canonical: string; noindex?: boolean; }

export function PageMetadata({ title, description, canonical, noindex = false }: PageMetadataProps) {
  useEffect(() => {
    document.title = title;
    const descriptionElement = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const canonicalElement = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    descriptionElement?.setAttribute("content", description);
    canonicalElement?.setAttribute("href", canonical);
    if (!noindex) return;
    // Owner-review drafts must never be indexed, even when reached directly.
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previous = robots?.getAttribute("content") ?? null;
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    robots.setAttribute("content", "noindex,nofollow");
    return () => {
      if (previous === null) robots?.remove();
      else robots?.setAttribute("content", previous);
    };
  }, [canonical, description, noindex, title]);
  return null;
}
