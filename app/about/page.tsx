import Layout from '@/components/Layout';
import EditorialPage from '@/components/editorial/EditorialPage';
import type { Metadata } from 'next';
export const metadata: Metadata = {
  title: 'About',
  alternates: { canonical: '/about' },
};
export default function Page() {
  return (
    <Layout>
      <EditorialPage
        label="ABOUT"
        title="HELP FOR YOUR LONDON RENTAL MOVE."
        intro="We help international professionals arriving in London prepare to apply, find a suitable rental home and settle in. Start with Ask Relo, then see what Land Ready includes."
        image="/images/editorial/london-street-hero.webp"
        sectionTitle="HOW WE WORK"
        items={[
          {
            number: '01',
            title: 'Independent',
            text: 'We work for the person moving, with a rental brief shaped around their work, budget and daily life.',
          },
          {
            number: '02',
            title: 'Carefully checked',
            text: 'We explain the trade-offs and check important details before you make a decision.',
          },
          {
            number: '03',
            title: 'Easy to reach',
            text: 'Land Ready covers preparation, the search and practical settling-in support.',
          },
        ]}
      />
    </Layout>
  );
}
