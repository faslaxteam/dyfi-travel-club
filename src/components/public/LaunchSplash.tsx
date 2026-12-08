'use client';

import { useEffect, useState } from 'react';

export default function LaunchSplash() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, 19500);

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, 20000);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  const handleLaunchNow = () => {
    setFading(true);
    setTimeout(() => {
      setVisible(false);
    }, 450);
  };

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-white px-6 pb-12 text-center transition-opacity duration-500 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex w-full max-w-2xl flex-col items-center justify-center space-y-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo/logo.png"
          alt="DYFI Travel Club"
          className="h-auto w-[300px] max-w-[85vw] object-contain sm:w-[440px]"
        />

        <div className="space-y-1.5">
          <p className="inline-block rounded-full bg-red-50 px-4 py-1 text-xs font-extrabold uppercase tracking-[0.18em] text-red-600 sm:text-sm">
            DYFI Nayattupara Mekhala Committee
          </p>
          <h2 className="text-xl font-bold text-slate-900 sm:text-3xl">
            Official Website Launch
          </h2>
        </div>

        {/* Centered White & Red Inauguration Card */}
        <div className="w-full max-w-xl overflow-hidden rounded-2xl border-2 border-red-600 bg-white shadow-lg">
          <div className="bg-red-600 px-4 py-2 text-white">
            <p className="text-sm font-bold tracking-wide sm:text-base">
              ഉദ്‌ഘാടനം
            </p>
          </div>
          <div className="px-6 py-5 sm:px-10 sm:py-6">
            <p className="text-2xl font-extrabold text-red-700 sm:text-3xl">
              സ: സി വി ശശീന്ദ്രൻ
            </p>
            <p className="mt-1.5 text-base font-semibold text-slate-800 sm:text-lg">
              സിപിഐ(എം) കണ്ണൂർ ജില്ലാ കമ്മിറ്റി അംഗം
            </p>
          </div>
        </div>

        {/* Rotating Red Sand Timer */}
        <div className="flex flex-col items-center gap-2 pt-1">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-red-200 bg-red-50 shadow-sm">
            <svg
              viewBox="0 0 24 24"
              className="h-8 w-8 animate-spin text-red-600"
              style={{ animationDuration: '2.4s' }}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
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
          <p className="text-xs font-medium tracking-wide text-slate-600 sm:text-sm">
            Explore Together, Discover Beyond...
          </p>
        </div>

        <button
          type="button"
          onClick={handleLaunchNow}
          className="mt-1 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-red-600 to-red-700 px-10 py-4 text-base font-bold text-white shadow-lg transition hover:scale-105 hover:brightness-110 sm:text-lg"
        >
          <span>Launch Website</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      {/* Subtle Agency Credit at the Bottom */}
      <div className="absolute inset-x-0 bottom-4 text-center">
        <p className="text-xs text-slate-400">
          Designed and developed by{' '}
          <a
            href="https://www.faslax.in"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-slate-600 no-underline hover:text-red-600"
          >
            FasLax
          </a>
        </p>
      </div>
    </div>
  );
}