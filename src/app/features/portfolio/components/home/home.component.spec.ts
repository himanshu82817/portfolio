import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PUBLISHED_CASE_STUDIES } from '../../case-studies/data/published';
import { FEATURED_WORK, HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  it('has exactly one h1, and it names the person and the role', () => {
    const headings = el.querySelectorAll('h1');
    expect(headings.length).withContext('one page, one top-level heading').toBe(1);
    expect(headings[0].textContent).toContain('Himanshu Sehlangia');
    expect(headings[0].textContent).toContain('Backend Engineer');
  });

  it('holds every section the nav and the old page addresses point at', () => {
    for (const id of ['about', 'experience', 'activity', 'work', 'contact']) {
      expect(el.querySelector(`section#${id}`)).withContext(`#${id}`).toBeTruthy();
    }
  });

  it('never skips a heading level', () => {
    const levels = Array.from(el.querySelectorAll('h1, h2, h3, h4')).map(h => +h.tagName[1]);
    levels.forEach((level, i) => {
      if (i === 0) return;
      expect(level - levels[i - 1])
        .withContext(`heading ${i + 1} jumps from h${levels[i - 1]} to h${level}`)
        .toBeLessThanOrEqual(1);
    });
  });

  it('only features case studies that are published', () => {
    // The list is written out by hand so the home page does not load every case
    // study's text. This is what stops it linking to a draft or a removed page.
    const published = PUBLISHED_CASE_STUDIES.filter(study => study.published).map(s => s.slug);
    for (const item of FEATURED_WORK) {
      expect(published).withContext(item.slug).toContain(item.slug);
    }
  });
});
