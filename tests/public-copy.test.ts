import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const roots = ['app', 'components', 'lib'];
const sourcePattern = /\.(?:ts|tsx)$/;

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory()
      ? sourceFiles(path)
      : sourcePattern.test(path)
        ? [path]
        : [];
  });
}

describe('website copy', () => {
  it('contains no em dash characters', () => {
    const offenders = roots
      .flatMap(sourceFiles)
      .filter((path) => readFileSync(path, 'utf8').includes('\u2014'));

    expect(offenders).toEqual([]);
  });

  it('does not present Ask Relo as a beta product', () => {
    const offenders = roots
      .flatMap(sourceFiles)
      .filter((path) => /ask relo\s*(?:\/\s*)?beta/i.test(readFileSync(path, 'utf8')));

    expect(offenders).toEqual([]);
  });

  it('does not repeat unsupported launch claims on approved public pages', () => {
    const publicFiles = [
      'app/page.tsx',
      'app/move/page.tsx',
      'app/contact/page.tsx',
      'app/ask-relo/page.tsx',
      'app/executive-intake/page.tsx',
      'app/newsletter/page.tsx',
      'app/partner-application/page.tsx',
      'components/editorial/CinematicJourney.tsx',
      'components/editorial/HorizontalIntelligence.tsx',
    ];
    const copy = publicFiles
      .map((path) => readFileSync(path, 'utf8'))
      .join('\n');

    expect(copy).not.toMatch(/24\s*\/\s*7/i);
    expect(copy).not.toMatch(/fortune 500/i);
    expect(copy).not.toMatch(/2,500\+?\s+(?:readers|subscribers|members)/i);
    expect(copy).not.toMatch(/reply within (?:two|2) hours/i);
  });

  it('points visitors to Ask Relo and the current Land Ready offer', () => {
    const move = readFileSync('app/move/page.tsx', 'utf8');
    const home = readFileSync('app/page.tsx', 'utf8');
    const homepageLead = readFileSync(
      'components/editorial/HomepageLead.tsx',
      'utf8'
    );
    const homepageCampaign = readFileSync('lib/homepage-editorial.ts', 'utf8');

    expect(move).toContain('href="/ask-relo"');
    expect(move).not.toMatch(/£4,500|£249|£100|£15,000/);
    expect(move).toContain('purchases are not open yet');
    expect(home).toContain('<HomepageLead campaign={activeCampaign} />');
    expect(homepageLead).toContain('return <CinematicJourney />');
    expect(homepageLead).toContain('{campaign.disclosure} with');
    expect(homepageLead).toMatch(
      /Ask Relo recommendations\s+remain guided by each reader's needs\./
    );
    expect(move).toContain('ARRIVE READY TO RENT IN LONDON.');
    expect(move).not.toContain('YOU DO NOT PAY BEFORE WE UNDERSTAND YOUR MOVE.');
    expect(homepageCampaign).toContain(
      'homepageEditorialCampaign: HomepageEditorialCampaign | null = null'
    );
    expect(home).toContain('href="/move"');
    expect(home).not.toContain("'/executive-intake'");
    expect(home).toContain("'/ask-relo'");
    expect(home).toContain("'/journal'");
  });

  it('keeps offer prices off the public entry pages', () => {
    const publicEntryPages = [
      'app/page.tsx',
      'app/move/page.tsx',
      'app/ask-relo/page.tsx',
      'app/layout.tsx',
      'app/partner-application/page.tsx',
      'app/partner-application/media-pack/page.tsx',
    ];

    for (const path of publicEntryPages) {
      expect(readFileSync(path, 'utf8')).not.toMatch(/£[0-9][0-9,]*/);
    }
  });

  it('keeps the partner media pack inside the homepage brand palette', () => {
    const css = readFileSync('app/globals.css', 'utf8');
    const mediaPackCss = css.slice(
      css.indexOf('.partner-pack {'),
      css.indexOf('@media (max-width: 760px)')
    );

    expect(mediaPackCss).toContain('background: var(--blue)');
    expect(mediaPackCss).toContain('color: var(--navy)');
    expect(mediaPackCss).toContain('background: var(--red)');
    expect(mediaPackCss).not.toContain('#14291f');
    expect(mediaPackCss).not.toContain('#725449');
  });

  it('keeps the qualified client service private while making editorial space saleable', () => {
    const clientJourney = [
      'app/page.tsx',
      'app/move/page.tsx',
      'app/executive-intake/page.tsx',
      'components/GlobalNavigationFixed.tsx',
    ]
      .map((path) => readFileSync(path, 'utf8'))
      .join('\n');
    const editorialJourney = [
      'app/journal/page.tsx',
      'app/live/page.tsx',
      'app/discover/page.tsx',
      'app/network/page.tsx',
      'app/newsletter/page.tsx',
      'components/editorial/EditorialPartnershipBand.tsx',
      'components/editorial/JournalArticle.tsx',
    ]
      .map((path) => readFileSync(path, 'utf8'))
      .join('\n');

    expect(clientJourney).not.toMatch(/Executive London Setup/i);
    expect(clientJourney).not.toMatch(/£5,000 (?:service|concierge)/i);
    expect(editorialJourney).toContain('EditorialPartnershipBand');
    expect(editorialJourney).toContain('Partnerships are clearly identified');
    expect(editorialJourney).toContain('href="/ask-relo"');
    expect(editorialJourney).toContain('href="/partner-application"');
  });

  it('gives every approved Journal article its own canonical address', () => {
    const slugs = [
      'mayfair-guide',
      'marylebone-guide',
      'canary-wharf-guide',
      'american-school-london-guide',
      'london-property-trends-2025',
    ];

    for (const slug of slugs) {
      const page = readFileSync(`app/newsletter/${slug}/page.tsx`, 'utf8');
      expect(page).toContain(`canonical: '/newsletter/${slug}'`);
    }
  });

  it('gives every core public page a self-referencing canonical address', () => {
    const routes = [
      ['app/page.tsx', '/'],
      ['app/move/page.tsx', '/move'],
      ['app/live/page.tsx', '/live'],
      ['app/discover/page.tsx', '/discover'],
      ['app/network/page.tsx', '/network'],
      ['app/journal/page.tsx', '/journal'],
      ['app/about/page.tsx', '/about'],
      ['app/contact/page.tsx', '/contact'],
    ];

    for (const [path, canonical] of routes) {
      expect(readFileSync(path, 'utf8')).toContain(
        `alternates: { canonical: '${canonical}' }`
      );
    }
  });

  it('mounts exactly one floating Ask Relo assistant', () => {
    const floatingMounts = roots
      .flatMap(sourceFiles)
      .filter((path) =>
        readFileSync(path, 'utf8').includes(
          '<UnifiedAssistant variant="floating" />'
        )
      );

    expect(floatingMounts).toEqual([
      'components/editorial/PublicExperienceLayer.tsx',
    ]);

    const homepageJourney = readFileSync(
      'components/editorial/CinematicJourney.tsx',
      'utf8'
    );
    expect(homepageJourney).not.toContain('cinematic-ask');
  });
});
