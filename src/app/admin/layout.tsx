import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Secretary Admin',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div lang="en" className="min-h-screen bg-mist">{children}</div>;
}