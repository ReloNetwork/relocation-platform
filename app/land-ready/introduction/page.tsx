import Link from 'next/link';
import type { Metadata } from 'next';
import Layout from '@/components/Layout';
import FunnelSignup from '@/components/funnel/FunnelSignup';
import { getLandReadyConfig } from '@/lib/land-ready-server';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Meet Land Ready | Relo Network', alternates: { canonical: '/land-ready/introduction' } };
export default function IntroductionPage() {
  const { videoUrl } = getLandReadyConfig();
  return <Layout><main className="land-ready-page"><section className="land-ready-section land-ready-introduction">
    <p className="funnel-kicker">YOUR LONDON MOVE / LAND READY</p><h1>A clear path from planning to settling in.</h1>
    <p className="land-ready-lede">Discover how Land Ready supports your home search, starting with a personal London Home &amp; Life Map.</p>
    {videoUrl ? <video className="land-ready-video" controls preload="metadata" playsInline src={videoUrl} aria-label="Land Ready introduction" /> : <div className="land-ready-video-placeholder"><p className="funnel-kicker">MEET LAND READY</p><h2>Ready.<br />Right place.<br />Rooted.</h2><p>Our video introduction is being prepared. You can read the full offer now.</p></div>}
    <div className="funnel-actions"><Link className="funnel-button" href="/land-ready">Read the Land Ready offer</Link><Link className="funnel-button funnel-button-outline" href="/workshop">Explore the workshop</Link></div>
    <FunnelSignup source="sales-video" />
  </section></main></Layout>;
}
