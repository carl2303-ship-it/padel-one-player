import type { Language } from './translations'
import type { SaasPlanType } from './saasTourCheckout'

/** Tour SaaS tiers — mesma oferta que stripe-checkout / store Tour plans (d635574). */
export type OrganizerPlanId = SaasPlanType

export type OrganizerPlanCopy = {
  id: OrganizerPlanId
  name: string
  yearlyNote: string
  limit: string
  features: string[]
  popular?: boolean
}

export type OrganizersLandingCopy = {
  metaTitle: string
  metaDescription: string
  heroEyebrow: string
  heroTitle: string
  heroTitleAccent: string
  heroLead: string
  ctaPlans: string
  ctaHow: string
  ctaWhatsApp: string
  ctaEmail: string
  trustNoCommit: string
  trustCancel: string
  trustFrom: string
  mockupCaption: string
  mockupAlt: string
  howEyebrow: string
  howTitle: string
  howLead: string
  howSteps: { title: string; text: string }[]
  valueEyebrow: string
  valueTitle: string
  valueLead: string
  values: { title: string; text: string }[]
  shotsEyebrow: string
  shotsTitle: string
  shotsLead: string
  shots: { src: string; alt: string; caption: string }[]
  modulesEyebrow: string
  modulesTitle: string
  modulesLead: string
  modules: { title: string; text: string }[]
  formatsEyebrow: string
  formatsTitle: string
  formatsLead: string
  formats: { title: string; text: string; tier: string }[]
  plansEyebrow: string
  plansTitle: string
  plansLead: string
  billingMonthly: string
  billingYearly: string
  billingSave: string
  perMonth: string
  choosePlan: string
  popular: string
  plans: OrganizerPlanCopy[]
  plansNote: string
  faqEyebrow: string
  faqTitle: string
  faq: { q: string; a: string }[]
  ctaTitle: string
  ctaLead: string
  successWithSlug: string
  successGeneric: string
  modalSub: string
  modalTitle: string
  modalLead: string
  orgName: string
  orgNamePh: string
  orgSlug: string
  orgSlugHint: string
  ownerEmail: string
  ownerEmailHint: string
  language: string
  currency: string
  cancel: string
  continuePay: string
  redirecting: string
  close: string
  planLabelMonthly: string
  planLabelYearly: string
  errRequired: string
  errSlug: string
  errCheckout: string
  navHome: string
  navClubs: string
  navOrganizers: string
  navLogin: string
  navHow: string
  navModules: string
  navPlans: string
  navFaq: string
  footerLinks: string
  footerContact: string
  footerPlayers: string
  footerHelp: string
  footerStore: string
  footerTagline: string
  footerRights: string
  contactSupport: string
}

const SHOTS_PT = [
  {
    src: '/landing/desktop/tour-desktop.jpg',
    alt: 'PADEL ONE Tour — gestão de torneio no desktop',
    caption: 'Gestão de torneio · desktop',
  },
  {
    src: '/landing/app-shots/resultados-torneios.jpg',
    alt: 'Resultados de torneios na app do jogador',
    caption: 'Resultados na app jogador',
  },
  {
    src: '/landing/app-shots/jogos.jpg',
    alt: 'Jogos e live na app Padel1',
    caption: 'Jogos & live',
  },
] as const

