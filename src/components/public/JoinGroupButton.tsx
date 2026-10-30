export default function JoinGroupButton({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-[52px] w-full items-center justify-center rounded-xl bg-whatsapp px-6 text-lg font-semibold text-white shadow-card"
    >
      Join WhatsApp Group
    </a>
  );
}