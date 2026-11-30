import type { Metadata } from 'next';
import Link from 'next/link';
import Layout from '@/components/Layout';
import FunnelSignup from '@/components/funnel/FunnelSignup';
import { LAND_READY, londonDate } from '@/lib/land-ready';
import { getLandReadyConfig, workshopIsOpen } from '@/lib/land-ready-server';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'London Rental Ready Workshop | Relo Network', alternates: { canonical: '/workshop' } };
export default function WorkshopPage() {
  const config = getLandReadyConfig();
  const upcoming = config.workshopAt && Date.parse(config.workshopAt) > Date.now();
  const open = workshopIsOpen(config);
  return <Layout><main className="land-ready-page"><section className="land-ready-section land-ready-workshop">
    <p className="funnel-kicker">THE MONTHLY RELO WORKSHOP / £{LAND_READY.workshopPrice}</p>
    <h1>Prepare your London rental search.<br /><em>Before you land.</em></h1>
    <p className="land-ready-lede">A practical online workshop for international professionals, solo movers, couples and families. Leave with a clearer plan for your next steps.</p>
    <div className="land-ready-workshop-meta"><strong>{upcoming ? londonDate(config.workshopAt!) : 'Next date to be announced'}</strong><span>{upcoming ? `${new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short', timeZone: 'Europe/London' }).format(new Date(config.workshopAt!))} · 75 minutes · Online` : 'Online · 75 minutes'}</span></div>
    <div className="land-ready-grid"><article><h3>Your ready file</h3><p>Understand the affordability evidence, employment details and questions to prepare before you apply for a rental.</p></article><article><h3>Your search priorities</h3><p>Connect your budget, commute and household needs to the areas and homes worth considering.</p></article><article><h3>Your next steps</h3><p>Put the search in order, understand what needs checking and see where personal support could help.</p></article></div>
    <div className="land-ready-workshop-booking">
      {open ? <><p>£100 per ticket. Review the event details and terms before payment.</p><a className="funnel-button" href={config.workshopCheckout!}>Buy a £100 workshop ticket</a></> : <><h2>{config.registrationAt && Date.parse(config.registrationAt) > Date.now() && upcoming ? `Registration opens ${londonDate(config.registrationAt)}.` : 'Ticket sales are not open yet.'}</h2><p>You can register your interest below. This does not reserve a paid place.</p><FunnelSignup source="workshop" /></>}
      <p>The workshop provides general guidance. Individual landlord decisions, referencing and availability cannot be guaranteed.</p>
    </div>
    <aside className="funnel-next-step"><h3>Moving sooner, or buying?</h3><p>Explore Land Ready and read the full personal relocation offer now.</p><Link href="/land-ready/introduction" className="funnel-button">Explore Land Ready</Link></aside>
  </section></main></Layout>;
}
