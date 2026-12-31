import JhoomarInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/jhoomar', { title: 'Jhoomar — Wedding Invitation', description: 'An evening wedding invitation in velvet and crystal.' });

export default function Page() { return <JhoomarInvitation />; }
