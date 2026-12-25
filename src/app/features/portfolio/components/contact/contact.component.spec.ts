import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SITE } from '../../../../core/site.config';
import { ContactComponent } from './contact.component';

describe('ContactComponent', () => {
  let fixture: ComponentFixture<ContactComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ContactComponent] }).compileComponents();
    fixture = TestBed.createComponent(ContactComponent);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  it('is a section of the home page that the nav can scroll to', () => {
    const section = el.querySelector('section#contact');
    expect(section).withContext('the nav links to /#contact').toBeTruthy();
    expect(section!.querySelector('h2')).withContext('the home page has the only h1').toBeTruthy();
    expect(el.querySelector('h1')).toBeNull();
  });

  it('offers email and phone as real links with the address as their text', () => {
    const mail = el.querySelector<HTMLAnchorElement>(`a[href="mailto:${SITE.email}"]`);
    const tel = el.querySelector<HTMLAnchorElement>(`a[href="tel:${SITE.phone}"]`);

    expect(mail).toBeTruthy();
    expect(mail!.textContent).toContain(SITE.email);
    expect(tel).toBeTruthy();
    expect(tel!.textContent).toContain(SITE.phone);
  });

  it('says how to get in touch without advertising a job search', () => {
    expect(el.textContent).not.toMatch(/open to|roles|relocat|hire/i);
  });

  it('opens every link that leaves the site in a new tab', () => {
    const external = Array.from(el.querySelectorAll<HTMLAnchorElement>('a')).filter(
      a => !/^(mailto|tel):/.test(a.getAttribute('href') ?? '')
    );
    expect(external.length).toBeGreaterThan(1);
    for (const link of external) {
      expect(link.target).withContext(link.href).toBe('_blank');
      expect(link.rel).withContext(link.href).toContain('noopener');
    }
  });

  it('links the profiles that corroborate who this is', () => {
    const hrefs = Array.from(el.querySelectorAll<HTMLAnchorElement>('a')).map(a => a.href);
    expect(hrefs).toContain(SITE.social.linkedin);
    expect(hrefs).toContain(SITE.social.github);
  });
});
