'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Layout from '@/components/Layout';
import UnifiedAssistant from '@/components/UnifiedAssistant';
function AskReloContent() {
  const question = useSearchParams().get('q') || '';
  return (
    <Layout>
      <main>
        <section className="editorial-hero">
          <span className="vertical-label">ASK RELO</span>
          <div>
            <p className="eyebrow">ASK RELO</p>
            <h1>ASK WHAT TO DO FIRST IN LONDON.</h1>
            <i />
            <p>
              Moving to London for work? Ask about areas, rental applications,
              schools or what to do first. You can ask five questions for free.
            </p>
          </div>
          <div style={{ minHeight: 560 }}>
            <UnifiedAssistant variant="embedded" initialQuestion={question} />
          </div>
        </section>
        <section className="programme">
          <h2>USE IT TO</h2>
          <div>
            {[
              [
                '01',
                'COMPARE',
                'Compare areas, journeys to work and everyday life.',
              ],
              ['02', 'GET READY', 'Work out what you need before applying for a rental home.'],
              [
                '03',
                'CONNECT',
                'Know when you need an official source or a qualified professional.',
              ],
            ].map(([n, t, p]) => (
              <article key={n}>
                <span>{n}</span>
                <h3>{t}</h3>
                <p>{p}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="mx-auto max-w-4xl px-6 py-14 text-center">
          <h2 className="font-serif text-3xl text-[#142e50]">Need someone to manage the move with you?</h2>
          <p className="mx-auto mt-4 max-w-2xl leading-7 text-[#4b5563]">Land Ready is our £4,500 rental move service. It includes your London Home &amp; Life Map, search support, viewings, offers and help settling in. Purchases are not open yet.</p>
          <a className="button button--gold mt-7 inline-flex" href="/move">SEE LAND READY</a>
        </section>
        <p
          style={{
            maxWidth: 850,
            margin: '50px auto',
            padding: '0 25px',
            lineHeight: 1.7,
            color: '#666',
          }}
        >
          Ask Relo gives general information and can make mistakes. Check legal,
          tax, immigration, school, financial and property decisions with the
          relevant official source or qualified professional.
        </p>
      </main>
    </Layout>
  );
}

export default function AskReloPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: 700 }} />}>
      <AskReloContent />
    </Suspense>
  );
}
