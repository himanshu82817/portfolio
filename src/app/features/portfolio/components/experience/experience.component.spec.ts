import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ExperienceComponent, groupIntoScreens } from './experience.component';

describe('groupIntoScreens', () => {
  const long = (name: string) => ({ name, highlights: ['one'] });
  const short = (name: string) => ({ name, highlights: [] });
  const names = (screens: { name: string }[][]) => screens.map(s => s.map(j => j.name));

  it('gives a role with highlights a screen of its own', () => {
    expect(names(groupIntoScreens([long('a'), long('b')]))).toEqual([['a'], ['b']]);
  });

  it('lets short roles that follow each other share a screen', () => {
    expect(names(groupIntoScreens([long('a'), short('b'), short('c')]))).toEqual([
      ['a'],
      ['b', 'c'],
    ]);
  });

  it('keeps the order: short roles either side of a long one do not merge', () => {
    expect(names(groupIntoScreens([short('a'), long('b'), short('c')]))).toEqual([
      ['a'],
      ['b'],
      ['c'],
    ]);
  });
});

describe('ExperienceComponent', () => {
  let fixture: ComponentFixture<ExperienceComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExperienceComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(ExperienceComponent);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  it('renders every role exactly once, however the screens are split', () => {
    const roles = Array.from(el.querySelectorAll('article h3')).map(h => h.textContent!.trim());
    expect(roles).toEqual(fixture.componentInstance.experiences.map(job => job.role));
  });

  it('keeps every piece of content inside a screen', () => {
    // With mandatory snapping, anything between two screens can never be scrolled
    // to rest: every element with text must sit inside one, or be the heading
    // block that the first screen's snap position makes room for.
    const strays = Array.from(el.querySelectorAll('p, li, h3, a')).filter(
      node => !node.closest('[class*="snap-screen"], [class*="snap-head"]')
    );
    expect(strays.map(node => node.textContent!.trim().slice(0, 30))).toEqual([]);
  });

  it('hides the repeated section labels from assistive technology', () => {
    const labels = el.querySelectorAll('app-section-label');
    expect(labels.length).toBeGreaterThan(1);
    labels.forEach(label => expect(label.getAttribute('aria-hidden')).toBe('true'));
  });
});
