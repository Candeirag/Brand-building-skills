import { whatsappLinkProps } from "./WhatsAppButton";
import { WhatsAppIcon } from "./icons";

/** Botão flutuante de WhatsApp: sempre visível, discreto. */
export function WhatsAppFab() {
  const { external, ...link } = whatsappLinkProps();
  return (
    <a
      {...link}
      aria-label={external ? "Chamar no WhatsApp (abre em nova aba)" : "Ir para o contato"}
      className="group fixed right-(--gutter) bottom-[calc(env(safe-area-inset-bottom)+1rem)] z-50 grid size-14 place-items-center rounded-full bg-red text-white shadow-[0_10px_30px_rgb(22_24_28/0.22)] transition-transform duration-500 ease-cine hover:scale-105 active:scale-95"
    >
      <span className="fab-pulse pointer-events-none absolute inset-0 rounded-full border border-red" aria-hidden="true" />
      <WhatsAppIcon className="relative size-6" />
    </a>
  );
}
