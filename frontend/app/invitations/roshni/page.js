import RoshniInvitation from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/roshni', { title: 'Roshni — Wedding Invitation', description: 'A garden wedding invitation beneath a canopy of lights.' });

export default function Page() { return <RoshniInvitation />; }
