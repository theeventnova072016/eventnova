import MithrilInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/mithril', { title: 'Mithril | Ali & Fatima', description: 'A wedding invitation for Ali and Fatima.' });

export default function Page() { return <MithrilInvitation />; }
