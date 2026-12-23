import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';

import { SITE, yearsOfExperience } from './core/site.config';
import {
  caseStudyExists,
  caseStudySeo,
} from './features/portfolio/case-studies/case-study.routes';
import { hasPosts, postExists, postSeo } from './features/writing/writing.routes';

/**
 * About, Experience and Contact used to be pages of their own and are now sections
 * of the home page. Old links and bookmarks land on the matching section. The
 * servers answer these paths with a permanent redirect before the app loads (see
 * deploy/nginx.conf); this covers navigation inside the app and any other host.
 */
const toHomeSection = (fragment: string) => () => inject(Router).parseUrl(`/#${fragment}`);

/**
 * Every route is lazy-loaded.
 *
 * `data.seo` drives the document title, the meta description and the social tags —
 * see SeoService. Each page is also written out as static HTML at build time
 * (app.routes.server.ts), so these reach crawlers that never run the script.
 */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./features/portfolio/components/home/home.component').then(
        m => m.HomeComponent
      ),
    data: {
      animation: 'home',
      seo: {
        // The whole title, not a prefix: this is the line shown in search results.
        fullTitle: `${SITE.name} | ${SITE.role} · ${SITE.stack}`,
        description:
          `Backend engineer in New Delhi with ${yearsOfExperience()}+ years in Node.js, NestJS, ` +
          'TypeScript and Go: fintech workflow engines, event-driven services on GCP and ' +
          'real-time video. Open to senior backend roles.',
        // The page itself does not say this, and neither does a shared link's
        // preview: only the search snippet carries it, for recruiters searching.
        socialDescription:
          `Backend engineer in New Delhi with ${yearsOfExperience()}+ years in Node.js, NestJS, ` +
          'TypeScript and Go: fintech workflow engines, event-driven services on GCP and ' +
          'real-time video.',
      },
    },
  },
  { path: 'about', redirectTo: toHomeSection('about') },
  { path: 'experience', redirectTo: toHomeSection('experience') },
  { path: 'contact', redirectTo: toHomeSection('contact') },
  {
    path: 'projects',
    loadComponent: () =>
      import('./features/portfolio/components/projects/projects.component').then(
        m => m.ProjectsComponent
      ),
    data: {
      animation: 'projects',
      seo: {
        title: 'Projects and backend case studies',
        description:
          'Case studies of systems I designed and built with NestJS, Node.js, Go, MongoDB ' +
          'and GCP: the architecture, the decisions and the hard problems behind each.',
      },
    },
  },
  {
    // canMatch rejects unknown or unpublished slugs, so they fall through to the
    // 404 route below instead of rendering an empty page.
    path: 'projects/:slug',
    canMatch: [caseStudyExists],
    loadComponent: () =>
      import('./features/portfolio/case-studies/case-study.component').then(
        m => m.CaseStudyComponent
      ),
    resolve: { seo: caseStudySeo },
    data: { animation: 'case-study' },
  },
  {
    // Both writing routes exist only while a post is visible in this build, so a
    // site with nothing published has no empty Writing page — it 404s instead.
    path: 'writing',
    canMatch: [hasPosts],
    loadComponent: () =>
      import('./features/writing/writing-list.component').then(m => m.WritingListComponent),
    data: {
      animation: 'writing',
      seo: {
        title: 'Writing on backend engineering',
        description:
          'Notes on backend design with NestJS and GCP: encryption, scheduling and ' +
          'delivery guarantees, with the trade-offs behind each choice.',
      },
    },
  },
  {
    path: 'writing/:slug',
    canMatch: [postExists],
    loadComponent: () =>
      import('./features/writing/post.component').then(m => m.PostComponent),
    resolve: { seo: postSeo },
    data: { animation: 'post' },
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/portfolio/components/not-found/not-found.component').then(
        m => m.NotFoundComponent
      ),
    data: {
      animation: 'not-found',
      // noindex: an unknown address should never be listed in search results.
      seo: { title: 'Page not found', description: 'That page does not exist.', noindex: true },
    },
  },
];
