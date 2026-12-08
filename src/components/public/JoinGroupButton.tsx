function normalizeWhatsAppGroupUrl(rawHref: string): string {
  const trimmed = rawHref.trim();
  const match = trimmed.match(/chat\.whatsapp\.com\/([A-Za-z0-9]+)/i);
  if (match && match[1]) {
    return `https://chat.whatsapp.com/${match[1]}`;
  }
  return trimmed.replace(/^https:\/\//i, 'https://');
}

export default function JoinGroupButton({ href }: { href: string }) {
  const cleanHref = normalizeWhatsAppGroupUrl(href);

  return (
    <a
      href={cleanHref}
      className="flex min-h-[52px] w-full items-center justify-center rounded-xl bg-whatsapp px-6 text-lg font-semibold text-white shadow-card"
    >
      Join WhatsApp Group
    </a>
  );
}