const pt: OrganizersLandingCopy = {
  metaTitle: 'Organizadores — Tour SaaS Platinum · Gold · Silver · Bronze | Padel1',
  metaDescription:
    'Gestão de torneios para organizadores. Planos Tour SaaS Platinum, Gold, Silver e Bronze. Compra directa com Stripe desde 9,90€/mês.',
  heroEyebrow: 'Organizadores · Tour SaaS',
  heroTitle: 'Torneios sem caos.',
  heroTitleAccent: 'Controlo total no dia.',
  heroLead:
    'Inscrições online, grupos, live e finalização no Tour — em qualquer local, sem precisares de um clube físico. Compra o plano e começa já.',
  ctaPlans: 'Ver planos e comprar',
  ctaHow: 'Como funciona',
  ctaWhatsApp: 'Falar no WhatsApp',
  ctaEmail: 'Escrever para info@padel1.app',
  trustNoCommit: 'Sem fidelização',
  trustCancel: 'Cancela quando quiseres',
  trustFrom: 'Desde 9,90€/mês',
  mockupCaption: 'PADEL ONE Tour · Desktop',
  mockupAlt:
    'Mockup desktop do PADEL ONE Tour — gestão de equipas, fases e live de um torneio',
  howEyebrow: 'Como funciona',
  howTitle: 'Do plano ao primeiro torneio',
  howLead: 'Três passos. Pagamento Stripe. Credenciais Tour no email.',
  howSteps: [
    {
      title: 'Escolhe o plano',
      text: 'Bronze a Platinum — conforme o volume de torneios e os formatos que precisas.',
    },
    {
      title: 'Paga com Stripe',
      text: 'Nome da organização, slug e email. Checkout seguro. Sem WhatsApp obrigatório.',
    },
    {
      title: 'Organiza no Tour',
      text: 'Recebes acesso a tour.padel1.app. Cria o torneio, partilha o link e gere o dia.',
    },
  ],
  valueEyebrow: 'Porquê Padel1 Tour',
  valueTitle: 'Feito para quem organiza a sério',
  valueLead:
    'Do link de inscrição ao PDF final — o mesmo ecossistema que os jogadores já usam em padel1.app.',
  values: [
    {
      title: 'Ciclo completo do torneio',
      text: 'Criar, editar, inscrever, sortear grupos, jogos, live e finalizar — tudo num ecrã limpo.',
    },
    {
      title: 'Formatos por plano',
      text: 'De Americanos a Ligas, Super Teams e formatos personalizados — conforme o tier SaaS.',
    },
    {
      title: 'Jogadores já na app',
      text: 'Inscrições, níveis e resultados fluem para a app do jogador. Menos WhatsApp manual.',
    },
  ],
  shotsEyebrow: 'Tour em acção',
  shotsTitle: 'Ecrãs que usas no dia do evento',
  shotsLead: 'Gestão no desktop, resultados e live na app dos jogadores.',
  shots: [...SHOTS_PT],
  modulesEyebrow: 'Módulos Tour',
  modulesTitle: 'Tudo o que a app faz',
  modulesLead:
    'Não é só o pack Bronze→Platinum: estes são os módulos operacionais que usas no dia-a-dia para criar, gerir e fechar torneios.',
  modules: [
    {
      title: 'Inscrições online',
      text: 'Link único partilhável (redes, WhatsApp, email). Jogadores inscrevem-se no telemóvel; podes também adicionar jogadores manualmente no backoffice Tour — inclusive fora da categoria, quando fores tu a decidir.',
    },
    {
      title: 'Pagamentos Stripe (inscrições)',
      text: 'Torneios pagos com checkout Stripe. O dinheiro das inscrições vai para a tua conta Stripe Connect — a Padel1 não fica com comissão sobre as fees dos jogadores.',
    },
    {
      title: 'Scheduling automático',
      text: 'Define campos, horários e duração dos jogos; o Tour gera a ordem de jogos sem conflitos e ajusta quando há walkovers ou atrasos.',
    },
    {
      title: 'Gestão de campos',
      text: 'Campos indoor/outdoor, disponibilidade e janelas horárias. Distribuição automática dos jogos pelos campos activos.',
    },
    {
      title: 'Categorias e níveis',
      text: 'Categorias por torneio com regras de elegibilidade. Os níveis vêm da app jogador (player_accounts); na inscrição manual controlas tu as excepções.',
    },
    {
      title: 'Resultados e classificações',
      text: 'Introdução rápida de resultados. Tabelas, rankings e estatísticas actualizam em tempo real para staff e jogadores.',
    },
    {
      title: 'Página live pública',
      text: 'URL pública do torneio para jogadores e espectadores: jogos, resultados e standings no browser, sem instalar app.',
    },
    {
      title: 'Formatos de competição',
      text: 'Americanos, Grupos + Eliminatórias, Eliminatórias directas, Ligas, Super Teams, Escada e formatos personalizados — conforme o teu plano SaaS.',
    },
    {
      title: 'Marca e URL da organização',
      text: 'Entrada com marca em tour.padel1.app/{slug}, cores/identidade da organização e login dedicado para a tua equipa.',
    },
    {
      title: 'App jogador Padel1',
      text: 'Inscrições, níveis ELO, histórico e notificações fluem para padel1.app. Menos WhatsApp manual; o jogador vê o torneio onde já joga.',
    },
    {
      title: 'Finalização e PDFs',
      text: 'Fecha o torneio com classificações finais e materiais para partilha/arquivo. Ciclo completo: criar → live → finalizar.',
    },
    {
      title: 'Assistente AI (Silver+)',
      text: 'Módulos AI Light (Silver/Gold) e AI Full (Platinum) para apoio operacional no backoffice — provisionados automaticamente com o plano.',
    },
  ],
  formatsEyebrow: 'Formatos',
  formatsTitle: 'Todos os formatos de torneio',
  formatsLead:
    'O plano desbloqueia formatos. Bronze cobre Americanos; sobe de tier para brackets, ligas e formatos avançados.',
  formats: [
    {
      title: 'Americano Individual',
      text: 'Parceiro diferente a cada ronda. O formato mais popular do padel social e competitivo amador.',
      tier: 'Bronze',
    },
    {
      title: 'Americano por Equipas',
      text: 'Duplas fixas no scoring americano. Ideal quando os pares já vêm formados.',
      tier: 'Bronze',
    },
    {
      title: 'Grupos + Eliminatórias',
      text: 'Fase de grupos seguida de brackets. Formato clássico com meias e final.',
      tier: 'Silver',
    },
    {
      title: 'Eliminatórias Directas',
      text: 'Quadro de eliminação directa (brackets). Perdes e sais — máxima tensão no dia.',
      tier: 'Gold',
    },
    {
      title: 'Ligas',
      text: 'Jornadas semanais/mensais com classificação contínua ao longo da temporada.',
      tier: 'Gold',
    },
    {
      title: 'Super Teams',
      text: 'Equipas de 4+ jogadores com rotação interna. Formato social de alto volume.',
      tier: 'Platinum',
    },
    {
      title: 'Escada',
      text: 'Ranking dinâmico: desafia quem está acima e sobe de posição. Competição contínua.',
      tier: 'Platinum',
    },
    {
      title: 'Personalizados',
      text: 'Regras à medida para eventos únicos — flexibilidade total no Platinum.',
      tier: 'Platinum',
    },
  ],
  plansEyebrow: 'Tour SaaS',
  plansTitle: 'Platinum · Gold · Silver · Bronze',
  plansLead:
    'Escolhe o plano e paga directamente com Stripe. Preços sem IVA.',
  billingMonthly: 'Mensal',
  billingYearly: 'Anual',
  billingSave: '−15%',
  perMonth: '/mês',
  choosePlan: 'Comprar',
  popular: 'Mais popular',
  plans: [
    {
      id: 'platinum',
      name: 'Platinum',
      yearlyNote: '406,98€ facturado anualmente',
      limit: 'Torneios ilimitados',
      features: [
        'Tudo do Gold',
        'Formato Super Teams',
        'Torneios Escada',
        'Formatos Personalizados',
        'Suporte prioritário',
        'Onboarding personalizado',
      ],
    },
    {
      id: 'gold',
      name: 'Gold',
      yearlyNote: '304,98€ facturado anualmente',
      limit: 'Até 15 torneios/mês',
      popular: true,
      features: ['Tudo do Silver', 'Formato Eliminatórias Diretas', 'Ligas'],
    },
    {
      id: 'silver',
      name: 'Silver',
      yearlyNote: '202,98€ facturado anualmente',
      limit: 'Até 10 torneios/mês',
      features: ['Tudo do Bronze', 'Formato Grupos + Eliminatórias'],
    },
    {
      id: 'bronze',
      name: 'Bronze',
      yearlyNote: '100,98€ facturado anualmente',
      limit: 'Até 4 torneios/mês',
      features: [
        'Americano Individual',
        'Americano por Equipas',
        'Inscrições online',
        'Pagamentos Stripe',
        'Scheduling automático',
        'Página live',
      ],
    },
  ],
  plansNote:
    'Preços sem IVA. Pagamento seguro via Stripe. Após o pagamento recebes as credenciais Tour por email.',
  faqEyebrow: 'FAQ',
  faqTitle: 'Perguntas frequentes',
  faq: [
    {
      q: 'Quais são os pré-requisitos para começar?',
      a: 'Precisas de: (1) um email válido para a conta Tour e credenciais; (2) nome da organização e slug único (tour.padel1.app/{slug}); (3) cartão para a subscrição SaaS via Stripe nesta página. Não precisas de clube físico nem de conta na app jogador para comprar. Para cobrar inscrições aos jogadores, ligas depois a tua própria conta Stripe no Tour. Browser moderno (desktop recomendado no dia do evento).',
    },
    {
      q: 'Como funciona o pagamento Stripe da subscrição?',
      a: 'Nesta landing escolhes Bronze/Silver/Gold/Platinum (mensal ou anual −15%), preenches organização + slug + email e avancas para o Checkout Stripe da conta SportsEvents/Padel1. É uma subscrição recorrente. Após pagamento bem-sucedido, o webhook provisiona a licença (organizer + módulos) e envia as credenciais por email. Não é obrigatório contactar WhatsApp para comprar.',
    },
    {
      q: 'Como é a activação após pagar?',
      a: 'Automática via Edge stripe-checkout + provisionTourOrganizer: cria/actualiza o organizador no Tour, aplica organizer_tier e client_modules (tournaments; AI Light a partir de Silver; AI Full no Platinum), e reflecte a licença em boost.organizations. Recebes email com login para tour.padel1.app (e entrada com marca no teu slug). Se o email não chegar em minutos, contacta info@padel1.app ou WhatsApp +351 969 365 059 com o email usado no checkout.',
    },
    {
      q: 'Quais são os limites por plano?',
      a: 'Bronze 9,90€/mês — até 4 torneios/mês · Americanos. Silver 19,90€ — até 10/mês · + Grupos+Eliminatórias + AI Light. Gold 29,90€ — até 15/mês · + Eliminatórias directas + Ligas. Platinum 39,90€ — torneios ilimitados · + Super Teams, Escada, formatos personalizados, AI Full, suporte prioritário e onboarding. Anual = −15% (facturação adiantada do ano). Preços sem IVA.',
    },
    {
      q: 'Que formatos estão em cada plano?',
      a: 'Bronze: Americano Individual e por Equipas. Silver: tudo do Bronze + Grupos + Eliminatórias. Gold: tudo do Silver + Eliminatórias Directas + Ligas. Platinum: tudo do Gold + Super Teams + Escada + formatos personalizados. Os módulos de operação (inscrições, scheduling, live, resultados) estão em todos os planos; o tier limita sobretudo volume mensal e formatos avançados.',
    },
    {
      q: 'Os pagamentos das inscrições dos jogadores vão para onde?',
      a: 'Para a tua conta Stripe (Connect no Tour), não para a Padel1. A plataforma só facilita o checkout da inscrição. Não cobramos comissão sobre as fees dos jogadores. A subscrição SaaS (esta página) é um pagamento separado, à Padel1, pela licença da app.',
    },
    {
      q: 'Como cancelo ou mudo de plano?',
      a: 'Sem fidelização: podes cancelar a qualquer momento; a licença mantém-se até ao fim do período já pago (cancel_at_period_end). Upgrade/downgrade é possível — a diferença é proporcional ao ciclo. No anual, o −15% aplica-se ao pagamento adiantado do ano completo. Gestão também via Hub / manage-saas-subscription para owners autenticados no Tour. Dúvidas: info@padel1.app.',
    },
    {
      q: 'Os jogadores precisam da app Padel1?',
      a: 'Não é obrigatório para se inscreverem nem para ver a página live (browser). A app padel1.app é recomendada: nível ELO, histórico, notificações e torneios no mesmo sítio onde já jogam. Se o jogador não tiver conta, o fluxo de inscrição pode pedir criação de conta + perguntas de nível base antes de concluir.',
    },
    {
      q: 'Preciso de ter um clube físico?',
      a: 'Não. Tour é para organizadores independentes: clubes parceiros, pavilhões, outdoor ou eventos itinerantes. Tu defines campos e horários. Clubes com Manager Lite/Full são outro produto (packs Manager) — esta landing é só Tour SaaS.',
    },
    {
      q: 'Que suporte tenho?',
      a: 'Todos os planos: info@padel1.app e WhatsApp +351 969 365 059; centro de ajuda em padel1.app/help. Platinum inclui suporte prioritário e onboarding personalizado. Para falhas de activação após pagamento, envia o email do checkout e o slug — a equipa valida a licença no Hub.',
    },
  ],
  ctaTitle: 'Pronto a organizar com Padel1 Tour?',
  ctaLead:
    'Compra o plano nesta página. Se precisares de ajuda, WhatsApp ou info@padel1.app.',
  successWithSlug: 'Subscrição activa! Acede em tour.padel1.app/{slug}',
  successGeneric: 'Subscrição activa com sucesso!',
  modalSub: 'Subscrição',
  modalTitle: 'Criar a tua conta',
  modalLead:
    'Dados da organização → pagamento Stripe → acesso Tour por email.',
  orgName: 'Nome da organização *',
  orgNamePh: 'Ex: Madrid Padel Club',
  orgSlug: 'Slug da URL *',
  orgSlugHint: 'Só minúsculas, números e hífens. Gerado a partir do nome.',
  ownerEmail: 'Email do responsável *',
  ownerEmailHint: 'Login Tour e envio das credenciais.',
  language: 'Idioma',
  currency: 'Moeda',
  cancel: 'Cancelar',
  continuePay: 'Continuar para pagamento',
  redirecting: 'A redirecionar…',
  close: 'Fechar',
  planLabelMonthly: 'Plano {name} · Mensal',
  planLabelYearly: 'Plano {name} · Anual',
  errRequired: 'Preenche todos os campos obrigatórios.',
  errSlug: 'O slug só pode ter letras minúsculas, números e hífens.',
  errCheckout:
    'Não foi possível iniciar o checkout. Tenta novamente ou contacta info@padel1.app',
  navHome: 'Início',
  navClubs: 'Clubes',
  navOrganizers: 'Organizadores',
  navLogin: 'Entrar',
  navHow: 'Como funciona',
  navModules: 'Módulos',
  navPlans: 'Planos',
  navFaq: 'FAQ',
  footerLinks: 'Links',
  footerContact: 'Contacto',
  footerPlayers: 'Jogadores',
  footerHelp: 'Centro de Ajuda',
  footerStore: 'Loja',
  footerTagline: 'Tour SaaS para organizadores — compra directa com Stripe.',
  footerRights: 'Todos os direitos reservados.',
  contactSupport: 'Precisas de ajuda?',
}

