import DoorsOfMehr from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/doors-of-mehr', { title: 'Faraz & Sana — Wedding Invitation', description: 'Five days of wedding celebrations with Faraz and Sana in Lahore.' });

export default function Page() { return <DoorsOfMehr />; }
