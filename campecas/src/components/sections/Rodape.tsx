import { nav, site } from "@/content/site";
import { Logo } from "@/components/ui/Logo";

export function Rodape() {
  return (
    <footer className="px-gutter border-t border-mist bg-paper pt-14 pb-[calc(env(safe-area-inset-bottom)+6rem)] md:pb-14">
      <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div>
          <Logo className="h-7 w-auto text-ink" />
          <p className="mt-4 max-w-[36ch] text-sm text-slate">{site.description}</p>
        </div>
        <nav aria-label="Rodapé">
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="py-2 text-sm font-medium text-slate hover:text-ink">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="mt-10 border-t border-mist pt-6 text-xs text-slate">
        © {site.fullName} · {site.region}
      </p>
    </footer>
  );
}
