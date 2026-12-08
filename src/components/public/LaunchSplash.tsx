'use client';

import { useEffect, useState } from 'react';

export default function LaunchSplash() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, 2800);

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, 3400);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-white px-6 text-center transition-opacity duration-500 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex w-full max-w-2xl flex-col items-center space-y-6">
        {/* Large Club Logo with explicit width and height */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo/logo.png"
          alt="DYFI Travel Club"
          className="h-auto w-[300px] max-w-[85vw] object-contain sm:w-[460px]"
        />

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-ocean sm:text-sm">
            DYFI Nayattupara Mekhala Committee
          </p>
          <h2 className="text-2xl font-bold text-deep sm:text-4xl">
            Official Website Launch
          </h2>
        </div>

        {/* Animated Sand Timer */}
        <div className="flex flex-col items-center gap-3 pt-2">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-mist shadow-sm">
            <svg
              viewBox="0 0 24 24"
              className="h-9 w-9 animate-spin text-ocean"
              style={{ animationDuration: '2.4s' }}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 22h14" />
              <path d="M5 2h14" />
              <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
              <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
            </svg>
          </div>
          <p className="text-xs font-medium tracking-wide text-slate-500 sm:text-sm">
            Explore Together, Discover Beyond...
          </p>
        </div>

        <button
          type="button"
          onClick={() => setVisible(false)}
          className="mt-4 rounded-full border border-slate-200 px-6 py-2 text-xs font-semibold text-slate-500 transition hover:border-ocean hover:text-ocean"
        >
          Skip Intro →
        </button>
      </div>
    </div>
  );
}