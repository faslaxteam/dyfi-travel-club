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
    <footer className="mt-10 bg-deep text-white/80">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <Link href="/" className="inline-block rounded-xl bg-white p-2 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/logo.png" alt="DYFI Travel Club" className="h-11 w-auto" />
          </Link>
          <p className="mt-3 text-lg font-semibold text-white">DYFI Travel Club</p>
          <p className="mt-1 text-xs font-medium text-gold">
            Presented by DYFI Nayattupara Mekhala Committee
          </p>
          <p className="mt-2 text-sm">
            Explore together, discover beyond. Curated leisure journeys and community adventures.
          </p>
        </div>

        <div>
          <h3 className="mb-2 font-semibold text-white">Quick Links</h3>
          <ul className="space-y-1.5 text-sm">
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
          <h3 className="mb-2 font-semibold text-white">Contact Coordinators</h3>
          <ul className="space-y-2 text-sm">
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
        {/* pb-24 keeps the credit clear of the fixed Book Now bar and the WhatsApp button */}
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-1 px-4 pb-24 pt-4 text-sm sm:flex-row">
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