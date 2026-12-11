import Link from 'next/link';
import type { Metadata } from 'next';
import Layout from '@/components/Layout';

export const metadata: Metadata = {
  title: 'Land Ready | London rental move support',
  description:
    'Land Ready is a £4,500 rental move service for international professionals arriving in London. Prepare to apply, find a suitable home and settle in.',
  alternates: { canonical: '/move' },
};

const steps = [
  {
    number: '01',
    title: 'Get ready to apply',
    text: 'We learn what matters to you, create your London Home & Life Map and prepare your landlord-ready file.',
  },
  {
    number: '02',
    title: 'Find the right home',
    text: 'We search to an agreed brief, arrange suitable viewings and help you assess homes, make offers and negotiate.',
  },
  {
    number: '03',
    title: 'Get settled',
    text: 'Once a tenancy is agreed, we help coordinate the route to keys and the practical first steps of life in London.',
  },
];

export default function MovePage() {
  return (
    <Layout>
      <main className="bg-[#f7f4ed] text-[#142e50]">
        <section className="border-b border-[#d9d2c5] px-6 pb-20 pt-28 md:pt-36">
          <div className="mx-auto max-w-6xl">
            <p className="text-xs font-semibold uppercase tracking-[.22em] text-[#966521]">
              Land Ready / For international professionals arriving in London
            </p>
            <h1 className="mt-7 max-w-5xl font-serif text-5xl leading-[1.03] md:text-7xl">
              ARRIVE READY TO RENT IN LONDON.
            </h1>
            <p className="mt-7 max-w-3xl text-lg leading-8 text-[#45515d] md:text-xl">
              We help you prepare to apply, find a home that fits your work and
              daily life, and manage the move through to settling in.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link className="button button--gold" href="/ask-relo">
                ASK RELO ABOUT YOUR MOVE
              </Link>
              <a className="button button--ink" href="#how-it-works">
                SEE HOW LAND READY WORKS
              </a>
            </div>
            <p className="mt-5 max-w-2xl text-sm leading-6 text-[#5c6570]">
              Ask Relo is available now. Land Ready purchases are not open yet.
            </p>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-[1.2fr_.8fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.22em] text-[#966521]">
              One service, one clear price
            </p>
            <h2 className="mt-5 font-serif text-4xl md:text-5xl">Land Ready</h2>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-[#45515d]">
              Personal help with the rental search, viewings, offers and the
              practical steps of your move. We work with you whether you are
              moving alone, with a partner or with children.
            </p>
          </div>
          <div className="border border-[#caa65e] bg-white p-8">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#966521]">
              Rental move
            </p>
            <p className="mt-3 font-serif text-5xl">£4,500</p>
            <p className="mt-3 leading-7 text-[#45515d]">
              One fee for the agreed service. No monthly retainer.
            </p>
            <p className="mt-5 border-t border-[#e6dfd3] pt-5 leading-7 text-[#45515d]" id="map">
              Your London Home &amp; Life Map is included in week one. If you
              already paid £249 for the Map, that payment is credited against
              the £4,500 fee.
            </p>
          </div>
        </section>

        <section className="bg-white px-6 py-20" id="how-it-works">
          <div className="mx-auto max-w-6xl">
            <p className="text-xs font-semibold uppercase tracking-[.22em] text-[#966521]">
              What we do
            </p>
            <h2 className="mt-5 font-serif text-4xl md:text-5xl">A clear route from plan to keys.</h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {steps.map((step) => (
                <article className="border-t border-[#caa65e] pt-5" key={step.number}>
                  <span className="text-sm font-semibold text-[#966521]">{step.number}</span>
                  <h3 className="mt-4 font-serif text-2xl">{step.title}</h3>
                  <p className="mt-4 leading-7 text-[#45515d]">{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-20">
          <p className="text-xs font-semibold uppercase tracking-[.22em] text-[#966521]">
            Our search promise
          </p>
          <h2 className="mt-5 max-w-4xl font-serif text-4xl md:text-5xl">
            Eight weeks of active search support.
          </h2>
          <div className="mt-6 max-w-3xl space-y-4 text-lg leading-8 text-[#45515d]">
            <p>
              We agree a start date once your brief, budget and application
              documents are complete. During the search, we help arrange
              suitable viewings, support offers and negotiations, and send a
              written progress update each week.
            </p>
            <p>
              If you have not agreed a tenancy after eight weeks, we continue
              your search for two more weeks at no extra charge. The search
              ends after ten weeks unless we agree further work together.
            </p>
            <p className="text-base">
              A landlord decides whether to accept an application. We cannot
              guarantee a tenancy. If we fail to deliver an agreed part of our
              service, we will put it right or provide an appropriate refund.
              Your legal rights remain unchanged.
            </p>
          </div>
        </section>

        <section className="bg-[#142e50] px-6 py-20 text-white">
          <div className="mx-auto max-w-6xl md:flex md:items-end md:justify-between md:gap-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[.22em] text-[#e0b96c]">
                Start with a useful answer
              </p>
              <h2 className="mt-5 font-serif text-4xl md:text-5xl">Ask Relo about your move.</h2>
              <p className="mt-5 text-lg leading-8 text-white/85">
                Tell Relo when you are moving and what decision is hardest.
                The £100 Landlord-Ready File workshop is being prepared; its
                date and ticket sales will be announced when confirmed.
              </p>
            </div>
            <Link className="button button--gold mt-8 inline-flex md:mt-0" href="/ask-relo">
              ASK RELO
            </Link>
          </div>
        </section>
      </main>
    </Layout>
  );
}
