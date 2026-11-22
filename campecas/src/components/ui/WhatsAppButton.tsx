import { whatsappUrl } from "@/lib/whatsapp";
import { ArrowIcon, WhatsAppIcon } from "./icons";

type WhatsAppButtonProps = {
  children: React.ReactNode;
  /** Mensagem pré-preenchida na conversa. */
  message?: string;
  className?: string;
};

/** Props de link para o WhatsApp (ou para #contato enquanto o número for placeholder). */
export function whatsappLinkProps(message?: string) {
  const href = whatsappUrl(message);
  const external = href.startsWith("http");
  return {
    href,
    external,
    ...(external && { target: "_blank", rel: "noopener noreferrer" }),
  };
}

/** CTA principal: pílula vermelha. */
export function WhatsAppButton({ children, message, className = "" }: WhatsAppButtonProps) {
  const { external, ...link } = whatsappLinkProps(message);
  return (
    <a
      {...link}
      className={`group relative inline-flex min-h-13 items-center justify-center gap-3 overflow-hidden rounded-full bg-red px-6 py-3.5 text-[0.9375rem] font-semibold whitespace-nowrap text-white transition-transform duration-300 ease-cine active:scale-[0.97] ${className}`}
    >
      <span className="btn-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-white/25" aria-hidden="true" />
      <WhatsAppIcon className="relative size-5 shrink-0" />
      <span className="relative">{children}</span>
      {external && <span className="sr-only"> (abre o WhatsApp em nova aba)</span>}
    </a>
  );
}

/** Link secundário com seta. */
export function WhatsAppLink({ children, message, className = "" }: WhatsAppButtonProps) {
  const { external, ...link } = whatsappLinkProps(message);
  return (
    <a
      {...link}
      className={`group inline-flex min-h-11 items-center gap-2.5 border-b border-ink/25 py-2 text-[0.9375rem] font-semibold text-ink ${className}`}
    >
      {children}
      <ArrowIcon className="size-4 text-red transition-transform duration-500 ease-cine group-hover:translate-x-1" />
      {external && <span className="sr-only"> (abre o WhatsApp em nova aba)</span>}
    </a>
  );
}
