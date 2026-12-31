import './globals.css';
import { getSiteUrl } from '@/lib/site-url';

export const metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: 'EventNova — Every event starts here',
  description: 'Discover events and invitation designs for weddings, birthdays, and gatherings.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}