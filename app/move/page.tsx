import type { Metadata } from 'next';
import OfferPage from '@/components/funnel/OfferPage';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Land Ready | Move to London', description: 'A personal London home search and relocation service. Your London Home & Life Map is included.', alternates: { canonical: '/move' } };
export default OfferPage;
