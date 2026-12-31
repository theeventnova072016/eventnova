import BirthdayInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/birthday-celebration');

export default function Page() {
  return <BirthdayInvitation />;
}
