import BlackVelvetMehndi from './page-client';
import { templateMetadata } from '@/lib/template-metadata';

export const metadata = templateMetadata('/invitations/black-velvet-mehndi', { title: 'Hassan & Mahnoor — Mehndi', description: 'A candlelit mehndi invitation for Hassan and Mahnoor.' });

export default function Page() { return <BlackVelvetMehndi />; }
