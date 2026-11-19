import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'IntelliGarden',
  description: 'AI-powered home gardening assistant: diagnose plants, get weather-aware care advice and keep your garden on schedule.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#3E6B4D' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
