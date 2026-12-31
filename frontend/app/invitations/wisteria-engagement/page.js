import WisteriaEngagement from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/wisteria-engagement', { title: 'Zara & Hamza — Engagement', description: 'A moonlit wisteria engagement invitation for Zara and Hamza.' });

export default function Page() {
  return <WisteriaEngagement />;
}