const en: OrganizersLandingCopy = {
  metaTitle: 'Organizers — Tour SaaS Platinum · Gold · Silver · Bronze | Padel1',
  metaDescription:
    'Tournament management for organizers. Tour SaaS Platinum, Gold, Silver and Bronze. Buy directly with Stripe from €9.90/mo.',
  heroEyebrow: 'Organizers · Tour SaaS',
  heroTitle: 'Tournaments without the chaos.',
  heroTitleAccent: 'Full control on match day.',
  heroLead:
    'Online entries, groups, live and wrap-up in Tour — anywhere, no physical club required. Buy a plan and start now.',
  ctaPlans: 'See plans & buy',
  ctaHow: 'How it works',
  ctaWhatsApp: 'Chat on WhatsApp',
  ctaEmail: 'Email info@padel1.app',
  trustNoCommit: 'No lock-in',
  trustCancel: 'Cancel anytime',
  trustFrom: 'From €9.90/mo',
  mockupCaption: 'PADEL ONE Tour · Desktop',
  mockupAlt:
    'Desktop mockup of PADEL ONE Tour — teams, phases and live tournament ops',
  howEyebrow: 'How it works',
  howTitle: 'From plan to first tournament',
  howLead: 'Three steps. Stripe payment. Tour credentials by email.',
  howSteps: [
    {
      title: 'Pick your plan',
      text: 'Bronze to Platinum — match volume and formats to your needs.',
    },
    {
      title: 'Pay with Stripe',
      text: 'Organization name, slug and email. Secure checkout. No WhatsApp required.',
    },
    {
      title: 'Run it in Tour',
      text: 'Get access at tour.padel1.app. Create the event, share the link, run the day.',
    },
  ],
  valueEyebrow: 'Why Padel1 Tour',
  valueTitle: 'Built for serious organizers',
  valueLead:
    'From entry link to final PDF — the same ecosystem players already use on padel1.app.',
  values: [
    {
      title: 'Full tournament lifecycle',
      text: 'Create, edit, register, draw groups, matches, live and finalize — on one clean screen.',
    },
    {
      title: 'Formats by plan',
      text: 'From Americanos to Leagues, Super Teams and custom formats — per SaaS tier.',
    },
    {
      title: 'Players already in the app',
      text: 'Entries, levels and results flow into the player app. Less manual WhatsApp.',
    },
  ],
  shotsEyebrow: 'Tour in action',
  shotsTitle: 'Screens you use on event day',
  shotsLead: 'Desktop ops, results and live in the player app.',
  shots: [
    {
      src: '/landing/desktop/tour-desktop.jpg',
      alt: 'PADEL ONE Tour — tournament management on desktop',
      caption: 'Tournament ops · desktop',
    },
    {
      src: '/landing/app-shots/resultados-torneios.jpg',
      alt: 'Tournament results in the player app',
      caption: 'Results in player app',
    },
    {
      src: '/landing/app-shots/jogos.jpg',
      alt: 'Matches and live in Padel1',
      caption: 'Matches & live',
    },
  ],
  modulesEyebrow: 'Tour modules',
  modulesTitle: 'Everything the app does',
  modulesLead:
    'Not just Bronze→Platinum packs: these are the operational modules you use day-to-day to create, run and close tournaments.',
  modules: [
    {
      title: 'Online entries',
      text: 'Shareable unique link (social, WhatsApp, email). Players enter on mobile; you can also add players manually in Tour — including outside category when you decide.',
    },
    {
      title: 'Stripe payments (entries)',
      text: 'Paid events with Stripe checkout. Entry fees go to your Stripe Connect account — Padel1 takes no cut of player fees.',
    },
    {
      title: 'Automatic scheduling',
      text: 'Set courts, time windows and match length; Tour builds the order of play without conflicts and adjusts for walkovers.',
    },
    {
      title: 'Court management',
      text: 'Indoor/outdoor courts, availability and time slots. Automatic distribution across active courts.',
    },
    {
      title: 'Categories and levels',
      text: 'Per-tournament categories with eligibility rules. Levels come from the player app; on manual entry you control exceptions.',
    },
    {
      title: 'Results and standings',
      text: 'Fast result entry. Tables, rankings and stats update live for staff and players.',
    },
    {
      title: 'Public live page',
      text: 'Public tournament URL for players and spectators: matches, results and standings in the browser — no install.',
    },
    {
      title: 'Competition formats',
      text: 'Americanos, Groups + Knockouts, Direct knockouts, Leagues, Super Teams, Ladder and custom formats — per your SaaS plan.',
    },
    {
      title: 'Brand and org URL',
      text: 'Branded entry at tour.padel1.app/{slug}, org colours/identity and dedicated login for your team.',
    },
    {
      title: 'Padel1 player app',
      text: 'Entries, ELO levels, history and notifications flow into padel1.app. Less manual WhatsApp.',
    },
    {
      title: 'Wrap-up and PDFs',
      text: 'Close the event with final standings and shareable materials. Full cycle: create → live → finalize.',
    },
    {
      title: 'AI assistant (Silver+)',
      text: 'AI Light (Silver/Gold) and AI Full (Platinum) modules for back-office ops — provisioned automatically with the plan.',
    },
  ],
  formatsEyebrow: 'Formats',
  formatsTitle: 'Every tournament format',
  formatsLead:
    'Your plan unlocks formats. Bronze covers Americanos; higher tiers add brackets, leagues and advanced formats.',
  formats: [
    {
      title: 'Individual Americano',
      text: 'New partner each round. The most popular social and amateur competitive format.',
      tier: 'Bronze',
    },
    {
      title: 'Team Americano',
      text: 'Fixed pairs with Americano scoring. Ideal when pairs arrive already formed.',
      tier: 'Bronze',
    },
    {
      title: 'Groups + Knockouts',
      text: 'Group stage then brackets. Classic path to semis and final.',
      tier: 'Silver',
    },
    {
      title: 'Direct knockouts',
      text: 'Single-elimination brackets. Lose and you are out.',
      tier: 'Gold',
    },
    {
      title: 'Leagues',
      text: 'Weekly/monthly matchdays with continuous standings across the season.',
      tier: 'Gold',
    },
    {
      title: 'Super Teams',
      text: 'Teams of 4+ with internal rotation. High-volume social format.',
      tier: 'Platinum',
    },
    {
      title: 'Ladder',
      text: 'Dynamic ranking: challenge the player above and climb. Ongoing competition.',
      tier: 'Platinum',
    },
    {
      title: 'Custom formats',
      text: 'Custom rules for one-off events — full flexibility on Platinum.',
      tier: 'Platinum',
    },
  ],
  plansEyebrow: 'Tour SaaS',
  plansTitle: 'Platinum · Gold · Silver · Bronze',
  plansLead: 'Pick a plan and pay directly with Stripe. Prices ex-VAT.',
  billingMonthly: 'Monthly',
  billingYearly: 'Yearly',
  billingSave: '−15%',
  perMonth: '/mo',
  choosePlan: 'Buy',
  popular: 'Most popular',
  plans: [
    {
      id: 'platinum',
      name: 'Platinum',
      yearlyNote: '€406.98 billed yearly',
      limit: 'Unlimited tournaments',
      features: [
        'Everything in Gold',
        'Super Teams format',
        'Ladder tournaments',
        'Custom formats',
        'Priority support',
        'Personalised onboarding',
      ],
    },
    {
      id: 'gold',
      name: 'Gold',
      yearlyNote: '€304.98 billed yearly',
      limit: 'Up to 15 tournaments/mo',
      popular: true,
      features: ['Everything in Silver', 'Direct knockouts format', 'Leagues'],
    },
    {
      id: 'silver',
      name: 'Silver',
      yearlyNote: '€202.98 billed yearly',
      limit: 'Up to 10 tournaments/mo',
      features: ['Everything in Bronze', 'Groups + Knockouts format'],
    },
    {
      id: 'bronze',
      name: 'Bronze',
      yearlyNote: '€100.98 billed yearly',
      limit: 'Up to 4 tournaments/mo',
      features: [
        'Individual Americano',
        'Team Americano',
        'Online entries',
        'Stripe payments',
        'Automatic scheduling',
        'Live page',
      ],
    },
  ],
  plansNote:
    'Prices ex-VAT. Secure Stripe payment. After checkout you receive Tour credentials by email.',
  faqEyebrow: 'FAQ',
  faqTitle: 'Frequently asked questions',
  faq: [
    {
      q: 'What are the prerequisites to start?',
      a: 'You need: (1) a valid email for the Tour account and credentials; (2) organization name and unique slug (tour.padel1.app/{slug}); (3) a card for the SaaS subscription via Stripe on this page. No physical club or player-app account is required to buy. To charge player entry fees later, connect your own Stripe account in Tour. Modern browser (desktop recommended on event day).',
    },
    {
      q: 'How does Stripe work for the subscription?',
      a: 'On this landing you pick Bronze/Silver/Gold/Platinum (monthly or yearly −15%), enter organization + slug + email and continue to Stripe Checkout (SportsEvents/Padel1 account). It is a recurring subscription. After successful payment, the webhook provisions the license (organizer + modules) and emails credentials. WhatsApp is not required to purchase.',
    },
    {
      q: 'How does activation work after payment?',
      a: 'Automatic via stripe-checkout + provisionTourOrganizer: creates/updates the Tour organizer, applies organizer_tier and client_modules (tournaments; AI Light from Silver; AI Full on Platinum), and mirrors the license in boost.organizations. You get an email with login for tour.padel1.app (and branded entry on your slug). If the email is missing after a few minutes, contact info@padel1.app or WhatsApp +351 969 365 059 with the checkout email.',
    },
    {
      q: 'What are the plan limits?',
      a: 'Bronze €9.90/mo — up to 4 tournaments/mo · Americanos. Silver €19.90 — up to 10/mo · + Groups+Knockouts + AI Light. Gold €29.90 — up to 15/mo · + Direct knockouts + Leagues. Platinum €39.90 — unlimited tournaments · + Super Teams, Ladder, custom formats, AI Full, priority support and onboarding. Yearly = −15% (prepaid year). Prices ex-VAT.',
    },
    {
      q: 'Which formats are on each plan?',
      a: 'Bronze: Individual and Team Americano. Silver: everything in Bronze + Groups + Knockouts. Gold: everything in Silver + Direct knockouts + Leagues. Platinum: everything in Gold + Super Teams + Ladder + custom formats. Operational modules (entries, scheduling, live, results) ship on every plan; the tier mainly gates monthly volume and advanced formats.',
    },
    {
      q: 'Where do player entry fees go?',
      a: 'To your Stripe Connect account in Tour — not to Padel1. We only facilitate entry checkout. We take no commission on player fees. The SaaS subscription on this page is a separate payment to Padel1 for the app license.',
    },
    {
      q: 'How do I cancel or change plans?',
      a: 'No lock-in: cancel anytime; access lasts until the end of the paid period (cancel_at_period_end). Upgrades/downgrades are prorated to the billing cycle. Yearly −15% applies to the prepaid full year. Owners can also manage via Hub / manage-saas-subscription. Questions: info@padel1.app.',
    },
    {
      q: 'Do players need the Padel1 app?',
      a: 'Not required to enter or view the live page (browser). The padel1.app app is recommended: ELO level, history, notifications and tournaments where they already play. If a player has no account, entry may require signup + base-level questions before finishing.',
    },
    {
      q: 'Do I need a physical club?',
      a: 'No. Tour is for independent organizers: partner clubs, halls, outdoor or touring events. You define courts and times. Club Manager Lite/Full is a different product — this landing is Tour SaaS only.',
    },
    {
      q: 'What support do I get?',
      a: 'All plans: info@padel1.app and WhatsApp +351 969 365 059; help centre at padel1.app/help. Platinum includes priority support and personalised onboarding. For activation issues after payment, send the checkout email and slug — we verify the license in the Hub.',
    },
  ],
  ctaTitle: 'Ready to organize with Padel1 Tour?',
  ctaLead:
    'Buy your plan on this page. Need help? WhatsApp or info@padel1.app.',
  successWithSlug: 'Subscription active! Open tour.padel1.app/{slug}',
  successGeneric: 'Subscription activated successfully!',
  modalSub: 'Subscription',
  modalTitle: 'Create your account',
  modalLead: 'Organization details → Stripe payment → Tour access by email.',
  orgName: 'Organization name *',
  orgNamePh: 'e.g. Madrid Padel Club',
  orgSlug: 'URL slug *',
  orgSlugHint: 'Lowercase letters, numbers and hyphens only. Auto from name.',
  ownerEmail: 'Owner email *',
  ownerEmailHint: 'Tour login and credentials delivery.',
  language: 'Language',
  currency: 'Currency',
  cancel: 'Cancel',
  continuePay: 'Continue to payment',
  redirecting: 'Redirecting…',
  close: 'Close',
  planLabelMonthly: '{name} plan · Monthly',
  planLabelYearly: '{name} plan · Yearly',
  errRequired: 'Please fill in all required fields.',
  errSlug: 'Slug may only contain lowercase letters, numbers and hyphens.',
  errCheckout:
    'Could not start checkout. Try again or email info@padel1.app',
  navHome: 'Home',
  navClubs: 'Clubs',
  navOrganizers: 'Organizers',
  navLogin: 'Sign in',
  navHow: 'How it works',
  navModules: 'Modules',
  navPlans: 'Plans',
  navFaq: 'FAQ',
  footerLinks: 'Links',
  footerContact: 'Contact',
  footerPlayers: 'Players',
  footerHelp: 'Help Center',
  footerStore: 'Store',
  footerTagline: 'Tour SaaS for organizers — buy directly with Stripe.',
  footerRights: 'All rights reserved.',
  contactSupport: 'Need help?',
}

