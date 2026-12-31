import ZareenInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/zareen', { title: 'Ali & Fatima — Walima Invitation', description: 'A champagne and ivory Walima invitation for Ali and Fatima.' });

export default function ZareenPage() { return <ZareenInvitation />; }
