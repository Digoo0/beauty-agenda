# Beauty Agenda — agendamento para estúdio de sobrancelhas

MVP em **Next.js 15 + Tailwind CSS + Supabase**, mobile-first.

| Rota       | O que é                                                                 |
| ---------- | ----------------------------------------------------------------------- |
| `/`        | Landing: hero, portfólio, serviços (do Supabase), horário, CTA          |
| `/agendar` | Fluxo em 4 etapas: serviço → data e horário → dados → confirmação + WhatsApp |
| `/admin`   | Login (Supabase Auth) + Agenda do dia, Bloqueios e Serviços             |

## Como rodar

1. **Crie um projeto** em [supabase.com](https://supabase.com).
2. **Banco:** abra *SQL Editor → New query*, cole todo o conteúdo de
   `supabase/migrations/20261228022354_init.sql` e clique em *Run*. Isso cria as tabelas, as regras de
   agenda, o RLS e o catálogo inicial de serviços.
3. **Usuária admin:** *Authentication → Users → Add user* (e-mail + senha, marque
   "Auto confirm").
4. **Importante — desative cadastros públicos:** *Authentication → Sign In / Providers →*
   desligue **"Allow new users to sign up"**. O RLS libera acesso total a qualquer usuário
   autenticado, então só as contas que você criar devem existir.
5. **Variáveis:** copie `.env.local.example` para `.env.local` e preencha a URL e a
   chave publishable (*Project Settings → API Keys*), o nome do estúdio e o WhatsApp (com 55 + DDD).
6. `npm install` e `npm run dev` → http://localhost:3000

Deploy: Vercel (importe o repositório e configure as mesmas variáveis de ambiente).

## Regras da agenda

- Funcionamento: 10h às 20h (fuso `America/Sao_Paulo`).
- Intervalo obrigatório de **20 min** depois de cada atendimento.
- `início + duração + 20 min` precisa caber até as 20h.
- Ex.: Brow Lamination às 10:00 termina às 11:00 → o próximo horário livre é **11:20**.
- Só agendamentos `confirmed` ocupam a agenda: cancelar libera o horário na hora.
- Bloqueios de dia inteiro removem o dia. Bloqueios de faixa (ex.: almoço) impedem
  atendimentos que se sobreponham a eles.

**Onde ficam as regras:**

- `lib/schedule.ts` calcula os horários exibidos.
- O **trigger** `appointments_validate` no Postgres é a fonte da verdade. Ele recalcula
  `end_time`, rejeita conflitos, horários fora do expediente ou no passado, e usa um lock
  por dia para evitar duas reservas simultâneas no mesmo horário.

Se mudar horários ou o intervalo, altere `lib/config.ts` **e** as constantes no topo da
função SQL.

## Segurança (RLS)

| Tabela          | Público (anon)                                              | Admin (authenticated) |
| --------------- | ----------------------------------------------------------- | --------------------- |
| `services`      | lê só os ativos                                             | tudo                  |
| `appointments`  | só insere (`status = confirmed`); **não lê**                | tudo                  |
| `blocked_slots` | sem acesso direto                                           | tudo                  |

A agenda pública consulta a ocupação pela função `get_unavailable(date)`, que devolve só
horários de início e fim, sem nome nem telefone. A reserva é feita por `book_appointment(...)`,
que devolve o resumo da reserva.

## Personalização

- **Fotos do portfólio:** coloque os arquivos em `public/gallery/` e preencha `src` em
  `GALLERY` (`lib/config.ts`). Sem foto, aparece um placeholder.
- **Cores:** `tailwind.config.js` usa a regra 60-30-10: creme (60%), bege (30%) e
  bordô (10%), com detalhes dourados.
- **Fontes:** Cormorant Garamond (títulos) e Jost (textos), em `app/layout.tsx`.

## Deploy no GitHub Pages

O app é exportado como site estático (`output: 'export'`). O workflow
`.github/workflows/deploy.yml` faz o build e publica a cada push na `main`.

1. *Settings → Pages → Build and deployment → Source:* **GitHub Actions**.
2. Opcional: em *Settings → Secrets and variables → Actions → Variables*, crie
   `STUDIO_NAME`, `STUDIO_WHATSAPP` (55 + DDD + número), `STUDIO_INSTAGRAM` e `STUDIO_ADDRESS`.
3. O site fica em `https://<usuario>.github.io/<repositorio>/`.

Observação: o Pages em repositório privado exige o plano GitHub Pro (ou outro plano pago).
