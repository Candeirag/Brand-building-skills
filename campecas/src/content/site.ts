/**
 * Todo o conteúdo editável do site mora aqui.
 *
 * Tudo que está entre colchetes ([ENDEREÇO], [HORÁRIO], [@PERFIL]) é
 * placeholder: troque pelo dado real. Enquanto um campo for placeholder,
 * o site se adapta sozinho (o mapa não carrega, o JSON-LD omite o campo, etc.).
 */

/** true enquanto o valor ainda for um placeholder entre colchetes. */
export const isPlaceholder = (value: string) => /\[[^\]]*\]/.test(value);

export const site = {
  name: "Campeças",
  fullName: "Campeças – Peças e Serviços",
  description:
    "Mecânica, lanternagem, pintura e autopeças no DF. Revisão, reparo de batida, pintura e peças de reposição. Orçamento pelo WhatsApp.",
  region: "DF",

  /**
   * WhatsApp confirmado pelo cliente (é o celular do logo).
   * `number` só com dígitos, com 55 + DDD. Com "[NÚMERO]", os botões levam para #contato.
   */
  whatsapp: {
    number: "5561998649037",
    display: "(61) 99864-9037",
    message: "Olá! Vim pelo site da Campeças e quero um orçamento.",
  },

  /** Telefone fixo (também está no logo). */
  phone: {
    number: "+556135755864",
    display: "(61) 3575-5864",
  },

  address: "[ENDEREÇO], DF",
  hours: "[HORÁRIO]",
  instagram: "[@PERFIL]",
} as const;

export const nav = [
  { label: "Mecânica", href: "#mecanica" },
  { label: "Lanternagem e pintura", href: "#pintura" },
  { label: "Autopeças", href: "#pecas" },
  { label: "Contato", href: "#contato" },
] as const;

export const hero = {
  eyebrow: "Campeças · Peças e Serviços · DF",
  title: "Mecânica, lanternagem, pintura e autopeças.",
  text: "Revisão e conserto mecânico, reparo de batida e pintura, e a peça certa no balcão. Mande uma foto do carro pelo WhatsApp e a gente responde com o orçamento.",
  cta: "Chamar no WhatsApp",
  scrollHint: "Role para ver a oficina",
} as const;

export const mecanica = {
  number: "01",
  name: "Mecânica",
  title: "Revisão, freios, suspensão e troca de óleo.",
  text: "Com o carro no elevador, a gente mostra o que encontrou e passa o orçamento antes de mexer em qualquer coisa.",
  /** Legendas que aparecem presas às peças do carro, na ordem em que surgem. */
  hotspots: [
    { id: "oleo", label: "Troca de óleo e filtro" },
    { id: "freios", label: "Pastilhas e discos de freio" },
    { id: "suspensao", label: "Molas e amortecedores" },
  ],
  cta: "Agendar revisão",
  whatsapp: "Olá! Vim pelo site e quero agendar uma revisão.",
} as const;

export const pintura = {
  number: "02",
  name: "Lanternagem e pintura",
  title: "Reparo de batida, funilaria e pintura.",
  text: "Desamassamos, preparamos e pintamos no tom original do carro. Mande fotos do dano pelo WhatsApp para um orçamento inicial.",
  cta: "Orçar lanternagem e pintura",
  whatsapp: "Olá! Vim pelo site e quero um orçamento de lanternagem e pintura.",
  /** Só na prévia: descreve a cena 3D que ainda vai ser feita. */
  next: "Próxima etapa: o carro desce do elevador e a pistola passa a cor na lataria conforme você rola.",
} as const;

export const pecas = {
  number: "03",
  name: "Autopeças",
  title: "Óleo, filtros, freios e peças de reposição.",
  text: "Peças para mecânica, lataria e acabamento, com orientação de quem instala.",
  cta: "Consultar uma peça",
  whatsapp: "Olá! Vim pelo site e estou procurando uma peça.",
  next: "Próxima etapa: a prateleira de óleo sendo abastecida, frasco por frasco, até o balcão.",
} as const;

/** Serviços para os dados estruturados (Google). */
export const services = [
  { name: "Mecânica", description: mecanica.title },
  { name: "Lanternagem e pintura", description: pintura.title },
  { name: "Autopeças", description: pecas.title },
] as const;

export const contato = {
  title: "Fale com a Campeças.",
  text: "O atendimento é pelo WhatsApp. Se puder, mande uma foto do carro e conte o que aconteceu.",
  cta: "Chamar no WhatsApp",
} as const;
