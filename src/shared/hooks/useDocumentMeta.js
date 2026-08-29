import { useEffect } from 'react';

const isBrowser = () => typeof window !== 'undefined' && typeof document !== 'undefined';

const upsertMetaByName = (name, content) => {
  if (!isBrowser()) return null;
  let tag = document.querySelector(`meta[name="${name}"]`);
  const previousContent = tag ? tag.getAttribute('content') : null;

  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);

  return previousContent;
};

const upsertMetaByProperty = (property, content) => {
  if (!isBrowser()) return null;
  let tag = document.querySelector(`meta[property="${property}"]`);
  const previousContent = tag ? tag.getAttribute('content') : null;

  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('property', property);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);

  return previousContent;
};

const upsertCanonicalLink = (href) => {
  if (!isBrowser()) return null;
  let link = document.querySelector('link[rel="canonical"]');
  const previousHref = link ? link.getAttribute('href') : null;

  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);

  return previousHref;
};

/**
 * Sets the document title, meta description, robots directive, and
 * canonical URL for the current page, and restores the previous
 * values on unmount so navigating to another page doesn't leak this
 * page's metadata.
 *
 * This exists instead of pulling in react-helmet so pages that need
 * per-page SEO metadata (title matching the search query, a unique
 * description, indexability) can set it with zero new dependencies.
 *
 * @param {Object} options
 * @param {string} [options.title] - Document title. Falls back to leaving the current title untouched if omitted.
 * @param {string} [options.description] - Meta description content.
 * @param {boolean} [options.index=true] - Whether this page should be indexable. Set to false for pages with private/PII content (e.g. patient records) as defense-in-depth alongside robots.txt.
 * @param {string} [options.canonicalUrl] - Absolute canonical URL for this page, to avoid duplicate-content issues from query params etc.
 * @param {boolean} [options.enabled=true] - Skip applying/reverting metadata while false (e.g. still loading data needed to build the title).
 */
export const useDocumentMeta = ({
  title,
  description,
  index = true,
  canonicalUrl,
  enabled = true,
} = {}) => {
  useEffect(() => {
    if (!isBrowser() || !enabled) return undefined;

    const previousTitle = document.title;
    let previousDescription;
    let previousRobots;
    let previousCanonical;
    let previousOgTitle;
    let previousOgDescription;
    let previousOgUrl;

    if (title) {
      document.title = title;
      previousOgTitle = upsertMetaByProperty('og:title', title);
    }

    if (description) {
      previousDescription = upsertMetaByName('description', description);
      previousOgDescription = upsertMetaByProperty('og:description', description);
    }

    previousRobots = upsertMetaByName(
      'robots',
      index ? 'index, follow' : 'noindex, nofollow'
    );

    if (canonicalUrl) {
      previousCanonical = upsertCanonicalLink(canonicalUrl);
      // Keep the social-share URL in sync with the canonical URL so a
      // shared link to a specific doctor/clinic page points back at
      // that page, not the site-wide homepage fallback.
      previousOgUrl = upsertMetaByProperty('og:url', canonicalUrl);
    }

    return () => {
      document.title = previousTitle;
      if (description) {
        if (previousDescription !== null && previousDescription !== undefined) {
          upsertMetaByName('description', previousDescription);
        }
        if (previousOgDescription !== null && previousOgDescription !== undefined) {
          upsertMetaByProperty('og:description', previousOgDescription);
        }
      }
      if (title && previousOgTitle !== null && previousOgTitle !== undefined) {
        upsertMetaByProperty('og:title', previousOgTitle);
      }
      if (canonicalUrl && previousOgUrl !== null && previousOgUrl !== undefined) {
        upsertMetaByProperty('og:url', previousOgUrl);
      }
      if (previousRobots !== null && previousRobots !== undefined) {
        upsertMetaByName('robots', previousRobots);
      } else {
        // No robots tag existed before this page set one — remove it
        // rather than leaving a stale directive for the next page.
        const tag = document.querySelector('meta[name="robots"]');
        if (tag) tag.remove();
      }
      if (canonicalUrl) {
        if (previousCanonical !== null && previousCanonical !== undefined) {
          upsertCanonicalLink(previousCanonical);
        } else {
          const link = document.querySelector('link[rel="canonical"]');
          if (link) link.remove();
        }
      }
    };
  }, [title, description, index, canonicalUrl, enabled]);
};

export default useDocumentMeta;
