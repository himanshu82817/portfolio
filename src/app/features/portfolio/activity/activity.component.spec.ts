import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivityComponent } from './activity.component';

describe('ActivityComponent', () => {
  let fixture: ComponentFixture<ActivityComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ActivityComponent] }).compileComponents();
    fixture = TestBed.createComponent(ActivityComponent);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  it('draws a heatmap for each source that has data on file', () => {
    const panels = fixture.componentInstance.panels;
    expect(panels.length).withContext('the committed data file has both').toBe(2);
    expect(el.querySelectorAll('article').length).toBe(panels.length);
    expect(el.querySelector('section#activity h2')).toBeTruthy();
  });

  it('describes each picture once instead of exposing hundreds of squares', () => {
    const charts = Array.from(el.querySelectorAll('svg[role="img"]'));
    expect(charts.length).toBe(2);
    for (const chart of charts) {
      expect(chart.getAttribute('aria-label')!.length).toBeGreaterThan(20);
      expect(chart.querySelectorAll('rect').length).toBeGreaterThan(360);
    }
  });

  it('links each heatmap to the profile it came from', () => {
    const hrefs = Array.from(el.querySelectorAll<HTMLAnchorElement>('h3 a')).map(a => a.href);
    expect(hrefs.some(href => href.includes('github.com/'))).toBeTrue();
    expect(hrefs.some(href => href.includes('leetcode.com/'))).toBeTrue();
  });

  it('shades every square with one of the five levels', () => {
    const levels = fixture.componentInstance.levelClass;
    el.querySelectorAll('svg[role="img"] rect').forEach(rect => {
      expect(levels).toContain(rect.getAttribute('class')!);
    });
  });
});
