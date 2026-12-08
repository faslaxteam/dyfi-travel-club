import Link from 'next/link';

type Props = { whatsapp: string | null; contactDetails: string | null };

const FOOTER_CONTACTS = [
  { name: 'ഷിബിൻ. സി', phone: '+91 97472 87622', digits: '919747287622' },
  { name: 'ധനേഷ് കല്ല്യാടൻ', phone: '+91 96052 53822', digits: '919605253822' },
  { name: 'ഇ. എം. രേഷ്മൻ', phone: '+91 99476 06767', digits: '919947606767' },
];

export default function Footer({ contactDetails }: Props) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-14 bg-deep text-white/80">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:px-8">
        <div>
          <Link href="/" className="inline-block rounded-2xl bg-white p-3.5 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo/logo.png"
              alt="DYFI Travel Club"
              className="h-auto w-[240px] max-w-full object-contain sm:w-[300px]"
            />
          </Link>
          <p className="mt-4 text-xl font-bold text-white">DYFI Travel Club</p>
          <p className="mt-1 text-sm font-medium text-gold">
            Presented by DYFI Nayattupara Mekhala Committee
          </p>
          <p className="mt-2 text-sm leading-relaxed">
            Explore together, discover beyond. Curated leisure journeys and community adventures.
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-base font-semibold text-white">Quick Links</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/" className="hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link href="/#trips" className="hover:text-white">
                Trips
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-base font-semibold text-white">Contact Coordinators</h3>
          <ul className="space-y-2.5 text-sm">
            {FOOTER_CONTACTS.map((c) => (
              <li key={c.digits}>
                <span className="block font-medium text-white">{c.name}</span>
                <div className="flex items-center gap-3 text-xs">
                  <a href={`tel:+${c.digits}`} className="hover:text-white">
                    {c.phone}
                  </a>
                  <span>·</span>
                  <a
                    href={`https://wa.me/${c.digits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gold hover:underline"
                  >
                    WhatsApp
                  </a>
                </div>
              </li>
            ))}
            {contactDetails && <li className="pt-1 whitespace-pre-line">{contactDetails}</li>}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-4 pb-24 pt-5 text-sm sm:flex-row sm:px-6 lg:px-8">
          <p>© {year} DYFI Nayattupara Mekhala Committee</p>
          <p>
            Developed by{' '}
            <a
              href="https://www.faslax.in"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-gold no-underline hover:brightness-110"
            >
              FasLax
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}