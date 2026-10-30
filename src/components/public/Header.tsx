import Link from 'next/link';
import NavLinks from './NavLinks';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      {/* Phone: logo and admin icon on row one, navigation on row two. sm and up: one row. */}
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 px-4 py-2">
        <Link href="/" aria-label="DYFI Travel Club" className="order-1 flex-none">
          {/* The logo image already contains the club name, so no text label here */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo/logo.png" alt="DYFI Travel Club" className="h-11 w-auto" />
        </Link>

        <div className="order-3 w-full sm:order-2 sm:ml-auto sm:w-auto">
          <NavLinks />
        </div>

        <Link
          href="/admin"
          title="Admin login"
          aria-label="Admin login"
          className="order-2 ml-auto flex h-11 w-11 items-center justify-center rounded-full text-slate-300 transition hover:bg-mist hover:text-ocean sm:order-3 sm:ml-0"
        >
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
        </Link>
      </div>
    </header>
  );
}