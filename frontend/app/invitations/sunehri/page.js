import SunehriInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/sunehri', { title: 'Sunehri — Wedding Invitation', description: 'A candlelit gold wedding invitation for Ali and Fatima.' });

export default function SunehriPage() { return <SunehriInvitation />; }
