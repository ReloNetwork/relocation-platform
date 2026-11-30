import Image from 'next/image';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { LAND_READY } from '@/lib/land-ready';
import { getLandReadyConfig } from '@/lib/land-ready-server';

export default function OfferPage() {
  const config = getLandReadyConfig();
  return <Layout><main className="land-ready-page">
    <section className="land-ready-hero">
      <div><p className="funnel-kicker">RELO NETWORK / LAND READY</p>
        <h1>Your London move.<br /><em>Considered from the start.</em></h1>
        <p className="land-ready-lede">A personal home search and relocation service for international professionals, solo movers, couples and families.</p>
        <p>Choose the right area. Prepare your search. Settle into the life around your new home.</p>
        <div className="funnel-actions"><Link href="#offer" className="funnel-button">Read the offer</Link><Link href="/ask-relo" className="funnel-button funnel-button-outline">Start with Ask Relo</Link></div>
      </div>
      <div className="land-ready-hero-image"><Image src="/images/editorial/london-street-hero.webp" alt="London homes on a residential street" fill priority sizes="(max-width: 800px) 100vw, 45vw" /></div>
    </section>
    <section className="land-ready-section" id="offer">
      <p className="funnel-kicker">ONE MOVE / THREE MILESTONES</p><h2>Ready. Right place. Rooted.</h2>
      <div className="land-ready-grid">
        <article><span className="land-ready-number">01</span><h3>Ready</h3><p>Your London Home &amp; Life Map is included as the first part of Land Ready. We compare up to three areas, recommend a starting point and explain the choice in a personal video walkthrough.</p><p>Then we prepare your search brief and the documents and questions relevant to a rental or purchase.</p></article>
        <article><span className="land-ready-number">02</span><h3>Right place</h3><p>A home search shaped around your priorities, budget and daily journeys, with agreed viewings and support through the offer process.</p><p>Hotels and serviced accommodation can form part of the plan when you need time before choosing your longer-term home.</p></article>
        <article><span className="land-ready-number">03</span><h3>Rooted</h3><p>Practical settling-in support for everyone moving, from everyday arrangements to the people and places that help London feel familiar.</p><p>A plan for your first 90 days connects your new home with your life around it.</p></article>
      </div>
    </section>
    <section className="land-ready-map" id="home-life-map"><div className="land-ready-section">
      <p className="funnel-kicker">INCLUDED IN LAND READY</p><h2>Your London Home &amp; Life Map.</h2>
      <p className="land-ready-lede">Before the search, a clear view of the life you want to lead.</p>
      <ul className="land-ready-inclusions"><li>An interactive brief around your household and priorities.</li><li>A comparison of up to three London areas and a recommended starting point.</li><li>A personal video walkthrough of your recommendation.</li><li>One follow-up question within seven days of receiving your Map.</li></ul>
      <p>The Map is part of your Land Ready move. There is no separate £249 purchase.</p>
    </div></section>
    <section className="land-ready-section" id="prices"><p className="funnel-kicker">YOUR LAND READY MOVE</p><h2>One service, shaped around your search.</h2>
      <div className="land-ready-price-grid">
        <article><p className="funnel-kicker">RENT IN LONDON</p><h3>Land Ready</h3><p className="land-ready-price">£{LAND_READY.rentalPrice.toLocaleString('en-GB')}</p><p>Your Map, rental search, viewing support, offer coordination and settling-in plan.</p>
          {config.rentalCheckout ? <a className="funnel-button" href={config.rentalCheckout}>Continue to secure checkout</a> : <p className="land-ready-availability">Booking opens soon. Read the service details below.</p>}</article>
        <article><p className="funnel-kicker">BUY IN LONDON</p><h3>Land Ready Buy</h3><p className="land-ready-price">£{LAND_READY.buyPrice.toLocaleString('en-GB')}</p><p>The same three milestones, with a purchase search and coordination over a longer agreed period.</p>
          {config.buyCheckout ? <a className="funnel-button" href={config.buyCheckout}>Continue to secure checkout</a> : <p className="land-ready-availability">Booking opens soon. Read the service details below.</p>}</article>
      </div>
      <div className="land-ready-faq">
        <details open><summary>What will we agree before you pay?</summary><p>Your service fee, tax treatment, payment schedule, search area, viewing scope, time window and support arrangements will be stated in your service agreement. Purchases open once these details are confirmed.</p></details>
        <details><summary>What costs sit outside the service?</summary><p>Rent, tenancy deposits, property purchase costs, temporary accommodation, legal and mortgage advice, moving costs and third-party services are separate unless expressly included in your agreement.</p></details>
        <details><summary>Can you guarantee a home or a landlord’s approval?</summary><p>We prepare and support your search. Landlord decisions, referencing, availability, mortgage decisions and legal completion depend on third parties. Any extension of support will be set out in your service agreement.</p></details>
        <details><summary>How does Ask Relo fit?</summary><p>Start with three free introductory questions. Land Ready combines your personal guide with practical planning. Any client-specific Ask Relo access will be confirmed in your service agreement.</p></details>
      </div>
    </section>
    <section className="land-ready-closing"><p className="funnel-kicker">YOUR FIRST STEP</p><h2>Bring your London questions.</h2><p>Ask Relo helps you make sense of your options and find the next step for your timing.</p><div className="funnel-actions"><Link href="/ask-relo" className="funnel-button">Ask Relo</Link><Link href="/workshop" className="funnel-button funnel-button-outline">Explore the £100 workshop</Link></div></section>
  </main></Layout>;
}
