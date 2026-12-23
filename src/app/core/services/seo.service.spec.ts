import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { SITE } from '../site.config';
import { RouteSeo, SeoService } from './seo.service';

@Component({ standalone: true, template: '' })
class StubComponent {}

const article: RouteSeo = {
  title: 'A case study',
  description: 'What it is about.',
  type: 'article',
  jsonLd: { '@type': 'TechArticle', headline: 'A </script> in the text' },
};

describe('SeoService', () => {
  let router: Router;

  const meta = (selector: string) =>
    document.head.querySelector<HTMLMetaElement>(`meta[${selector}]`)?.content;
  const canonical = () =>
    document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.getAttribute('href');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: '',
            pathMatch: 'full',
            component: StubComponent,
            data: {
              seo: {
                fullTitle: 'The whole home title',
                description: 'Home. For search.',
                socialDescription: 'Home.',
              },
            },
          },
          { path: 'projects/one', component: StubComponent, data: { seo: article } },
          {
            path: '**',
            component: StubComponent,
            data: { seo: { title: 'Page not found', description: 'Nope.', noindex: true } },
          },
        ]),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    TestBed.inject(SeoService).init();
  });

  afterEach(() => {
    document.head.querySelector('#route-json-ld')?.remove();
    document.head.querySelector('meta[name="robots"]')?.remove();
  });

  it('uses the home page title exactly as written', async () => {
    await router.navigateByUrl('/');
    expect(document.title).toBe('The whole home title');
    expect(canonical()).toBe(`${SITE.siteUrl}/`);
    expect(meta('property="og:type"')).toBe('website');
  });

  it('gives every other page its own title, description and canonical address', async () => {
    await router.navigateByUrl('/projects/one?utm_source=x#section');
    expect(document.title).toBe(`A case study | ${SITE.name}`);
    expect(meta('name="description"')).toBe('What it is about.');
    expect(meta('property="og:type"')).toBe('article');
    expect(canonical())
      .withContext('the production address, without the query or the fragment')
      .toBe(`${SITE.siteUrl}/projects/one`);
  });

  it('writes the page’s structured data, and removes it on the next page', async () => {
    await router.navigateByUrl('/projects/one');
    const script = document.head.querySelector('#route-json-ld');
    expect(script?.getAttribute('type')).toBe('application/ld+json');
    expect(script!.textContent)
      .withContext('text in the data must not be able to close the script element')
      .not.toContain('</script>');
    expect(JSON.parse(script!.textContent!).headline).toBe('A </script> in the text');

    await router.navigateByUrl('/');
    expect(document.head.querySelector('#route-json-ld')).toBeNull();
  });

  it('can give link previews a different description from search engines', async () => {
    await router.navigateByUrl('/');
    expect(meta('name="description"')).toBe('Home. For search.');
    expect(meta('property="og:description"')).toBe('Home.');
    expect(meta('name="twitter:description"')).toBe('Home.');

    await router.navigateByUrl('/projects/one');
    expect(meta('property="og:description"'))
      .withContext('falls back to the page description')
      .toBe('What it is about.');
  });

  it('keeps the 404 page out of search results, and only that page', async () => {
    await router.navigateByUrl('/no/such/page');
    expect(meta('name="robots"')).toBe('noindex');

    await router.navigateByUrl('/');
    expect(meta('name="robots"')).toBeUndefined();
  });
});
