import SeharInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/sehar');

export default function SeharPage() {
  return <SeharInvitation />;
}
