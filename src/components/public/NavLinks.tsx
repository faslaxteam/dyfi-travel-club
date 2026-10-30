'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Home', active: (p: string) => p === '/' },
  { href: '/#trips', label: 'Trips', active: (p: string) => p.startsWith('/trips') },
  { href: '/contact', label: 'Contact', active: (p: string) => p === '/contact' },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`flex min-h-[44px] items-center rounded-full px-3 text-sm font-medium sm:text-base ${
            l.active(pathname) ? 'bg-mist text-ocean' : 'text-deep hover:bg-mist'
          }`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}