# Ponto.H Barbearia — site e agendamento online

Site oficial da **Ponto.H Barbearia**, com agendamento online, Pix, vitrine de produtos e Clube de assinatura.

🔗 **No ar:** [pontoh-barbearia.vercel.app](https://pontoh-barbearia.vercel.app/)

O site é a parte pública de um sistema com duas peças:

| Peça | O que é | Quem usa |
| --- | --- | --- |
| **Site** (este repositório) | Vitrine da barbearia e agendamento online | Clientes |
| **Painel** (projeto separado) | Agenda, caixa, clientes, assinaturas, produtos, ajustes | Dono e barbeiros |

O site **não tem banco de dados**. Os serviços, preços, barbeiros, horários livres, banner, produtos e planos chegam da API do painel. Quando o dono muda algo no painel, o site se atualiza sozinho.

---

## Funcionalidades

### 🏠 Página inicial

- **Abertura (hero)** com chamada para agendar e o horário de funcionamento.
- **Faixa animada (marquee)** com os serviços da casa e um bloco com os **diferenciais** da barbearia.
- **Banner de promoção** — *vem do painel*. O dono escreve o texto, escolhe a imagem (enviada por ele ou gerada por IA no painel) e liga ou desliga quando quiser.
- **Serviços e preços** — *vem do painel*. A lista mostra nome e preço, e no computador a foto do serviço acompanha o cursor. Cada serviço já abre o agendamento com ele escolhido. As químicas (progressiva, luzes, nevou etc.) aparecem em um grupo à parte.
- **Produtos** — *vem do painel*. É uma vitrine com rolagem horizontal (com setas no computador e arrastar no celular), com foto, categoria, descrição, preço e o selo "Esgotado" quando o estoque acaba. O botão "Quero este" abre o WhatsApp com a mensagem pronta.
- **Clube Ponto.H (assinaturas)** — *vem do painel*. Mostra os planos mensais ativos com preço e o que cada um inclui (ex.: "4× Corte por mês"). O botão "Quero assinar" abre o WhatsApp já citando o plano.
- **Equipe** — *vem do painel*. Mostra os barbeiros com foto, e cada um tem um botão que abre o agendamento já com ele escolhido.
- **Galeria** de trabalhos.
- **Onde estamos**: endereço, mapa (Google Maps) e horário de funcionamento da semana. O horário *vem do painel* (Ajustes → Horário de funcionamento).
- **Rodapé** com Instagram e WhatsApp.

### 📅 Agendamento online (`/agendar`)

O agendamento tem três etapas na mesma página. Cada etapa pode ser reaberta para trocar a escolha.

1. **Serviços**: dá para escolher mais de um (ex.: Corte + Barba). A soma do tempo e do preço aparece na hora.
2. **Barbeiro**: escolha de um barbeiro específico, ou "sem preferência".
3. **Dia e horário**: *vem do painel*. Mostra só os horários realmente livres, considerando:
   - a duração dos serviços escolhidos;
   - a disponibilidade semanal de cada barbeiro;
   - as folgas e bloqueios do dia marcados na Agenda do painel;
   - os horários já ocupados.

Para confirmar, o cliente informa **nome e WhatsApp**. Ele também pode aceitar receber lembretes pelo WhatsApp; esse consentimento fica registrado no painel.

O horário vai direto para a **Agenda do painel**, na coluna do barbeiro. Se o cliente já existe, o painel usa o cadastro dele pelo telefone.

### 💸 Pix no agendamento (Mercado Pago)

A regra é configurada pelo dono no painel (Ajustes → Mercado Pago):

- **Quando cobrar**: nunca, só nas químicas, ou sempre.
- **Quanto cobrar**: o valor inteiro ou só um sinal (%). O restante é pago na barbearia.
- **Prazo para pagar** (padrão de 15 minutos), com cronômetro na tela.

Na tela do Pix o cliente vê o **QR Code** e o botão **"Copiar código Pix (copia e cola)"**. O site pergunta ao painel a cada poucos segundos se o Pix caiu.

- Quando o pagamento cai, a tela confirma sozinha. Na Agenda do painel o horário fica verde e o valor entra no Caixa.
- Se o prazo acaba, o horário é liberado para outra pessoa e o cliente pode escolher outro.
- Se o cliente recarregar a página no meio do Pix, volta para a tela do QR.

### 🔄 Atualização automática

- O catálogo (serviços, barbeiros, horário, banner, produtos, planos) fica guardado por 10 minutos.
- Quando o dono salva algo no painel, o painel chama `POST /api/revalidar` e o site se atualiza na hora.
- **Se o painel estiver fora do ar**, o site continua de pé com os dados de reserva de `src/lib/site.ts`.

### 🛡️ Segurança e privacidade

- O navegador do cliente **nunca fala com o painel**. Tudo passa pelo servidor do site, autenticado com uma chave compartilhada (`INTEGRATION_KEY`), que nunca chega ao navegador.
- Há proteção contra robôs no agendamento: um campo escondido que só robôs preenchem. Além disso, o painel limita as tentativas de agendamento por IP.
- As fotos de produtos e do banner passam por rotas do próprio site (`/api/produto/[id]`, `/api/banner/[id]`). O painel só entrega fotos que estão marcadas para aparecer no site.
- O site não tem nenhum link para o painel. A equipe acessa o painel pelo endereço dele.

### ✨ Visual

- Tema escuro com dourado e tipografia display.
- Animações com **GSAP + ScrollTrigger**:
  - títulos que sobem palavra por palavra;
  - elementos que aparecem um depois do outro;
  - botões "magnéticos", que seguem o cursor.
- Elas respeitam a opção **"reduzir movimento"** do sistema e só ativam os efeitos de cursor em mouse ou trackpad.
- O layout é responsivo, do celular (375 px) ao monitor grande. Os botões de toque têm pelo menos 44 px.
- As imagens são otimizadas (WebP/AVIF via `next/image`).

---

## Como o site conversa com o painel

```
Navegador ──► Site (Next.js, Vercel) ──[x-integration-key]──► Painel (API + banco Postgres)
                     ▲                                                │
                     └───────────── POST /api/revalidar ◄─────────────┘
```

| Rota do site | Para que serve | Rota do painel chamada |
| --- | --- | --- |
| Página inicial | Catálogo: serviços, barbeiros, horário, banner, produtos, planos, regra do Pix | `GET /api/site/catalogo` |
| `GET /api/horarios` | Horários livres para os serviços, barbeiro e dia escolhidos | `GET /api/site/horarios` |
| Ação `book` (`/agendar`) | Cria o agendamento (e o Pix, se a regra pedir) | `POST /api/site/agendar` |
| `GET /api/pagamento` | O Pix já foi pago? | `GET /api/site/pagamento` |
| `GET /api/banner/[id]` | Imagem do banner | `GET /api/site/banner-image` |
| `GET /api/produto/[id]` | Foto do produto | `GET /api/site/product-image` |
| `POST /api/revalidar` | O painel avisa que algo mudou | — |

### O que o dono controla pelo painel e aparece no site

| No painel | No site |
| --- | --- |
| Ajustes → Serviços (nome, preço, duração, ativo) | Seção Serviços e etapa 1 do agendamento |
| Ajustes → Barbeiros + Disponibilidade semanal | Seção Equipe, etapa 2 e horários livres |
| Agenda → bloquear ou liberar horários do dia | Horários livres no agendamento |
| Ajustes → Horário de funcionamento | Abertura e "Onde estamos" |
| Banner do site (texto, imagem, IA, liga/desliga) | Banner de promoção |
| Produtos (foto, preço, estoque, "Mostrar no site") | Vitrine de produtos, com o selo "Esgotado" |
| Assinaturas → Planos ("Mostrar no site") | Seção Clube Ponto.H |
| Ajustes → Mercado Pago (regra, sinal, prazo) | Pix no agendamento |

E o que o site manda para o painel:

- **Agendamento novo** → aparece na Agenda e o cliente é criado ou atualizado em Clientes.
- **Pix pago** → o horário fica pago e o valor entra no Caixa como "Online (site)".

---

## Tecnologias

- [Next.js 16](https://nextjs.org/) (App Router, Server Actions, cache por tag)
- React 19 + TypeScript
- Tailwind CSS 4
- GSAP 3 (`@gsap/react`, ScrollTrigger)
- Hospedagem na Vercel

## Rodando localmente

```bash
npm install
cp .env.example .env.local   # preencha as variáveis abaixo
npm run dev                  # http://localhost:3000
```

| Variável | O que é |
| --- | --- |
| `PANEL_API_URL` | Endereço do painel, sem barra no final |
| `INTEGRATION_KEY` | Chave compartilhada com o painel (mesmo valor nos dois projetos) |

Sem essas variáveis o site funciona em modo vitrine: mostra os dados de reserva de `src/lib/site.ts`, mas o agendamento online fica indisponível.

## Estrutura

```
src/
├── app/
│   ├── page.tsx              # página inicial
│   ├── agendar/              # fluxo de agendamento + Pix
│   └── api/                  # horários, pagamento, imagens, revalidar
├── components/               # Hero, Services, Products, Club, Team, Visit…
└── lib/
    ├── panel-api.ts          # cliente da API do painel (servidor)
    ├── catalog.ts            # catálogo com dados de reserva
    └── site.ts               # dados públicos da barbearia
```
