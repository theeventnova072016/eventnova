import AmaraAfterglowInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/amara-afterglow', { title: 'Amara Afterglow Dinner | EventNova', description: 'An intimate candlelit birthday dinner invitation for Amara’s thirtieth.' });

export default function Page() {
  return <AmaraAfterglowInvitation />;
}
