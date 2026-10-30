import Link from 'next/link';

type Props = { whatsapp: string | null; contactDetails: string | null };

export default function Footer({ whatsapp, contactDetails }: Props) {
  const digits = (whatsapp ?? '').replace(/\D/g, '');
  const year = new Date().getFullYear();

  return (
    <footer className="mt-10 bg-deep text-white/80">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="text-lg font-semibold text-white">DYFI Travel Club</p>
          <p className="mt-2 text-sm">Explore together, create memories.</p>
        </div>

        <div>
          <h3 className="mb-2 font-semibold text-white">Quick Links</h3>
          <ul className="space-y-1 text-sm">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li><Link href="/#trips" className="hover:text-white">Trips</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-2 font-semibold text-white">Contact Us</h3>
          <ul className="space-y-1 text-sm">
            {digits && (
              <>
                <li><a href={`tel:+${digits}`} className="hover:text-white">+{digits}</a></li>
                <li>
                  <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer"
                    className="hover:text-white">
                    WhatsApp
                  </a>
                </li>
              </>
            )}
            {contactDetails && <li className="whitespace-pre-line">{contactDetails}</li>}
            {!digits && !contactDetails && <li>Contact details coming soon</li>}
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