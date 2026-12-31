import FirstBloomInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/first-bloom', { title: 'First Bloom · First Birthday Invitation | EventNova', description: 'A little flower is turning one. Celebrate her first birthday in a storybook garden.' });

export default function Page() {
  return <FirstBloomInvitation />;
}
