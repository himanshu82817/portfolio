import { SITE } from './site.config';

/** The author and publisher of everything on the site, by reference to the Person in index.html. */
const PERSON = { '@type': 'Person', name: SITE.name, url: `${SITE.siteUrl}/` };

interface Crumb {
  name: string;
  path: string;
}

function breadcrumbs(trail: readonly Crumb[]): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: SITE.siteUrl + crumb.path,
    })),
  };
}

/**
 * Structured data for a case study or a post: what the page is, who wrote it, and
 * where it sits in the site. Search engines use it for the breadcrumb and the
 * author shown under a result.
 */
export function articleJsonLd(page: {
  section: Crumb;
  path: string;
  headline: string;
  description: string;
  datePublished?: string;
  keywords?: readonly string[];
}): Record<string, unknown> {
  const url = SITE.siteUrl + page.path;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: page.headline,
        description: page.description,
        url,
        mainEntityOfPage: url,
        author: PERSON,
        publisher: PERSON,
        ...(page.datePublished ? { datePublished: page.datePublished } : {}),
        ...(page.keywords?.length ? { keywords: page.keywords.join(', ') } : {}),
      },
      breadcrumbs([
        { name: 'Home', path: '/' },
        page.section,
        { name: page.headline, path: page.path },
      ]),
    ],
  };
}
