import { useEffect } from 'react';

const SITE_ORIGIN = 'https://www.imoya.ci';
const DEFAULT_TITLE = "IMOYA — L'immobilier à votre portée en Côte d'Ivoire";
const DEFAULT_DESCRIPTION =
  "IMOYA — Première plateforme immobilière en Côte d'Ivoire. Résidences meublées, locations d'appartements et villas, achat et vente de terrains sécurisés avec ACD.";
const DEFAULT_IMAGE = `${SITE_ORIGIN}/icon-512.png`;

function setMetaTag(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Met à jour dynamiquement les balises SEO (<title>, meta description, canonical, Open Graph,
 * robots et données structurées JSON-LD) pour le référencement Google Search Console.
 */
export default function useSeo({
  title,
  description,
  canonicalPath,
  image,
  type = 'website',
  noIndex = false,
  jsonLd = null,
} = {}) {
  const serializedJsonLd = jsonLd ? JSON.stringify(jsonLd) : null;

  useEffect(() => {
    const finalTitle = title ? `${title} | IMOYA` : DEFAULT_TITLE;
    const finalDesc = (description || DEFAULT_DESCRIPTION).replace(/\s+/g, ' ').trim().slice(0, 160);
    const normalizedPath = canonicalPath
      ? (canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`)
      : (typeof window !== 'undefined' ? window.location.pathname : '/');
    const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`;
    const finalImage = image || DEFAULT_IMAGE;

    document.title = finalTitle;

    setMetaTag('meta[name="description"]', 'name', 'description', finalDesc);
    setMetaTag('meta[name="robots"]', 'name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    setCanonical(canonicalUrl);

    setMetaTag('meta[property="og:type"]', 'property', 'og:type', type);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', finalTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', finalDesc);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', finalImage);

    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', finalTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', finalDesc);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', finalImage);

    const scriptId = 'imoya-page-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (serializedJsonLd) {
      const script = existingScript || document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = serializedJsonLd;
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }

    return () => {
      const pageScript = document.getElementById(scriptId);
      if (pageScript) pageScript.remove();
    };
  }, [title, description, canonicalPath, image, type, noIndex, serializedJsonLd]);
}
