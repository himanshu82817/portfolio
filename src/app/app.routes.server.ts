import { RenderMode, ServerRoute } from '@angular/ssr';

import { visibleCaseStudies } from './features/portfolio/case-studies/registry';
import { visiblePosts } from './features/writing/registry';

/**
 * Which pages are written out as HTML at build time: all of them.
 *
 * The two parameterised routes list their slugs from the same registries the app
 * reads, so a build prerenders exactly the case studies and posts it was compiled
 * with — published ones in production, drafts as well on the staging build.
 */
export const serverRoutes: ServerRoute[] = [
  {
    path: 'projects/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => visibleCaseStudies().map(study => ({ slug: study.slug })),
  },
  {
    path: 'writing/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => visiblePosts().map(post => ({ slug: post.slug })),
  },
  // With nothing published, /writing does not exist: the app answers it with the
  // 404 page. Left to the catch-all it would be written out as a real page that
  // says "not found", for a search engine to index.
  ...(visiblePosts().length ? [] : [{ path: 'writing', renderMode: RenderMode.Client } as ServerRoute]),
  { path: '**', renderMode: RenderMode.Prerender },
];
