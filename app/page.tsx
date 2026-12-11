import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import Layout from '@/components/Layout';
import HomepageLead from '@/components/editorial/HomepageLead';
import HorizontalIntelligence from '@/components/editorial/HorizontalIntelligence';
import AskReloBand from '@/components/editorial/AskReloBand';
import {
  getActiveHomepageEditorialCampaign,
  homepageEditorialCampaign,
} from '@/lib/homepage-editorial';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export default function HomePage() {
  const activeCampaign = getActiveHomepageEditorialCampaign(
    homepageEditorialCampaign
  );

  return (
    <Layout>
      <main>
        <HomepageLead campaign={activeCampaign} />
        <section className="home-intro">
          <div>
            <p className="eyebrow">THE RELO NETWORK</p>
            <h2>
              MAKE LONDON
              <br />
              WORK FOR YOU.
            </h2>
            <p>
              Arriving in London for work? Ask Relo what to do first. Land Ready
              gives you personal help with your rental search and the move into
              your new home.
            </p>
            <div className="home-intro__actions">
              <Link className="button button--gold" href="/ask-relo">
                ASK RELO
              </Link>
              <Link className="button button--ink" href="/move">
                SEE LAND READY
              </Link>
            </div>
          </div>
          <Image
            src="/images/editorial/london-interior.webp"
            alt="A calm London interior"
            width={1000}
            height={1200}
          />
        </section>
        <HorizontalIntelligence />
        <section className="programme">
          <h2>HOW WE CAN HELP.</h2>
          <div>
            {[
              [
                '01',
                'ASK RELO',
                'Ask about areas, rental applications, schools or what to do first. Five questions are free.',
                '/ask-relo',
                'Ask Relo',
              ],
              [
                '02',
                'LAND READY',
                'Personal help with your London rental move, from preparation and search to settling in. Purchases are not open yet.',
                '/move',
                'See Land Ready',
              ],
              [
                '03',
                'READ ABOUT LONDON',
                'Read practical London guides. Join The London Brief only if you want it by email.',
                '/journal',
                'Read the Journal',
              ],
            ].map(([n, t, p, href, action]) => (
              <article key={n}>
                <span>{n}</span>
                <h3>{t}</h3>
                <p>{p}</p>
                <Link className="editorial-grid__link" href={href}>
                  {action} <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        </section>
        <section className="living-index">
          <h2>LIVING INDEX</h2>
          <div className="index-table">
            {[
              '',
              'NOTTING HILL',
              'KENSINGTON',
              'CLERKENWELL',
              'BATTERSEA',
              'FEEL',
              'Colourful and relaxed',
              'Classic and central',
              'Creative and walkable',
              'Modern and riverside',
              'GOOD FOR',
              'Families and weekends',
              'Museums and green space',
              'Short City journeys',
              'New homes and parks',
              'CHECK',
              'Crowds and transport',
              'Rent and building type',
              'Noise street by street',
              'Your exact commute',
              'NEXT STEP',
              'Walk your daily route',
              'Compare the side streets',
              'Visit after work',
              'Try a full weekend',
            ].map((v, i) => (
              <div className={i % 5 === 0 ? 'row-label' : ''} key={`${v}-${i}`}>
                {v}
              </div>
            ))}
          </div>
        </section>
        <section className="landing-panel">
          <h2>
            LAND
            <br />
            READY.
          </h2>
          <div className="landing-signup landing-signup--paused">
            <p>One clear service for your London rental move, with the London Home &amp; Life Map included in week one.</p>
            <Link href="/move">SEE HOW LAND READY WORKS →</Link>
          </div>
        </section>
        <AskReloBand />
      </main>
    </Layout>
  );
}
