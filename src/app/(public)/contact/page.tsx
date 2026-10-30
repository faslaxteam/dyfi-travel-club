import type { Metadata } from 'next';
import { getPublicConfig } from '@/lib/trips';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: `Contact Us | DYFI Travel Club` };

export default async function ContactPage() {
  const { whatsapp, contactDetails } = await getPublicConfig();
  const digits = (whatsapp ?? '').replace(/\D/g, '');
  const wa = `https://wa.me/${digits}?text=${encodeURIComponent('Hello, I would like to know more about the upcoming trips.')}`;

  return (
    <main className="mx-auto max-w-xl space-y-4 px-4 py-8">
      <div>
        <h1 className="text-2xl text-ocean">Contact Us</h1>
        <p className="mt-1 text-slate-600">Get in touch with the committee for any trip-related queries or offline bookings.</p>
      </div>

      {digits && (
        <section className="card space-y-3">
          <a href={`tel:+${digits}`} className="btn-secondary w-full">
            Call Us: +{digits}
          </a>
          <a href={wa} target="_blank" rel="noopener noreferrer"
            className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-whatsapp px-6 font-semibold text-white">
            Chat on WhatsApp
          </a>
        </section>
      )}

      {contactDetails && (
        <section className="card">
          <h2 className="mb-2 text-lg">DYFI Nayattupara Mekhala Committee</h2>
          <p className="whitespace-pre-line">{contactDetails}</p>
        </section>
      )}

      {!digits && !contactDetails && (
        <section className="card text-center text-slate-600">Contact information will be updated soon.</section>
      )}
    </main>
  );
}