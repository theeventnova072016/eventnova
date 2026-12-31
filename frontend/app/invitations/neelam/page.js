import NeelamInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/neelam', { title: 'Neelam — Wedding Invitation', description: 'An after-dark garden invitation for Ali and Fatima.' });

export default function NeelamPage() { return <NeelamInvitation />; }
