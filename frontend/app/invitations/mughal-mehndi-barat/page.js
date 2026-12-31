import MughalMehndiBarat from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/mughal-mehndi-barat', { title: 'Sana & Faraz — Wedding Invitation', description: 'A Mughal inspired Mehndi and Barat invitation for Sana and Faraz.' });

export default function Page() { return <MughalMehndiBarat />; }
