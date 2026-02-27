import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AutoDJ Pro',
  description: 'Upload songs and generate professional automatic DJ mixes instantly.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
