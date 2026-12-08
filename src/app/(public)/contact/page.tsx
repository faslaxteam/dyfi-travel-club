import type { Metadata } from 'next';
import { getPublicConfig } from '@/lib/trips';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Contact Us | DYFI Travel Club' };

const COMMITTEE_CONTACTS = [
  {
    name: 'ഷിബിൻ. സി',
    role: 'Mekhala Secretary',
    phone: '+91 97472 87622',
    digits: '919747287622',
  },
  {
    name: 'ധനേഷ് കല്ല്യാടൻ',
    role: 'Mekhala President',
    phone: '+91 96052 53822',
    digits: '919605253822',
  },
  {
    name: 'ഇ. എം. രേഷ്മൻ',
    role: 'Block Joint Secretary',
    phone: '+91 99476 06767',
    digits: '919947606767',
  },
];

export default async function ContactPage() {
  const { contactDetails } = await getPublicConfig();

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-ocean">
          DYFI Nayattupara Mekhala Committee
        </p>
        <h1 className="mt-1 text-2xl font-bold text-deep sm:text-4xl">Contact Us</h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Get in touch with the DYFI Travel Club coordinators for trip details, group inquiries, or
          offline bookings.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {COMMITTEE_CONTACTS.map((person) => {
          const wa = `https://wa.me/${person.digits}?text=${encodeURIComponent(
            'Hello, I would like to know more about the DYFI Travel Club trips.'
          )}`;
          return (
            <section key={person.digits} className="card flex flex-col justify-between space-y-4">
              <div>
                <h2 className="text-lg font-bold text-deep">{person.name}</h2>
                <p className="text-sm font-medium text-ocean">{person.role}</p>
                <p className="mt-1 text-base font-semibold text-slate-700">{person.phone}</p>
              </div>
              <div className="space-y-2.5 pt-2">
                <a href={`tel:+${person.digits}`} className="btn-secondary w-full text-center">
                  Call Now
                </a>
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-whatsapp px-6 font-semibold text-white transition hover:brightness-105"
                >
                  Chat on WhatsApp
                </a>
              </div>
            </section>
          );
        })}
      </div>

      {contactDetails && (
        <section className="card">
          <h2 className="mb-2 text-lg font-semibold text-deep">Office &amp; Additional Info</h2>
          <p className="whitespace-pre-line text-slate-600">{contactDetails}</p>
        </section>
      )}
    </main>
  );
}