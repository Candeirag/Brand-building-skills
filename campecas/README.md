# Campeças – Peças e Serviços

Site de uma página da Campeças (DF): mecânica, lanternagem e pintura, e autopeças. Visual claro e prateado, com cenas em 3D que avançam conforme a rolagem.

Feito com Next.js 16 (App Router), TypeScript, Tailwind CSS 4, three.js, GSAP (ScrollTrigger) e Lenis.

## Estado atual (prévia)

- **Pronto:** abertura + **mecânica**, com o carro subindo no elevador em 3D e as legendas presas às peças (óleo, freios, suspensão); contato; rodapé.
- **A fazer:** as cenas 3D de **lanternagem e pintura** (a pistola pintando o carro) e de **autopeças** (a prateleira sendo abastecida). Hoje essas duas seções têm o texto e um quadro marcado como "Prévia".

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 20.9 ou mais novo.

```bash
npm install
```

```bash
npm run dev
```

Abra `http://localhost:3000`. Para conferir a versão de produção:

```bash
npm run build
```

```bash
npm run start
```

## Onde mexer

| O que | Onde |
| --- | --- |
| Textos, telefones, endereço, horário, Instagram | `src/content/site.ts` |
| Cores, fonte e medidas | `src/app/globals.css` (bloco `@theme`) |
| Cena 3D da mecânica | `src/components/three/` (`car.ts`, `lift.ts`, `garage.ts`, `materials.ts`) |
| Título e descrição para o Google | `src/app/layout.tsx` |

### Placeholders a preencher antes de divulgar

Em `src/content/site.ts`:

- [ ] `site.address`: hoje `[ENDEREÇO], DF`. Com o endereço real, o mapa do Google aparece sozinho.
- [ ] `site.hours`: hoje `[HORÁRIO]`.
- [ ] `site.instagram`: hoje `[@PERFIL]`.
- [ ] Textos dos serviços: confira se descrevem o que cada loja realmente faz.

O WhatsApp já está preenchido com o celular do logo, (61) 99864-9037.

## Publicar na Vercel

O projeto `campecas` já existe na Vercel, ligado a este repositório com **Root Directory** `campecas`.

- Domínio próprio: **Settings → Domains**. Depois crie a variável `NEXT_PUBLIC_SITE_URL` com o endereço final e faça um novo deploy (é o valor que vai para o Google).
- O branch de produção do projeto é `main`. Enquanto o site estiver em outro branch, cada publicação precisa ser disparada manualmente.

## Como o site é montado

```
src/app/                  layout (fonte, metadata), página, CSS global, robots e sitemap
src/content/site.ts       todo o conteúdo editável
src/components/three/     cena 3D: carro, elevador, luz, câmera guiada pela rolagem
src/components/sections/  Oficina (abertura + mecânica), Servico, Contato, Rodape
src/components/ui/        logo, cabeçalho, botões de WhatsApp
src/lib/                  GSAP (registro único dos plugins), WhatsApp, JSON-LD, hooks
```

Decisões que valem para qualquer alteração futura:

- **Claro e prateado**, com uma cor de destaque só: o vermelho do logo, `#BF1A2C`. A paleta padrão do Tailwind foi zerada; só existem as cores do `@theme`.
- **3D em estilo maquete**: materiais brancos e prata foscos, sem figuras humanas. Os modelos são feitos em código (sem arquivos externos), então o site continua leve.
- **A cena só renderiza quando algo muda** (rolagem ou tamanho da tela), para poupar bateria no celular.
- **Movimento reduzido** (`prefers-reduced-motion`): sem rolagem suave e sem palco fixado; a cena fica parada e o texto segue abaixo.
- **Sem WebGL**, o texto continua inteiro; só a cena não aparece.
- Não usar a palavra "grupo" no site.
- Este projeto usa o Next.js 16: antes de mexer em APIs do framework, leia `AGENTS.md`.
