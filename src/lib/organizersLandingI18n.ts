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
  formatsEyebrow: string
  formatsTitle: string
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
  formatsEyebrow: 'Formatos',
  formatsTitle: 'Todos os formatos de torneio',
  formats: [
    {
      title: 'Americano Individual',
      text: 'Parceiro diferente a cada ronda. O formato mais popular do padel.',
      tier: 'Bronze',
    },
    {
      title: 'Americano por Equipas',
      text: 'Duplas fixas no formato americano.',
      tier: 'Bronze',
    },
    {
      title: 'Grupos + Eliminatórias',
      text: 'Fase de grupos seguida de brackets.',
      tier: 'Silver',
    },
    {
      title: 'Eliminatórias Diretas',
      text: 'Quadro de eliminação directa.',
      tier: 'Gold',
    },
    {
      title: 'Ligas',
      text: 'Jornadas e classificação contínua.',
      tier: 'Gold',
    },
    {
      title: 'Super Teams · Escada · Personalizados',
      text: 'Equipas alargadas, ranking dinâmico e regras à medida.',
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
      q: 'Preciso de ter um clube?',
      a: 'Não. Tour é para organizadores independentes — clubes parceiros, pavilhões ou outdoor.',
    },
    {
      q: 'Como compro o plano?',
      a: 'Nesta página: escolhe o tier, preenche organização + email e avanças para o Stripe. Sem contacto obrigatório.',
    },
    {
      q: 'Os jogadores precisam da app?',
      a: 'Não é obrigatório. Inscrição e live funcionam no browser; a app Padel1 dá níveis, histórico e notificações.',
    },
    {
      q: 'Posso mudar de plano?',
      a: 'Sim — upgrade ou downgrade a qualquer momento, proporcional ao ciclo de facturação.',
    },
    {
      q: 'Para onde vão os pagamentos das inscrições?',
      a: 'Para a tua conta Stripe. Não cobramos comissão sobre as inscrições dos jogadores.',
    },
    {
      q: 'Há fidelização?',
      a: 'Não. Cancela quando quiseres. O anual tem −15% no pagamento adiantado do ano.',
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
  formatsEyebrow: 'Formats',
  formatsTitle: 'Every tournament format',
  formats: [
    {
      title: 'Individual Americano',
      text: 'New partner each round. Padel’s most popular format.',
      tier: 'Bronze',
    },
    {
      title: 'Team Americano',
      text: 'Fixed pairs in Americano scoring.',
      tier: 'Bronze',
    },
    {
      title: 'Groups + Knockouts',
      text: 'Group stage then brackets.',
      tier: 'Silver',
    },
    {
      title: 'Direct knockouts',
      text: 'Single-elimination brackets.',
      tier: 'Gold',
    },
    {
      title: 'Leagues',
      text: 'Matchdays and continuous standings.',
      tier: 'Gold',
    },
    {
      title: 'Super Teams · Ladder · Custom',
      text: 'Large teams, dynamic ranking and custom rules.',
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
      q: 'Do I need a club?',
      a: 'No. Tour is for independent organizers — partner clubs, halls or outdoor venues.',
    },
    {
      q: 'How do I buy a plan?',
      a: 'On this page: pick a tier, enter organization + email, then Stripe. No contact required.',
    },
    {
      q: 'Do players need the app?',
      a: 'Not required. Entry and live work in the browser; the Padel1 app adds levels, history and push.',
    },
    {
      q: 'Can I change plans?',
      a: 'Yes — upgrade or downgrade anytime, prorated to the billing cycle.',
    },
    {
      q: 'Where do entry fees go?',
      a: 'Straight to your Stripe account. We take no cut of player entry fees.',
    },
    {
      q: 'Is there a lock-in?',
      a: 'No. Cancel anytime. Yearly billing is −15% prepaid for the full year.',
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
  shotsEyebrow: 'Tour en acción',
  shotsTitle: 'Pantallas del día del evento',
  formatsEyebrow: 'Formatos',
  formatsTitle: 'Todos los formatos de torneo',
  plansEyebrow: 'Tour SaaS',
  plansLead: 'Elige el plan y paga con Stripe. Precios sin IVA.',
  billingMonthly: 'Mensual',
  billingYearly: 'Anual',
  choosePlan: 'Comprar',
  popular: 'Más popular',
  plansNote:
    'Precios sin IVA. Pago seguro con Stripe. Tras el pago recibes las credenciales Tour por email.',
  faqEyebrow: 'FAQ',
  faqTitle: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Necesito un club?',
      a: 'No. Tour es para organizadores independientes.',
    },
    {
      q: '¿Cómo compro el plan?',
      a: 'En esta página: elige el tier, organización + email y Stripe.',
    },
    {
      q: '¿Hay permanencia?',
      a: 'No. Cancela cuando quieras. Anual con −15%.',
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
  shotsEyebrow: 'Tour en action',
  shotsTitle: 'Écrans du jour de l’événement',
  formatsEyebrow: 'Formats',
  formatsTitle: 'Tous les formats de tournoi',
  plansLead: 'Choisissez le plan et payez avec Stripe. Prix HT.',
  billingMonthly: 'Mensuel',
  billingYearly: 'Annuel',
  choosePlan: 'Acheter',
  popular: 'Le plus populaire',
  plansNote:
    'Prix HT. Paiement Stripe sécurisé. Après paiement, identifiants Tour par email.',
  faqTitle: 'Questions fréquentes',
  faq: [
    {
      q: 'Faut-il un club ?',
      a: 'Non. Tour est pour organisateurs indépendants.',
    },
    {
      q: 'Comment acheter ?',
      a: 'Sur cette page : tier, organisation + email, puis Stripe.',
    },
    {
      q: 'Y a-t-il un engagement ?',
      a: 'Non. Résiliation libre. Annuel −15%.',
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