const es: OrganizersLandingCopy = {
  ...en,
  metaTitle: 'Organizadores — Tour SaaS Platinum · Gold · Silver · Bronze | Padel1',
  metaDescription:
    'Gestión de torneos. Planes Tour SaaS Platinum, Gold, Silver y Bronze. Compra directa con Stripe desde 9,90€/mes.',
  heroEyebrow: 'Organizadores · Tour SaaS',
  heroTitle: 'Torneos sin caos.',
  heroTitleAccent: 'Control total el día del evento.',
  heroLead:
    'Inscripciones online, grupos, live y cierre en Tour — en cualquier lugar. Compra el plan y empieza ya.',
  ctaPlans: 'Ver planes y comprar',
  ctaHow: 'Cómo funciona',
  ctaWhatsApp: 'Hablar por WhatsApp',
  ctaEmail: 'Escribir a info@padel1.app',
  trustNoCommit: 'Sin permanencia',
  trustCancel: 'Cancela cuando quieras',
  trustFrom: 'Desde 9,90€/mes',
  mockupCaption: 'PADEL ONE Tour · Desktop',
  mockupAlt:
    'Mockup de escritorio de PADEL ONE Tour — equipos, fases y live del torneo',
  howEyebrow: 'Cómo funciona',
  howTitle: 'Del plan al primer torneo',
  howLead: 'Tres pasos. Pago Stripe. Credenciales Tour por email.',
  howSteps: [
    {
      title: 'Elige el plan',
      text: 'Bronze a Platinum según volumen y formatos.',
    },
    {
      title: 'Paga con Stripe',
      text: 'Organización, slug y email. Checkout seguro. Sin WhatsApp obligatorio.',
    },
    {
      title: 'Organiza en Tour',
      text: 'Acceso en tour.padel1.app. Crea el torneo y gestiona el día.',
    },
  ],
  valueEyebrow: 'Por qué Padel1 Tour',
  valueTitle: 'Hecho para quien organiza en serio',
  valueLead:
    'Del enlace de inscripción al PDF final — el mismo ecosistema que los jugadores ya usan en padel1.app.',
  values: [
    {
      title: 'Ciclo completo del torneo',
      text: 'Crear, editar, inscribir, sortear grupos, partidos, live y finalizar — en una sola pantalla limpia.',
    },
    {
      title: 'Formatos por plan',
      text: 'De Americanos a Ligas, Super Teams y formatos personalizados — según el tier SaaS.',
    },
    {
      title: 'Jugadores ya en la app',
      text: 'Inscripciones, niveles y resultados fluyen a la app del jugador. Menos WhatsApp manual.',
    },
  ],
  shotsEyebrow: 'Tour en acción',
  shotsTitle: 'Pantallas del día del evento',
  shotsLead: 'Gestión en escritorio, resultados y live en la app de los jugadores.',
  shots: [
    {
      src: '/landing/desktop/tour-desktop.jpg',
      alt: 'PADEL ONE Tour — gestión de torneo en escritorio',
      caption: 'Gestión de torneo · escritorio',
    },
    {
      src: '/landing/app-shots/resultados-torneios.jpg',
      alt: 'Resultados de torneos en la app del jugador',
      caption: 'Resultados en la app jugador',
    },
    {
      src: '/landing/app-shots/jogos.jpg',
      alt: 'Partidos y live en Padel1',
      caption: 'Partidos y live',
    },
  ],
  modulesEyebrow: 'Módulos Tour',
  modulesTitle: 'Todo lo que hace la app',
  modulesLead:
    'No es solo el pack Bronze→Platinum: estos son los módulos operativos que usas día a día para crear, gestionar y cerrar torneos.',
  modules: [
    {
      title: 'Inscripciones online',
      text: 'Enlace único compartible (redes, WhatsApp, email). Los jugadores se inscriben en el móvil; también puedes añadir jugadores manualmente en el backoffice Tour — incluso fuera de categoría, cuando lo decides tú.',
    },
    {
      title: 'Pagos Stripe (inscripciones)',
      text: 'Torneos de pago con checkout Stripe. El dinero de las inscripciones va a tu cuenta Stripe Connect — Padel1 no se queda con comisión sobre las fees de los jugadores.',
    },
    {
      title: 'Scheduling automático',
      text: 'Define pistas, horarios y duración de los partidos; Tour genera el orden de juego sin conflictos y ajusta ante walkovers o retrasos.',
    },
    {
      title: 'Gestión de pistas',
      text: 'Pistas indoor/outdoor, disponibilidad y ventanas horarias. Distribución automática de partidos entre las pistas activas.',
    },
    {
      title: 'Categorías y niveles',
      text: 'Categorías por torneo con reglas de elegibilidad. Los niveles vienen de la app jugador; en la inscripción manual controlas tú las excepciones.',
    },
    {
      title: 'Resultados y clasificaciones',
      text: 'Introducción rápida de resultados. Tablas, rankings y estadísticas se actualizan en tiempo real para staff y jugadores.',
    },
    {
      title: 'Página live pública',
      text: 'URL pública del torneo para jugadores y espectadores: partidos, resultados y standings en el navegador, sin instalar app.',
    },
    {
      title: 'Formatos de competición',
      text: 'Americanos, Grupos + Eliminatorias, Eliminatorias directas, Ligas, Super Teams, Escalera y formatos personalizados — según tu plan SaaS.',
    },
    {
      title: 'Marca y URL de la organización',
      text: 'Entrada con marca en tour.padel1.app/{slug}, colores/identidad de la organización y login dedicado para tu equipo.',
    },
    {
      title: 'App jugador Padel1',
      text: 'Inscripciones, niveles ELO, historial y notificaciones fluyen a padel1.app. Menos WhatsApp manual; el jugador ve el torneo donde ya juega.',
    },
    {
      title: 'Cierre y PDFs',
      text: 'Cierra el torneo con clasificaciones finales y materiales para compartir/archivo. Ciclo completo: crear → live → finalizar.',
    },
    {
      title: 'Asistente AI (Silver+)',
      text: 'Módulos AI Light (Silver/Gold) y AI Full (Platinum) para apoyo operativo en el backoffice — provisionados automáticamente con el plan.',
    },
  ],
  formatsEyebrow: 'Formatos',
  formatsTitle: 'Todos los formatos de torneo',
  formatsLead:
    'El plan desbloquea formatos. Bronze cubre Americanos; sube de tier para brackets, ligas y avanzados.',
  formats: [
    {
      title: 'Americano Individual',
      text: 'Pareja distinta en cada ronda. El formato más popular del pádel social y competitivo amateur.',
      tier: 'Bronze',
    },
    {
      title: 'Americano por Equipos',
      text: 'Parejas fijas con scoring americano. Ideal cuando las parejas ya vienen formadas.',
      tier: 'Bronze',
    },
    {
      title: 'Grupos + Eliminatorias',
      text: 'Fase de grupos seguida de brackets. Formato clásico con semifinales y final.',
      tier: 'Silver',
    },
    {
      title: 'Eliminatorias Directas',
      text: 'Cuadro de eliminación directa (brackets). Pierdes y sales — máxima tensión el día del evento.',
      tier: 'Gold',
    },
    {
      title: 'Ligas',
      text: 'Jornadas semanales/mensuales con clasificación continua a lo largo de la temporada.',
      tier: 'Gold',
    },
    {
      title: 'Super Teams',
      text: 'Equipos de 4+ jugadores con rotación interna. Formato social de alto volumen.',
      tier: 'Platinum',
    },
    {
      title: 'Escalera',
      text: 'Ranking dinámico: desafía a quien está encima y sube de posición. Competición continua.',
      tier: 'Platinum',
    },
    {
      title: 'Personalizados',
      text: 'Reglas a medida para eventos únicos — flexibilidad total en Platinum.',
      tier: 'Platinum',
    },
  ],
  plansEyebrow: 'Tour SaaS',
  plansTitle: 'Platinum · Gold · Silver · Bronze',
  plansLead: 'Elige el plan y paga con Stripe. Precios sin IVA.',
  billingMonthly: 'Mensual',
  billingYearly: 'Anual',
  billingSave: '−15%',
  perMonth: '/mes',
  choosePlan: 'Comprar',
  popular: 'Más popular',
  plans: [
    {
      id: 'platinum',
      name: 'Platinum',
      yearlyNote: '406,98€ facturado anualmente',
      limit: 'Torneos ilimitados',
      features: [
        'Todo de Gold',
        'Formato Super Teams',
        'Torneos Escalera',
        'Formatos Personalizados',
        'Soporte prioritario',
        'Onboarding personalizado',
      ],
    },
    {
      id: 'gold',
      name: 'Gold',
      yearlyNote: '304,98€ facturado anualmente',
      limit: 'Hasta 15 torneos/mes',
      popular: true,
      features: ['Todo de Silver', 'Formato Eliminatorias Directas', 'Ligas'],
    },
    {
      id: 'silver',
      name: 'Silver',
      yearlyNote: '202,98€ facturado anualmente',
      limit: 'Hasta 10 torneos/mes',
      features: ['Todo de Bronze', 'Formato Grupos + Eliminatorias'],
    },
    {
      id: 'bronze',
      name: 'Bronze',
      yearlyNote: '100,98€ facturado anualmente',
      limit: 'Hasta 4 torneos/mes',
      features: [
        'Americano Individual',
        'Americano por Equipos',
        'Inscripciones online',
        'Pagos Stripe',
        'Scheduling automático',
        'Página live',
      ],
    },
  ],
  plansNote:
    'Precios sin IVA. Pago seguro con Stripe. Tras el pago recibes las credenciales Tour por email.',
  navModules: 'Módulos',
  faqEyebrow: 'FAQ',
  faqTitle: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Cuáles son los requisitos previos?',
      a: 'Email válido, nombre de organización y slug único (tour.padel1.app/{slug}), y tarjeta para la suscripción SaaS en Stripe en esta página. No hace falta club físico. Para cobrar inscripciones a jugadores, conectas después tu Stripe en Tour.',
    },
    {
      q: '¿Cómo funciona Stripe en la suscripción?',
      a: 'Eliges el plan (mensual o anual −15%), rellenas organización + slug + email y pasas al Checkout Stripe. Tras el pago, el webhook provisiona la licencia y envía credenciales. WhatsApp no es obligatorio para comprar.',
    },
    {
      q: '¿Cómo es la activación?',
      a: 'Automática: organizer_tier + client_modules (tournaments; AI Light desde Silver; AI Full en Platinum) y email de acceso a tour.padel1.app. Si no llega el email, escribe a info@padel1.app o WhatsApp +351 969 365 059.',
    },
    {
      q: '¿Límites por plan?',
      a: 'Bronze 9,90€ — hasta 4 torneos/mes. Silver 19,90€ — 10/mes + Grupos+Eliminatorias + AI Light. Gold 29,90€ — 15/mes + eliminatorias directas + Ligas. Platinum 39,90€ — ilimitados + Super Teams, Escalera, personalizados, AI Full. Anual −15%. Sin IVA.',
    },
    {
      q: '¿Formatos por plan?',
      a: 'Bronze: Americanos. Silver: + Grupos+Eliminatorias. Gold: + Eliminatorias directas + Ligas. Platinum: + Super Teams, Escalera y personalizados. Inscripciones, scheduling, live y resultados en todos los planes.',
    },
    {
      q: '¿A dónde van los pagos de inscripción?',
      a: 'A tu Stripe Connect en Tour. Padel1 no cobra comisión sobre las fees de jugadores. La suscripción SaaS de esta página es un pago aparte por la licencia.',
    },
    {
      q: '¿Cancelación o cambio de plan?',
      a: 'Sin permanencia. Cancelas cuando quieras; acceso hasta fin del periodo pagado. Upgrade/downgrade prorrateado. Dudas: info@padel1.app.',
    },
    {
      q: '¿Los jugadores necesitan la app?',
      a: 'No es obligatorio para inscribirse ni ver el live. La app padel1.app aporta nivel ELO, historial y notificaciones.',
    },
    {
      q: '¿Qué soporte tengo?',
      a: 'info@padel1.app y WhatsApp +351 969 365 059; ayuda en padel1.app/help. Platinum: soporte prioritario y onboarding.',
    },
  ],
  ctaTitle: '¿Listo para organizar con Padel1 Tour?',
  ctaLead: 'Compra el plan aquí. Ayuda: WhatsApp o info@padel1.app.',
  successWithSlug: '¡Suscripción activa! Entra en tour.padel1.app/{slug}',
  successGeneric: '¡Suscripción activada!',
  modalSub: 'Suscripción',
  modalTitle: 'Crea tu cuenta',
  modalLead: 'Datos → pago Stripe → acceso Tour por email.',
  orgName: 'Nombre de la organización *',
  orgNamePh: 'Ej: Madrid Padel Club',
  orgSlug: 'Slug de la URL *',
  orgSlugHint: 'Solo minúsculas, números y guiones.',
  ownerEmail: 'Email del responsable *',
  ownerEmailHint: 'Login Tour y envío de credenciales.',
  language: 'Idioma',
  currency: 'Moneda',
  cancel: 'Cancelar',
  continuePay: 'Continuar al pago',
  redirecting: 'Redirigiendo…',
  close: 'Cerrar',
  planLabelMonthly: 'Plan {name} · Mensual',
  planLabelYearly: 'Plan {name} · Anual',
  errRequired: 'Rellena todos los campos obligatorios.',
  errSlug: 'El slug solo puede tener minúsculas, números y guiones.',
  errCheckout: 'No se pudo iniciar el checkout. Escribe a info@padel1.app',
  navHome: 'Inicio',
  navClubs: 'Clubes',
  navOrganizers: 'Organizadores',
  navLogin: 'Entrar',
  navHow: 'Cómo funciona',
  navPlans: 'Planes',
  navFaq: 'FAQ',
  footerLinks: 'Enlaces',
  footerContact: 'Contacto',
  footerPlayers: 'Jugadores',
  footerHelp: 'Centro de ayuda',
  footerStore: 'Tienda',
  footerTagline: 'Tour SaaS para organizadores — compra directa con Stripe.',
  footerRights: 'Todos los derechos reservados.',
  contactSupport: '¿Necesitas ayuda?',
}

