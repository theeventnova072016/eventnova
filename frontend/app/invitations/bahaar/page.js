import BahaarInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/bahaar', { title: 'Bahaar | Ali & Fatima', description: 'A garden inspired wedding invitation for Ali and Fatima.' });

export default function Page() { return <BahaarInvitation />; }
