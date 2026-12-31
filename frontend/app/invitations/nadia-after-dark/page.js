import NadiaAfterDarkInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/nadia-after-dark', { title: 'Nadia After Dark | EventNova', description: 'A rooftop birthday invitation for dinner, music and dancing under the stars.' });

export default function Page() {
  return <NadiaAfterDarkInvitation />;
}
