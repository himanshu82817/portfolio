import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter, map, mergeMap } from 'rxjs/operators';

import { SITE } from '../site.config';

export interface RouteSeo {
  /** Page title, without the site suffix. */
  title?: string;
  /** The complete title, used as written. For the home page, which leads with the name. */
  fullTitle?: string;
  description: string;
  /**
   * The description for link previews (LinkedIn, WhatsApp), when it should differ
   * from the one search engines get. Defaults to `description`.
   */
  socialDescription?: string;
  /** Open Graph type. Defaults to "website"; posts and case studies are "article". */
  type?: 'website' | 'article' | 'profile';
  /** Keeps the page out of search results: the 404 page. */
  noindex?: boolean;
  /** Extra structured data for this page, as a schema.org object. */
  jsonLd?: Record<string, unknown>;
}

const JSON_LD_ID = 'route-json-ld';

/**
 * Keeps <title>, the meta description, the canonical link, the social tags and the
 * page's structured data in step with the active route.
 *
 * It runs twice for every page: once at build time, when each route is prerendered
 * to static HTML, and again in the browser on navigation. The build-time pass is
 * what crawlers and link previews read, so nothing here may depend on the browser.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  init(): void {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        map(() => this.route),
        map(route => {
          while (route.firstChild) route = route.firstChild;
          return route;
        }),
        mergeMap(route => route.data)
      )
      .subscribe(data => this.apply(data['seo'] as RouteSeo | undefined));
  }

  private apply(seo: RouteSeo | undefined): void {
    const pageTitle =
      seo?.fullTitle ??
      (seo?.title ? `${seo.title} | ${SITE.name}` : `${SITE.name} | ${SITE.role}`);
    const description = seo?.description || SITE.description;
    const social = seo?.socialDescription ?? description;
    const url = this.canonicalUrl();

    this.title.setTitle(pageTitle);

    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: social });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:type', content: seo?.type ?? 'website' });
    this.meta.updateTag({ name: 'twitter:title', content: pageTitle });
    this.meta.updateTag({ name: 'twitter:description', content: social });

    if (seo?.noindex) this.meta.updateTag({ name: 'robots', content: 'noindex' });
    else this.meta.removeTag('name="robots"');

    this.setCanonical(url);
    this.setJsonLd(seo?.jsonLd);
  }

  /**
   * Always the production origin. A page reached on a preview host, or through a
   * link with tracking parameters, still names the one address that should be
   * indexed.
   */
  private canonicalUrl(): string {
    const path = this.router.url.split('?')[0].split('#')[0];
    return SITE.siteUrl + (path === '/' ? '/' : path);
  }

  private setCanonical(url: string): void {
    const head = this.document.head;
    let link = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setJsonLd(data: Record<string, unknown> | undefined): void {
    const head = this.document.head;
    head.querySelector(`#${JSON_LD_ID}`)?.remove();
    if (!data) return;

    const script = this.document.createElement('script');
    script.id = JSON_LD_ID;
    script.type = 'application/ld+json';
    // "<" is escaped so that no text in the data can close the script element.
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    head.appendChild(script);
  }
}
