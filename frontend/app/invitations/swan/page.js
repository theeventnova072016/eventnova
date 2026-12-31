import SwanInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/swan', { title: 'Ali & Fatima — Wedding Invitation', description: 'A watercolour wedding invitation for Ali and Fatima.' });

export default function SwanPage() {
  return <SwanInvitation />;
}
