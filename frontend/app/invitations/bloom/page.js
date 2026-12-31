import BloomInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/bloom');

export default function Page() {
  return <BloomInvitation />;
}
