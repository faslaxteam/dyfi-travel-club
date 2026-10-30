import Footer from '@/components/public/Footer';
import Header from '@/components/public/Header';
import PwaRegister from '@/components/public/PwaRegister';
import WhatsAppButton from '@/components/public/WhatsAppButton';
import { getPublicConfig } from '@/lib/trips';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const config = await getPublicConfig();

  return (
    <div lang="ml" className="flex min-h-screen flex-col bg-mist">
      <Header />
      <div className="flex-1">{children}</div>
      <Footer whatsapp={config.whatsapp} contactDetails={config.contactDetails} />
      <PwaRegister />
      <WhatsAppButton number={config.whatsapp} />
    </div>
  );
}