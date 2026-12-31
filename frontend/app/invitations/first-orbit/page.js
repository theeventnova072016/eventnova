import FirstOrbitInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/first-orbit', { title: 'First Orbit · First Birthday Invitation | EventNova', description: 'A little astronaut is turning one. Join us for a first birthday adventure among the stars.' });

export default function Page() {
  return <FirstOrbitInvitation />;
}
