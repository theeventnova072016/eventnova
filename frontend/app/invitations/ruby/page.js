import RubyInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/ruby', { title: 'Ali & Fatima — Wedding Invitation', description: 'A burgundy and rose wedding invitation for Ali and Fatima.' });

export default function RubyPage() {
  return <RubyInvitation />;
}
