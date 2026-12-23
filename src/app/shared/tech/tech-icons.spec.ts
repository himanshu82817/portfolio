import { techIcon } from './tech-icons';

describe('techIcon', () => {
  it('finds the logo for a technology as it is written on the site', () => {
    for (const name of [
      'TypeScript', 'Go', 'C++', 'Node.js', 'NestJS 11', 'MongoDB', 'Mongoose 9', 'PostgreSQL',
      'Redis', 'GCP Pub/Sub', 'Google Cloud Run', 'Cloud Storage', 'Docker', 'GitHub Actions',
      'Angular 21', 'RxJS', 'NgRx', 'Tailwind CSS 4', 'React Native', 'WebRTC', 'FFmpeg',
      'GitHub', 'LeetCode', 'LinkedIn', 'Kotlin', 'JavaScript',
    ]) {
      expect(techIcon(name)?.kind).withContext(name).toBe('logo');
    }
  });

  it('picks the specific product over the family it belongs to', () => {
    const logo = (name: string) => {
      const icon = techIcon(name);
      return icon?.kind === 'logo' ? icon.path : null;
    };
    expect(logo('GitHub Actions')).not.toBe(logo('GitHub'));
    expect(logo('GCP Pub/Sub')).not.toBe(logo('GCP Cloud Run'));
    expect(logo('NgRx')).not.toBe(logo('Angular'));
    expect(logo('Go')).not.toBe(logo('Google Cloud Run'));
  });

  it('uses a plain symbol where the icon set has no logo', () => {
    expect(techIcon('AWS (EC2, S3, CloudFront)')).toEqual({ kind: 'symbol', name: 'cloud' });
    expect(techIcon('SQL Server')).toEqual({ kind: 'symbol', name: 'database' });
    expect(techIcon('SQL')).toEqual({ kind: 'symbol', name: 'database' });
  });

  it('gives a practice no icon rather than inventing one', () => {
    for (const name of ['REST APIs', 'Microservices', 'System design', 'Concurrency', 'RBAC', 'Signals']) {
      expect(techIcon(name)).withContext(name).toBeNull();
    }
  });

  it('draws near-black and near-white logos in the text colour, so both themes show them', () => {
    const colour = (name: string) => {
      const icon = techIcon(name);
      return icon?.kind === 'logo' ? icon.color : null;
    };
    expect(colour('GitHub')).toBe('currentColor');
    expect(colour('TypeScript')).toBe('#3178C6');
  });
});
