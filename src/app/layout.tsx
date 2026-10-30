import type { Metadata, Viewport } from 'next';
import '@fontsource/noto-sans-malayalam/400.css';
import '@fontsource/noto-sans-malayalam/600.css';
import '@fontsource/noto-sans-malayalam/700.css';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'DYFI Travel Club',
  description: 'Nayattupara Mekhala Committee holiday trips',
  manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = {
  themeColor: '#0077B6',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">{children}</body>
    </html>
  );
}