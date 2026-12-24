import './globals.css';

export const metadata = {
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