import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EventOS — AI-Powered Event Operating System',
  description: 'Plan Smart. Monitor Live. Execute Better.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}