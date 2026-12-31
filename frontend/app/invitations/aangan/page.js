import AanganInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/aangan', { title: 'Aangan — Wedding Invitation', description: 'A garden courtyard wedding invitation for Ali and Fatima.' });

export default function AanganPage() { return <AanganInvitation />; }
