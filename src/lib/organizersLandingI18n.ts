import type { Language } from './translations'

/** Tour SaaS tiers — mesma oferta que store.padel1.app/organizers (HUB-147). */
export type OrganizerPlanId = 'platinum' | 'gold' | 'silver' | 'bronze'

export type OrganizerPlanCopy = {
  id: OrganizerPlanId
  name: string
  price: string
  period: string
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
  ctaWhatsApp: string
  ctaEmail: string
  mockupCaption: string
  mockupAlt: string
  valueEyebrow: string
  valueTitle: string
  valueLead: string
  values: { title: string; text: string }[]
  plansEyebrow: string
  plansTitle: string
  plansLead: string
  popular: string
  plans: OrganizerPlanCopy[]
  plansNote: string
  ctaTitle: string
  ctaLead: string
  navHome: string
  navClubs: string
  navOrganizers: string
  navLogin: string
  footerLinks: string
  footerContact: string
  footerPlayers: string
  footerHelp: string
  footerStore: string
  footerTagline: string
  footerRights: string
}

const pt: OrganizersLandingCopy = {
  metaTitle: 'Organizadores — Tour SaaS Platinum · Gold · Silver · Bronze | Padel1',
  metaDescription:
    'Planos Tour SaaS para organizadores: Platinum, Gold, Silver e Bronze. Desde 9,90€/mês. WhatsApp ou info@padel1.app.',
  heroEyebrow: 'Organizadores · Tour SaaS',
  heroTitle: 'Torneios sem caos.',
  heroTitleAccent: 'Controlo total no dia.',
  heroLead:
    'Inscrições online, grupos, live e finalização no Tour — em qualquer local, sem precisares de um clube físico.',
  ctaWhatsApp: 'Falar no WhatsApp',
  ctaEmail: 'Escrever para info@padel1.app',
  mockupCaption: 'PADEL ONE Tour · Desktop',
  mockupAlt:
    'Mockup desktop do PADEL ONE Tour — gestão de equipas, fases e live de um torneio',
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
  plansEyebrow: 'Tour SaaS',
  plansTitle: 'Platinum · Gold · Silver · Bronze',
  plansLead:
    'Escolhe o plano certo para o volume de torneios. Preços alinhados com o Stripe / Hub (sem IVA).',
  popular: 'Mais popular',
  plans: [
    {
      id: 'platinum',
      name: 'Platinum',
      price: '39,90€',
      period: '/mês',
      yearlyNote: '33,92€/mês · 406,98€ facturado anualmente (−15%)',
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
      price: '29,90€',
      period: '/mês',
      yearlyNote: '25,42€/mês · 304,98€ facturado anualmente (−15%)',
      limit: 'Até 15 torneios/mês',
      popular: true,
      features: ['Tudo do Silver', 'Formato Eliminatórias Diretas', 'Ligas'],
    },
    {
      id: 'silver',
      name: 'Silver',
      price: '19,90€',
      period: '/mês',
      yearlyNote: '16,92€/mês · 202,98€ facturado anualmente (−15%)',
      limit: 'Até 10 torneios/mês',
      features: ['Tudo do Bronze', 'Formato Grupos + Eliminatórias'],
    },
    {
      id: 'bronze',
      name: 'Bronze',
      price: '9,90€',
      period: '/mês',
      yearlyNote: '8,42€/mês · 100,98€ facturado anualmente (−15%)',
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
    'Preços sem IVA. Tiers hardcoded no Hub/Edge (stripe-checkout + provision-saas-license). Activação via equipa Padel1 — WhatsApp ou info@padel1.app.',
  ctaTitle: 'Pronto a organizar com Padel1 Tour?',
  ctaLead:
    'Diz-nos o volume de torneios e o tier (Platinum / Gold / Silver / Bronze). Respondemos por WhatsApp ou email.',
  navHome: 'Início',
  navClubs: 'Clubes',
  navOrganizers: 'Organizadores',
  navLogin: 'Entrar',
  footerLinks: 'Links',
  footerContact: 'Contacto',
  footerPlayers: 'Jogadores',
  footerHelp: 'Centro de Ajuda',
  footerStore: 'Loja',
  footerTagline: 'Tour SaaS para organizadores — Platinum · Gold · Silver · Bronze.',
  footerRights: 'Todos os direitos reservados.',
}

const en: OrganizersLandingCopy = {
  metaTitle: 'Organizers — Tour SaaS Platinum · Gold · Silver · Bronze | Padel1',
  metaDescription:
    'Tour SaaS plans for organizers: Platinum, Gold, Silver and Bronze. From €9.90/mo. WhatsApp or info@padel1.app.',
  heroEyebrow: 'Organizers · Tour SaaS',
  heroTitle: 'Tournaments without the chaos.',
  heroTitleAccent: 'Full control on match day.',
  heroLead:
    'Online entries, groups, live and wrap-up in Tour — anywhere, no physical club required.',
  ctaWhatsApp: 'Chat on WhatsApp',
  ctaEmail: 'Email info@padel1.app',
  mockupCaption: 'PADEL ONE Tour · Desktop',
  mockupAlt:
    'Desktop mockup of PADEL ONE Tour — teams, phases and live tournament ops',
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
  plansEyebrow: 'Tour SaaS',
  plansTitle: 'Platinum · Gold · Silver · Bronze',
  plansLead:
    'Pick the plan that matches your tournament volume. Prices aligned with Stripe / Hub (ex-VAT).',
  popular: 'Most popular',
  plans: [
    {
      id: 'platinum',
      name: 'Platinum',
      price: '€39.90',
      period: '/mo',
      yearlyNote: '€33.92/mo · €406.98 billed yearly (−15%)',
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
      price: '€29.90',
      period: '/mo',
      yearlyNote: '€25.42/mo · €304.98 billed yearly (−15%)',
      limit: 'Up to 15 tournaments/mo',
      popular: true,
      features: ['Everything in Silver', 'Direct knockouts format', 'Leagues'],
    },
    {
      id: 'silver',
      name: 'Silver',
      price: '€19.90',
      period: '/mo',
      yearlyNote: '€16.92/mo · €202.98 billed yearly (−15%)',
      limit: 'Up to 10 tournaments/mo',
      features: ['Everything in Bronze', 'Groups + Knockouts format'],
    },
    {
      id: 'bronze',
      name: 'Bronze',
      price: '€9.90',
      period: '/mo',
      yearlyNote: '€8.42/mo · €100.98 billed yearly (−15%)',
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
    'Prices ex-VAT. Tiers hardcoded in Hub/Edge (stripe-checkout + provision-saas-license). Activation via Padel1 team — WhatsApp or info@padel1.app.',
  ctaTitle: 'Ready to organize with Padel1 Tour?',
  ctaLead:
    'Tell us your tournament volume and tier (Platinum / Gold / Silver / Bronze). We reply on WhatsApp or email.',
  navHome: 'Home',
  navClubs: 'Clubs',
  navOrganizers: 'Organizers',
  navLogin: 'Sign in',
  footerLinks: 'Links',
  footerContact: 'Contact',
  footerPlayers: 'Players',
  footerHelp: 'Help Center',
  footerStore: 'Store',
  footerTagline: 'Tour SaaS for organizers — Platinum · Gold · Silver · Bronze.',
  footerRights: 'All rights reserved.',
}

const es: OrganizersLandingCopy = {
  ...en,
  metaTitle: 'Organizadores — Tour SaaS Platinum · Gold · Silver · Bronze | Padel1',
  metaDescription:
    'Planes Tour SaaS: Platinum, Gold, Silver y Bronze. Desde 9,90€/mes. WhatsApp o info@padel1.app.',
  heroEyebrow: 'Organizadores · Tour SaaS',
  heroTitle: 'Torneos sin caos.',
  heroTitleAccent: 'Control total el día del evento.',
  heroLead:
    'Inscripciones online, grupos, live y cierre en Tour — en cualquier lugar, sin club físico.',
  ctaWhatsApp: 'Hablar por WhatsApp',
  ctaEmail: 'Escribir a info@padel1.app',
  valueEyebrow: 'Por qué Padel1 Tour',
  valueTitle: 'Hecho para quien organiza en serio',
  popular: 'Más popular',
  ctaTitle: '¿Listo para organizar con Padel1 Tour?',
  ctaLead:
    'Cuéntanos tu volumen de torneos y el tier. Respondemos por WhatsApp o email.',
  navHome: 'Inicio',
  navClubs: 'Clubes',
  navOrganizers: 'Organizadores',
  navLogin: 'Entrar',
  footerPlayers: 'Jugadores',
  footerHelp: 'Centro de ayuda',
  footerStore: 'Tienda',
  footerTagline: 'Tour SaaS para organizadores — Platinum · Gold · Silver · Bronze.',
  footerRights: 'Todos los derechos reservados.',
}

const fr: OrganizersLandingCopy = {
  ...en,
  metaTitle: 'Organisateurs — Tour SaaS Platinum · Gold · Silver · Bronze | Padel1',
  metaDescription:
    'Offres Tour SaaS : Platinum, Gold, Silver et Bronze. Dès 9,90€/mois. WhatsApp ou info@padel1.app.',
  heroEyebrow: 'Organisateurs · Tour SaaS',
  heroTitle: 'Des tournois sans chaos.',
  heroTitleAccent: 'Le contrôle le jour J.',
  heroLead:
    'Inscriptions en ligne, groupes, live et clôture dans Tour — partout, sans club physique.',
  ctaWhatsApp: 'Parler sur WhatsApp',
  ctaEmail: 'Écrire à info@padel1.app',
  valueEyebrow: 'Pourquoi Padel1 Tour',
  valueTitle: 'Conçu pour les organisateurs sérieux',
  popular: 'Le plus populaire',
  ctaTitle: 'Prêt à organiser avec Padel1 Tour ?',
  ctaLead:
    'Indiquez votre volume de tournois et le tier. Réponse WhatsApp ou email.',
  navHome: 'Accueil',
  navClubs: 'Clubs',
  navOrganizers: 'Organisateurs',
  navLogin: 'Connexion',
  footerPlayers: 'Joueurs',
  footerHelp: "Centre d'aide",
  footerStore: 'Boutique',
  footerTagline: 'Tour SaaS pour organisateurs — Platinum · Gold · Silver · Bronze.',
  footerRights: 'Tous droits réservés.',
}

const BY_LOCALE: Record<Language, OrganizersLandingCopy> = { pt, en, es, fr }

export function getOrganizersLandingCopy(locale: Language): OrganizersLandingCopy {
  return BY_LOCALE[locale] || en
}
