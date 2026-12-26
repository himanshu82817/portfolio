import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ExperienceComponent } from './experience.component';

describe('ExperienceComponent', () => {
  let fixture: ComponentFixture<ExperienceComponent>;
  let el: HTMLElement;
  const items = () => Array.from(el.querySelectorAll('details'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExperienceComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(ExperienceComponent);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  it('renders every role once, in order, each with its heading in the summary', () => {
    const roles = items().map(d => d.querySelector('summary h3')!.textContent!);
    const jobs = fixture.componentInstance.experiences;
    expect(roles.length).toBe(jobs.length);
    jobs.forEach((job, i) => {
      expect(roles[i]).toContain(job.role);
      expect(roles[i]).toContain(job.company);
    });
  });

  it('keeps a closed role\'s text in the document, for search and find-in-page', () => {
    fixture.componentInstance.open.set(null);
    fixture.detectChanges();
    for (const job of fixture.componentInstance.experiences) {
      expect(el.textContent).toContain(job.summary);
    }
  });

  it('puts the roles in one exclusive group, so the browser opens one at a time', () => {
    const names = new Set(items().map(d => d.getAttribute('name')));
    expect(names.size).toBe(1);
    expect([...names][0]).toBeTruthy();
  });

  it('shows at most one role open, following the open signal', () => {
    fixture.componentInstance.open.set(1);
    fixture.detectChanges();
    expect(items().map(d => d.open)).toEqual([false, true, false, false]);
  });

  it('follows the browser when a role is opened or closed there', () => {
    const component = fixture.componentInstance;
    component.open.set(0);
    const [first, second] = items();

    second.open = true;
    component.onToggle(1, { target: second } as unknown as Event);
    expect(component.open()).toBe(1);

    // The browser closes the previous one and reports it; that must not undo it.
    first.open = false;
    component.onToggle(0, { target: first } as unknown as Event);
    expect(component.open()).toBe(1);

    second.open = false;
    component.onToggle(1, { target: second } as unknown as Event);
    expect(component.open()).toBeNull();
  });
});
