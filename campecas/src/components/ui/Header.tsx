import { nav } from "@/content/site";
import { Logo } from "./Logo";
import { whatsappLinkProps } from "./WhatsAppButton";
import { WhatsAppIcon } from "./icons";

/** Cabeçalho fixo: logo, seções e atalho para o WhatsApp. */
export function Header() {
  const { external, ...link } = whatsappLinkProps();
  return (
    <header className="px-gutter fixed inset-x-0 top-0 z-50 flex h-(--header) items-center justify-between gap-6 border-b border-mist bg-paper">
      <a href="#topo" aria-label="Campeças, voltar ao início" className="flex min-h-11 items-center">
        <Logo className="h-5 w-auto text-ink md:h-[1.4rem]" title="" />
      </a>
      <nav aria-label="Seções do site" className="hidden lg:block">
        <ul className="flex items-center gap-9">
          {nav.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="py-3 text-sm font-medium text-slate transition-opacity duration-300 hover:opacity-70"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a
        {...link}
        className="flex min-h-11 items-center gap-2 rounded-full border border-ink/15 px-4 text-sm font-semibold text-ink transition-transform duration-300 active:scale-[0.97]"
      >
        <WhatsAppIcon className="size-4 text-red" />
        WhatsApp
        {external && <span className="sr-only"> (abre em nova aba)</span>}
      </a>
    </header>
  );
}
