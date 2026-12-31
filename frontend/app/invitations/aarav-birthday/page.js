import AaravBirthdayInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/aarav-birthday');

export default function Page() {
  return <AaravBirthdayInvitation />;
}