const fr: OrganizersLandingCopy = {
  ...en,
  metaTitle: 'Organisateurs — Tour SaaS Platinum · Gold · Silver · Bronze | Padel1',
  metaDescription:
    'Gestion de tournois. Offres Tour SaaS Platinum, Gold, Silver et Bronze. Achat direct Stripe dès 9,90€/mois.',
  heroEyebrow: 'Organisateurs · Tour SaaS',
  heroTitle: 'Des tournois sans chaos.',
  heroTitleAccent: 'Le contrôle le jour J.',
  heroLead:
    'Inscriptions en ligne, groupes, live et clôture dans Tour — partout. Achetez le plan et démarrez.',
  ctaPlans: 'Voir les plans et acheter',
  ctaHow: 'Comment ça marche',
  ctaWhatsApp: 'Parler sur WhatsApp',
  ctaEmail: 'Écrire à info@padel1.app',
  trustNoCommit: 'Sans engagement',
  trustCancel: 'Résiliez quand vous voulez',
  trustFrom: 'Dès 9,90€/mois',
  mockupCaption: 'PADEL ONE Tour · Desktop',
  mockupAlt:
    'Mockup desktop de PADEL ONE Tour — équipes, phases et live du tournoi',
  howEyebrow: 'Comment ça marche',
  howTitle: 'Du plan au premier tournoi',
  howLead: 'Trois étapes. Paiement Stripe. Identifiants Tour par email.',
  howSteps: [
    {
      title: 'Choisissez le plan',
      text: 'Bronze à Platinum selon volume et formats.',
    },
    {
      title: 'Payez avec Stripe',
      text: 'Organisation, slug et email. Checkout sécurisé. WhatsApp non obligatoire.',
    },
    {
      title: 'Organisez dans Tour',
      text: 'Accès sur tour.padel1.app. Créez le tournoi et gérez le jour J.',
    },
  ],
  valueEyebrow: 'Pourquoi Padel1 Tour',
  valueTitle: 'Conçu pour les organisateurs sérieux',
  valueLead:
    'Du lien d’inscription au PDF final — le même écosystème que les joueurs utilisent déjà sur padel1.app.',
  values: [
    {
      title: 'Cycle complet du tournoi',
      text: 'Créer, éditer, inscrire, tirer les groupes, matchs, live et clôturer — sur un seul écran clair.',
    },
    {
      title: 'Formats par plan',
      text: 'Des Americanos aux Ligues, Super Teams et formats personnalisés — selon le tier SaaS.',
    },
    {
      title: 'Joueurs déjà dans l’app',
      text: 'Inscriptions, niveaux et résultats affluent vers l’app joueur. Moins de WhatsApp manuel.',
    },
  ],
  shotsEyebrow: 'Tour en action',
  shotsTitle: 'Écrans du jour de l’événement',
  shotsLead: 'Gestion sur desktop, résultats et live dans l’app joueur.',
  shots: [
    {
      src: '/landing/desktop/tour-desktop.jpg',
      alt: 'PADEL ONE Tour — gestion de tournoi sur desktop',
      caption: 'Gestion de tournoi · desktop',
    },
    {
      src: '/landing/app-shots/resultados-torneios.jpg',
      alt: 'Résultats de tournois dans l’app joueur',
      caption: 'Résultats dans l’app joueur',
    },
    {
      src: '/landing/app-shots/jogos.jpg',
      alt: 'Matchs et live dans Padel1',
      caption: 'Matchs & live',
    },
  ],
  modulesEyebrow: 'Modules Tour',
  modulesTitle: 'Tout ce que fait l’app',
  modulesLead:
    'Pas seulement les packs Bronze→Platinum : ce sont les modules opérationnels que vous utilisez au quotidien pour créer, gérer et clôturer des tournois.',
  modules: [
    {
      title: 'Inscriptions en ligne',
      text: 'Lien unique partageable (réseaux, WhatsApp, email). Les joueurs s’inscrivent sur mobile ; vous pouvez aussi ajouter des joueurs manuellement dans le backoffice Tour — y compris hors catégorie, quand vous le décidez.',
    },
    {
      title: 'Paiements Stripe (inscriptions)',
      text: 'Tournois payants avec checkout Stripe. Les frais d’inscription vont sur votre compte Stripe Connect — Padel1 ne prend aucune commission sur les fees joueurs.',
    },
    {
      title: 'Scheduling automatique',
      text: 'Définissez terrains, créneaux et durée des matchs ; Tour génère l’ordre de jeu sans conflits et s’ajuste en cas de walkovers ou retards.',
    },
    {
      title: 'Gestion des terrains',
      text: 'Terrains indoor/outdoor, disponibilité et fenêtres horaires. Distribution automatique des matchs sur les terrains actifs.',
    },
    {
      title: 'Catégories et niveaux',
      text: 'Catégories par tournoi avec règles d’éligibilité. Les niveaux viennent de l’app joueur ; en inscription manuelle, vous contrôlez les exceptions.',
    },
    {
      title: 'Résultats et classements',
      text: 'Saisie rapide des résultats. Tableaux, rankings et stats se mettent à jour en temps réel pour le staff et les joueurs.',
    },
    {
      title: 'Page live publique',
      text: 'URL publique du tournoi pour joueurs et spectateurs : matchs, résultats et standings dans le navigateur, sans installer l’app.',
    },
    {
      title: 'Formats de compétition',
      text: 'Americanos, Groupes + Éliminatoires, Éliminatoires directes, Ligues, Super Teams, Échelle et formats personnalisés — selon votre plan SaaS.',
    },
    {
      title: 'Marque et URL de l’organisation',
      text: 'Entrée brandée sur tour.padel1.app/{slug}, couleurs/identité de l’organisation et login dédié pour votre équipe.',
    },
    {
      title: 'App joueur Padel1',
      text: 'Inscriptions, niveaux ELO, historique et notifications affluent vers padel1.app. Moins de WhatsApp manuel ; le joueur voit le tournoi là où il joue déjà.',
    },
    {
      title: 'Clôture et PDF',
      text: 'Clôturez le tournoi avec classements finaux et supports à partager/archiver. Cycle complet : créer → live → finaliser.',
    },
    {
      title: 'Assistant AI (Silver+)',
      text: 'Modules AI Light (Silver/Gold) et AI Full (Platinum) pour l’aide opérationnelle en backoffice — provisionnés automatiquement avec le plan.',
    },
  ],
  formatsEyebrow: 'Formats',
  formatsTitle: 'Tous les formats de tournoi',
  formatsLead:
    'Le plan débloque les formats. Bronze couvre les Americanos ; montez de tier pour brackets, ligues et avancés.',
  formats: [
    {
      title: 'Americano Individuel',
      text: 'Partenaire différent à chaque tour. Le format le plus populaire du padel social et amateur compétitif.',
      tier: 'Bronze',
    },
    {
      title: 'Americano par Équipes',
      text: 'Paires fixes avec scoring americano. Idéal quand les paires arrivent déjà formées.',
      tier: 'Bronze',
    },
    {
      title: 'Groupes + Éliminatoires',
      text: 'Phase de groupes puis brackets. Format classique avec demies et finale.',
      tier: 'Silver',
    },
    {
      title: 'Éliminatoires Directes',
      text: 'Tableau à élimination directe (brackets). Perdu = éliminé — tension maximale le jour J.',
      tier: 'Gold',
    },
    {
      title: 'Ligues',
      text: 'Journées hebdomadaires/mensuelles avec classement continu sur toute la saison.',
      tier: 'Gold',
    },
    {
      title: 'Super Teams',
      text: 'Équipes de 4+ joueurs avec rotation interne. Format social à fort volume.',
      tier: 'Platinum',
    },
    {
      title: 'Échelle',
      text: 'Classement dynamique : défiez celui qui est au-dessus et grimpez. Compétition continue.',
      tier: 'Platinum',
    },
    {
      title: 'Personnalisés',
      text: 'Règles sur mesure pour des événements uniques — flexibilité totale en Platinum.',
      tier: 'Platinum',
    },
  ],
  plansEyebrow: 'Tour SaaS',
  plansTitle: 'Platinum · Gold · Silver · Bronze',
  plansLead: 'Choisissez le plan et payez avec Stripe. Prix HT.',
  billingMonthly: 'Mensuel',
  billingYearly: 'Annuel',
  billingSave: '−15%',
  perMonth: '/mois',
  choosePlan: 'Acheter',
  popular: 'Le plus populaire',
  plans: [
    {
      id: 'platinum',
      name: 'Platinum',
      yearlyNote: '406,98€ facturé annuellement',
      limit: 'Tournois illimités',
      features: [
        'Tout de Gold',
        'Format Super Teams',
        'Tournois Échelle',
        'Formats Personnalisés',
        'Support prioritaire',
        'Onboarding personnalisé',
      ],
    },
    {
      id: 'gold',
      name: 'Gold',
      yearlyNote: '304,98€ facturé annuellement',
      limit: 'Jusqu’à 15 tournois/mois',
      popular: true,
      features: ['Tout de Silver', 'Format Éliminatoires Directes', 'Ligues'],
    },
    {
      id: 'silver',
      name: 'Silver',
      yearlyNote: '202,98€ facturé annuellement',
      limit: 'Jusqu’à 10 tournois/mois',
      features: ['Tout de Bronze', 'Format Groupes + Éliminatoires'],
    },
    {
      id: 'bronze',
      name: 'Bronze',
      yearlyNote: '100,98€ facturé annuellement',
      limit: 'Jusqu’à 4 tournois/mois',
      features: [
        'Americano Individuel',
        'Americano par Équipes',
        'Inscriptions en ligne',
        'Paiements Stripe',
        'Scheduling automatique',
        'Page live',
      ],
    },
  ],
  plansNote:
    'Prix HT. Paiement Stripe sécurisé. Après paiement, identifiants Tour par email.',
  navModules: 'Modules',
  faqEyebrow: 'FAQ',
  faqTitle: 'Questions fréquentes',
  faq: [
    {
      q: 'Quels sont les prérequis ?',
      a: 'Email valide, nom d’organisation et slug unique (tour.padel1.app/{slug}), et carte pour l’abonnement SaaS Stripe sur cette page. Pas besoin de club physique. Pour encaisser les inscriptions joueurs, connectez ensuite votre Stripe dans Tour.',
    },
    {
      q: 'Comment fonctionne Stripe pour l’abonnement ?',
      a: 'Choisissez le plan (mensuel ou annuel −15 %), renseignez organisation + slug + email, puis Checkout Stripe. Après paiement, le webhook provisionne la licence et envoie les identifiants. WhatsApp n’est pas obligatoire pour acheter.',
    },
    {
      q: 'Comment se passe l’activation ?',
      a: 'Automatique : organizer_tier + client_modules (tournaments ; AI Light dès Silver ; AI Full en Platinum) et email d’accès à tour.padel1.app. Sans email, contactez info@padel1.app ou WhatsApp +351 969 365 059.',
    },
    {
      q: 'Quelles sont les limites par plan ?',
      a: 'Bronze 9,90€ — jusqu’à 4 tournois/mois. Silver 19,90€ — 10/mois + Groupes+Éliminatoires + AI Light. Gold 29,90€ — 15/mois + éliminatoires directes + Ligues. Platinum 39,90€ — illimités + Super Teams, Échelle, personnalisés, AI Full. Annuel −15 %. HT.',
    },
    {
      q: 'Quels formats par plan ?',
      a: 'Bronze : Americanos. Silver : + Groupes+Éliminatoires. Gold : + Éliminatoires directes + Ligues. Platinum : + Super Teams, Échelle et personnalisés. Inscriptions, scheduling, live et résultats sur tous les plans.',
    },
    {
      q: 'Où vont les paiements d’inscription ?',
      a: 'Sur votre Stripe Connect dans Tour. Padel1 ne prend pas de commission sur les frais joueurs. L’abonnement SaaS de cette page est un paiement séparé pour la licence.',
    },
    {
      q: 'Annulation ou changement de plan ?',
      a: 'Sans engagement. Résiliation libre ; accès jusqu’à la fin de la période payée. Upgrade/downgrade au prorata. Questions : info@padel1.app.',
    },
    {
      q: 'Les joueurs ont-ils besoin de l’app ?',
      a: 'Pas obligatoire pour s’inscrire ou voir le live. L’app padel1.app apporte niveau ELO, historique et notifications.',
    },
    {
      q: 'Quel support ?',
      a: 'info@padel1.app et WhatsApp +351 969 365 059 ; aide sur padel1.app/help. Platinum : support prioritaire et onboarding.',
    },
  ],
  ctaTitle: 'Prêt à organiser avec Padel1 Tour ?',
  ctaLead: 'Achetez le plan ici. Aide : WhatsApp ou info@padel1.app.',
  successWithSlug: 'Abonnement actif ! Ouvrez tour.padel1.app/{slug}',
  successGeneric: 'Abonnement activé !',
  modalSub: 'Abonnement',
  modalTitle: 'Créer votre compte',
  modalLead: 'Données → paiement Stripe → accès Tour par email.',
  orgName: 'Nom de l’organisation *',
  orgNamePh: 'Ex. : Madrid Padel Club',
  orgSlug: 'Slug URL *',
  orgSlugHint: 'Minuscules, chiffres et tirets uniquement.',
  ownerEmail: 'Email du responsable *',
  ownerEmailHint: 'Login Tour et envoi des identifiants.',
  language: 'Langue',
  currency: 'Devise',
  cancel: 'Annuler',
  continuePay: 'Continuer vers le paiement',
  redirecting: 'Redirection…',
  close: 'Fermer',
  planLabelMonthly: 'Offre {name} · Mensuel',
  planLabelYearly: 'Offre {name} · Annuel',
  errRequired: 'Remplissez tous les champs obligatoires.',
  errSlug: 'Le slug ne peut contenir que minuscules, chiffres et tirets.',
  errCheckout: 'Impossible de démarrer le checkout. Écrivez à info@padel1.app',
  navHome: 'Accueil',
  navClubs: 'Clubs',
  navOrganizers: 'Organisateurs',
  navLogin: 'Connexion',
  navHow: 'Comment ça marche',
  navPlans: 'Plans',
  navFaq: 'FAQ',
  footerLinks: 'Liens',
  footerContact: 'Contact',
  footerPlayers: 'Joueurs',
  footerHelp: "Centre d'aide",
  footerStore: 'Boutique',
  footerTagline: 'Tour SaaS pour organisateurs — achat direct Stripe.',
  footerRights: 'Tous droits réservés.',
  contactSupport: 'Besoin d’aide ?',
}

const BY_LOCALE: Record<Language, OrganizersLandingCopy> = { pt, en, es, fr }

export function getOrganizersLandingCopy(locale: Language): OrganizersLandingCopy {
  return BY_LOCALE[locale] || en
}
