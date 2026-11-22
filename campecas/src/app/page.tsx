import { SmoothScroll } from "@/components/cinema/SmoothScroll";
import { Contato } from "@/components/sections/Contato";
import { Oficina } from "@/components/sections/Oficina";
import { Rodape } from "@/components/sections/Rodape";
import { Servico } from "@/components/sections/Servico";
import { Header } from "@/components/ui/Header";
import { WhatsAppFab } from "@/components/ui/WhatsAppFab";
import { pecas, pintura } from "@/content/site";
import { autoRepairSchema, jsonLd } from "@/lib/schema";

/** Página única: mecânica → lanternagem e pintura → autopeças → contato. */
export default function Home() {
  return (
    <SmoothScroll>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(autoRepairSchema()) }} />
      <a
        href="#conteudo"
        className="fixed top-2 left-2 z-[60] -translate-y-20 rounded-full bg-ink px-4 py-3 text-sm font-semibold text-white focus-visible:translate-y-0"
      >
        Pular para o conteúdo
      </a>

      <Header />
      <main id="conteudo">
        <Oficina />
        <Servico id="pintura" {...pintura} tone="paper" />
        <Servico id="pecas" {...pecas} tone="silver" />
        <Contato />
      </main>
      <Rodape />
      <WhatsAppFab />
    </SmoothScroll>
  );
}
