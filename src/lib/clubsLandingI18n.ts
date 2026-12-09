import type { Language } from './translations'

export type ClubsFeatureRow = {
  title: string
  benefit: string
}

export type ClubsFaqItem = {
  q: string
  a: string
}

export type ClubsLandingCopy = {
  metaTitle: string
  metaDescription: string
  navHome: string
  navClubs: string
  navOrganizers: string
  navLogin: string
  navFeatures: string
  navPlans: string
  navDemo: string
  heroEyebrow: string
  heroTitle: string
  heroLead: string
  ctaDemo: string
  ctaFeatures: string
  mockupCaption: string
  mockupAlt: string
  featuresEyebrow: string
  featuresTitle: string
  featuresLead: string
  featuresColFeature: string
  featuresColBenefit: string
  features: ClubsFeatureRow[]
  caseEyebrow: string
  caseTitle: string
  caseLead: string
  casePartner: string
  casePartnerUrl: string
  caseQuote: string
  caseQuoteAuthor: string
  caseQuoteRole: string
  caseStats: { label: string; value: string; note?: string }[]
  casePhotoAlt1: string
  casePhotoAlt2: string
  casePlaceholderNote: string
  formEyebrow: string
  formTitle: string
  formLead: string
  formName: string
  formEmail: string
  formClub: string
  formCountry: string
  formCourts: string
  formPhone: string
  formPhoneOptional: string
  formSubmit: string
  formSending: string
  formSuccess: string
  formError: string
  formPrivacy: string
  plansEyebrow: string
  plansTitle: string
  plansLead: string
  plansMonthly: string
  plansAnnual: string
  plansVat: string
  plansCtaLight: string
  plansCtaFull: string
  plansRecommended: string
  installEyebrow: string
  installTitle: string
  installLead: string
  installSteps: { title: string; text: string }[]
  supportEyebrow: string
  supportTitle: string
  supportLead: string
  supportItems: { title: string; text: string }[]
  faqEyebrow: string
  faqTitle: string
  faq: ClubsFaqItem[]
  footerTagline: string
  footerLinks: string
  footerContact: string
  footerPlayers: string
  footerHelp: string
  footerStore: string
  footerRights: string
}

const pt: ClubsLandingCopy = {
  metaTitle: 'Padel1 for Clubs — Software de gestão de clube | Demo grátis',
  metaDescription:
    'Software B2B para clubes de padel: reservas, campos, pagamentos, torneios, base de jogadores, ELO, rewards, aulas e relatórios. Agenda uma demo grátis.',
  navHome: 'Jogadores',
  navClubs: 'Clubes',
  navOrganizers: 'Organizadores',
  navLogin: 'Entrar',
  navFeatures: 'Features',
  navPlans: 'Planos',
  navDemo: 'Demo',
  heroEyebrow: 'PADEL1 FOR CLUBS',
  heroTitle: 'Run your club. Grow your community.',
  heroLead:
    'Software de gestão de clube para aumentar ocupação, receitas e fidelização — reservas, torneios, academia e app de jogadores num só ecossistema.',
  ctaDemo: 'Book a free demo',
  ctaFeatures: 'See features',
  mockupCaption: 'Padel1 Manager · Dashboard',
  mockupAlt: 'Mock dashboard do Padel1 Manager com reservas, torneios e métricas do clube',
  featuresEyebrow: 'Benefícios',
  featuresTitle: 'Feito para vender e operar o clube',
  featuresLead:
    'Cada módulo resolve um problema real de receção, ocupação ou retenção — não é uma lista de features técnicas.',
  featuresColFeature: 'Módulo',
  featuresColBenefit: 'O que ganhas',
  features: [
    {
      title: 'Reservas online',
      benefit: 'Menos WhatsApp na receção; horários enchidos fora das horas de ponta.',
    },
    {
      title: 'Gestão de campos',
      benefit: 'Preços, iluminação e ocupação por campo — visão operacional em tempo real.',
    },
    {
      title: 'Pagamentos',
      benefit: 'Sócio vs não-sócio, pagamento no clube ou online — menos dívidas e confusão.',
    },
    {
      title: 'Torneios & ligas',
      benefit: 'Inscrições, quadros e resultados ligados à app dos jogadores.',
    },
    {
      title: 'Base de jogadores',
      benefit: 'CRM do clube: contactos, níveis, histórico e comunicação.',
    },
    {
      title: 'ELO & níveis',
      benefit: 'Matchmaking justo e rankings do clube que mantêm a comunidade activa.',
    },
    {
      title: 'Rewards',
      benefit: 'Fidelização com pontos e catálogo — jogadores voltam e gastam no bar.',
    },
    {
      title: 'Aulas & academia',
      benefit: 'Tipos de aula, packs e inscrição sem folhas Excel.',
    },
    {
      title: 'Relatórios',
      benefit: 'Ocupação, receitas e actividade — decisões com números, não feeling.',
    },
  ],
  caseEyebrow: 'Case study',
  caseTitle: 'Albufeira Padel Clube',
  caseLead:
    'Parceiro público em produção com Padel1 Manager + Tour + app jogadores — operação real, não demo de feira.',
  casePartner: 'albufeirapadelclube.pt',
  casePartnerUrl: 'https://albufeirapadelclube.pt',
  caseQuote:
    'Centralizámos reservas, torneios e a comunidade de jogadores num só sistema. A receção ganhou tempo; os campos enchem com menos fricção.',
  caseQuoteAuthor: 'Equipa APC',
  caseQuoteRole: 'Parceiro Padel1 · Albufeira',
  caseStats: [
    { label: 'Campos', value: '5', note: '2 exteriores + 3 interiores' },
    { label: 'Jogadores no clube', value: '469', note: 'ligados na app' },
    { label: 'Reservas registadas', value: '4 116', note: 'histórico na plataforma' },
    { label: 'Torneios', value: '143', note: 'gestão Tour / clube' },
  ],
  casePhotoAlt1: 'Campos do Albufeira Padel Clube',
  casePhotoAlt2: 'Ambiente e comunidade no Albufeira Padel Clube',
  casePlaceholderNote:
    'Números extraídos da operação Padel1 do parceiro. Testemunho resumido com a equipa — citação completa sob pedido.',
  formEyebrow: 'Demo grátis',
  formTitle: 'Book a free demo',
  formLead: 'Conta-nos sobre o teu clube. Respondemos em dia útil com slot de demonstração.',
  formName: 'Nome',
  formEmail: 'Email',
  formClub: 'Clube',
  formCountry: 'País',
  formCourts: 'Nº de campos',
  formPhone: 'Telefone',
  formPhoneOptional: 'opcional',
  formSubmit: 'Pedir demo',
  formSending: 'A enviar…',
  formSuccess: 'Pedido recebido. Entramos em contacto em breve.',
  formError: 'Não foi possível enviar. Tenta outra vez ou escreve para info@padel1.app.',
  formPrivacy: 'Usamos os dados só para agendar a demo. Sem spam.',
  plansEyebrow: 'Planos indicativos',
  plansTitle: 'Light ou Full / Manager',
  plansLead:
    'Preços do catálogo Hub (sem IVA). Light se já tens software de reservas; Full para digitalizar tudo.',
  plansMonthly: 'Mensal',
  plansAnnual: 'Anual',
  plansVat: 'Preços sem IVA · Contacto: info@padel1.app',
  plansCtaLight: 'Quero Light',
  plansCtaFull: 'Quero Full / Manager',
  plansRecommended: 'Recomendado',
  installEyebrow: 'Instalação',
  installTitle: 'Do contrato ao go-live',
  installLead: 'Onboarding acompanhado — sem projectos de 6 meses.',
  installSteps: [
    {
      title: 'Discovery & demo',
      text: 'Mapeamos reservas, academia, bar e torneios do teu clube.',
    },
    {
      title: 'Configuração',
      text: 'Campos, preços, staff, packs e branding. Importação de jogadores quando fizer sentido.',
    },
    {
      title: 'Go-live & formação',
      text: 'Receção e coaches formados; app jogadores activa; suporte nos primeiros dias.',
    },
  ],
  supportEyebrow: 'Suporte',
  supportTitle: 'Operação acompanhada',
  supportLead: 'Equipa Padel1 para clubes em produção — WhatsApp, email e Hub.',
  supportItems: [
    {
      title: 'Onboarding dedicado',
      text: 'Kick-off, checklist e formação da receção.',
    },
    {
      title: 'Canal directo',
      text: 'WhatsApp + info@padel1.app em horário útil.',
    },
    {
      title: 'Actualizações contínuas',
      text: 'Novas features na app jogadores e no Manager sem reinstalação.',
    },
  ],
  faqEyebrow: 'FAQ',
  faqTitle: 'Perguntas frequentes',
  faq: [
    {
      q: 'Substituem o nosso software de reservas?',
      a: 'Com Full / Manager, sim — reservas, academia e staff num só sítio. Com Light, manténs o sistema actual e acrescentas Tour + Manager Lite + app jogadores.',
    },
    {
      q: 'Quanto tempo até estar a funcionar?',
      a: 'Clubes típicos ficam operacionais em dias/semanas após a demo, conforme nº de campos e dados a migrar — não é um projecto de meses.',
    },
    {
      q: 'Os jogadores precisam de app?',
      a: 'Sim, padel1.app (PWA). Reservas, torneios, nível ELO e comunidade ficam no telemóvel — menos fricção na receção.',
    },
    {
      q: 'Há fidelização / contrato mínimo?',
      a: 'Planos indicativos mensais ou anuais. Detalhes de contrato e facturação na demo — sem surpresas na landing.',
    },
    {
      q: 'Organizadores independentes?',
      a: 'Têm página própria (Tour SaaS). Clubes físicos usam esta landing Manager / Full.',
    },
  ],
  footerTagline: 'Software B2B para clubes e resorts — reservas, comunidade e crescimento.',
  footerLinks: 'Páginas',
  footerContact: 'Contacto',
  footerPlayers: 'Jogadores',
  footerHelp: 'Centro de Ajuda',
  footerStore: 'Loja',
  footerRights: 'Todos os direitos reservados.',
}

const en: ClubsLandingCopy = {
  metaTitle: 'Padel1 for Clubs — Club management software | Free demo',
  metaDescription:
    'B2B club software for padel: bookings, courts, payments, tournaments, player DB, ELO, rewards, coaching and reports. Book a free demo.',
  navHome: 'Players',
  navClubs: 'Clubs',
  navOrganizers: 'Organizers',
  navLogin: 'Log in',
  navFeatures: 'Features',
  navPlans: 'Plans',
  navDemo: 'Demo',
  heroEyebrow: 'PADEL1 FOR CLUBS',
  heroTitle: 'Run your club. Grow your community.',
  heroLead:
    'Club management software to lift occupancy, revenue and retention — bookings, tournaments, academy and player app in one stack.',
  ctaDemo: 'Book a free demo',
  ctaFeatures: 'See features',
  mockupCaption: 'Padel1 Manager · Dashboard',
  mockupAlt: 'Padel1 Manager mock dashboard with bookings, tournaments and club metrics',
  featuresEyebrow: 'Benefits',
  featuresTitle: 'Built to sell and run the club',
  featuresLead:
    'Every module solves a front-desk, occupancy or retention problem — not a tech checklist.',
  featuresColFeature: 'Module',
  featuresColBenefit: 'What you gain',
  features: [
    {
      title: 'Online bookings',
      benefit: 'Less WhatsApp at reception; fill off-peak slots.',
    },
    {
      title: 'Court management',
      benefit: 'Pricing, lights and occupancy per court — live ops view.',
    },
    {
      title: 'Payments',
      benefit: 'Member vs guest, pay at club or online — fewer unpaid bookings.',
    },
    {
      title: 'Tournaments & leagues',
      benefit: 'Entries, draws and results synced to the player app.',
    },
    {
      title: 'Players database',
      benefit: 'Club CRM: contacts, levels, history and outreach.',
    },
    {
      title: 'ELO & levels',
      benefit: 'Fair matchmaking and club rankings that keep people playing.',
    },
    {
      title: 'Rewards',
      benefit: 'Loyalty points and catalog — players return and spend at the bar.',
    },
    {
      title: 'Coaching & academy',
      benefit: 'Class types, packs and enrolment without spreadsheets.',
    },
    {
      title: 'Reports',
      benefit: 'Occupancy, revenue and activity — decisions from numbers.',
    },
  ],
  caseEyebrow: 'Case study',
  caseTitle: 'Albufeira Padel Clube',
  caseLead:
    'Public partner live on Padel1 Manager + Tour + player app — real ops, not a trade-show demo.',
  casePartner: 'albufeirapadelclube.pt',
  casePartnerUrl: 'https://albufeirapadelclube.pt',
  caseQuote:
    'We centralised bookings, tournaments and the player community in one system. Reception got time back; courts fill with less friction.',
  caseQuoteAuthor: 'APC team',
  caseQuoteRole: 'Padel1 partner · Albufeira',
  caseStats: [
    { label: 'Courts', value: '5', note: '2 outdoor + 3 indoor' },
    { label: 'Club players', value: '469', note: 'linked in the app' },
    { label: 'Bookings logged', value: '4,116', note: 'platform history' },
    { label: 'Tournaments', value: '143', note: 'Tour / club ops' },
  ],
  casePhotoAlt1: 'Courts at Albufeira Padel Clube',
  casePhotoAlt2: 'Community atmosphere at Albufeira Padel Clube',
  casePlaceholderNote:
    'Figures from the partner’s live Padel1 ops. Short testimonial with the team — full quote on request.',
  formEyebrow: 'Free demo',
  formTitle: 'Book a free demo',
  formLead: 'Tell us about your club. We’ll reply on a business day with a demo slot.',
  formName: 'Name',
  formEmail: 'Email',
  formClub: 'Club',
  formCountry: 'Country',
  formCourts: 'Number of courts',
  formPhone: 'Phone',
  formPhoneOptional: 'optional',
  formSubmit: 'Request demo',
  formSending: 'Sending…',
  formSuccess: 'Request received. We’ll be in touch shortly.',
  formError: 'Could not send. Try again or email info@padel1.app.',
  formPrivacy: 'We only use this to schedule your demo. No spam.',
  plansEyebrow: 'Indicative plans',
  plansTitle: 'Light or Full / Manager',
  plansLead:
    'Hub catalogue prices (ex-VAT). Light if you keep your booking tool; Full to digitise everything.',
  plansMonthly: 'Monthly',
  plansAnnual: 'Annual',
  plansVat: 'Prices ex-VAT · Contact: info@padel1.app',
  plansCtaLight: 'I want Light',
  plansCtaFull: 'I want Full / Manager',
  plansRecommended: 'Recommended',
  installEyebrow: 'Setup',
  installTitle: 'From contract to go-live',
  installLead: 'Guided onboarding — not a six-month project.',
  installSteps: [
    {
      title: 'Discovery & demo',
      text: 'We map bookings, academy, bar and tournaments for your club.',
    },
    {
      title: 'Configuration',
      text: 'Courts, pricing, staff, packs and branding. Player import when useful.',
    },
    {
      title: 'Go-live & training',
      text: 'Front desk and coaches trained; player app live; support in the first days.',
    },
  ],
  supportEyebrow: 'Support',
  supportTitle: 'Hands-on ops support',
  supportLead: 'Padel1 team for live clubs — WhatsApp, email and Hub.',
  supportItems: [
    {
      title: 'Dedicated onboarding',
      text: 'Kick-off, checklist and front-desk training.',
    },
    {
      title: 'Direct channel',
      text: 'WhatsApp + info@padel1.app on business hours.',
    },
    {
      title: 'Ongoing updates',
      text: 'New player-app and Manager features without reinstalling.',
    },
  ],
  faqEyebrow: 'FAQ',
  faqTitle: 'Frequently asked questions',
  faq: [
    {
      q: 'Do you replace our booking software?',
      a: 'With Full / Manager, yes — bookings, academy and staff in one place. With Light, keep your current tool and add Tour + Manager Lite + player app.',
    },
    {
      q: 'How long until we are live?',
      a: 'Typical clubs go live in days/weeks after the demo, depending on court count and data migration — not a months-long project.',
    },
    {
      q: 'Do players need an app?',
      a: 'Yes, padel1.app (PWA). Bookings, tournaments, ELO and community on their phone — less friction at reception.',
    },
    {
      q: 'Is there a lock-in / minimum term?',
      a: 'Indicative monthly or annual plans. Contract details in the demo — nothing buried on the landing.',
    },
    {
      q: 'Independent organizers?',
      a: 'They have their own page (Tour SaaS). Physical clubs use this Manager / Full landing.',
    },
  ],
  footerTagline: 'B2B software for clubs and resorts — bookings, community and growth.',
  footerLinks: 'Pages',
  footerContact: 'Contact',
  footerPlayers: 'Players',
  footerHelp: 'Help Center',
  footerStore: 'Store',
  footerRights: 'All rights reserved.',
}

const es: ClubsLandingCopy = {
  ...en,
  metaTitle: 'Padel1 for Clubs — Software de gestión de club | Demo gratis',
  metaDescription:
    'Software B2B para clubes de pádel: reservas, pistas, pagos, torneos, base de jugadores, ELO, rewards, clases e informes. Reserva una demo gratis.',
  navHome: 'Jugadores',
  navClubs: 'Clubes',
  navOrganizers: 'Organizadores',
  navLogin: 'Entrar',
  navFeatures: 'Funciones',
  navPlans: 'Planes',
  heroTitle: 'Run your club. Grow your community.',
  heroLead:
    'Software de gestión de club para subir ocupación, ingresos y fidelización — reservas, torneos, academia y app de jugadores en un solo ecosistema.',
  ctaDemo: 'Book a free demo',
  ctaFeatures: 'Ver funciones',
  formTitle: 'Book a free demo',
  formLead: 'Cuéntanos sobre tu club. Respondemos en día laborable con hueco de demo.',
  formName: 'Nombre',
  formEmail: 'Email',
  formClub: 'Club',
  formCountry: 'País',
  formCourts: 'Nº de pistas',
  formPhone: 'Teléfono',
  formPhoneOptional: 'opcional',
  formSubmit: 'Pedir demo',
  formSending: 'Enviando…',
  formSuccess: 'Solicitud recibida. Te contactamos pronto.',
  formError: 'No se pudo enviar. Inténtalo de nuevo o escribe a info@padel1.app.',
  plansTitle: 'Light o Full / Manager',
  plansLead:
    'Precios del catálogo Hub (sin IVA). Light si mantienes tu software de reservas; Full para digitalizarlo todo.',
  plansMonthly: 'Mensual',
  plansAnnual: 'Anual',
  footerPlayers: 'Jugadores',
  footerHelp: 'Centro de ayuda',
  footerStore: 'Tienda',
  footerRights: 'Todos los derechos reservados.',
}

const fr: ClubsLandingCopy = {
  ...en,
  metaTitle: 'Padel1 for Clubs — Logiciel de gestion de club | Démo gratuite',
  metaDescription:
    'Logiciel B2B pour clubs de padel : réservations, terrains, paiements, tournois, base joueurs, ELO, rewards, cours et rapports. Réservez une démo gratuite.',
  navHome: 'Joueurs',
  navClubs: 'Clubs',
  navOrganizers: 'Organisateurs',
  navLogin: 'Connexion',
  navFeatures: 'Fonctionnalités',
  navPlans: 'Offres',
  heroLead:
    'Logiciel de gestion de club pour booster occupation, revenus et fidélisation — réservations, tournois, académie et app joueurs dans un seul écosystème.',
  ctaFeatures: 'Voir les fonctionnalités',
  formLead: 'Parlez-nous de votre club. Réponse un jour ouvré avec un créneau de démo.',
  formName: 'Nom',
  formEmail: 'Email',
  formClub: 'Club',
  formCountry: 'Pays',
  formCourts: 'Nombre de terrains',
  formPhone: 'Téléphone',
  formPhoneOptional: 'optionnel',
  formSubmit: 'Demander une démo',
  formSending: 'Envoi…',
  formSuccess: 'Demande reçue. Nous vous contactons bientôt.',
  formError: 'Envoi impossible. Réessayez ou écrivez à info@padel1.app.',
  plansMonthly: 'Mensuel',
  plansAnnual: 'Annuel',
  footerPlayers: 'Joueurs',
  footerHelp: "Centre d'aide",
  footerStore: 'Boutique',
  footerRights: 'Tous droits réservés.',
}

const BY_LANG: Record<Language, ClubsLandingCopy> = { pt, en, es, fr }

export function getClubsLandingCopy(lang: Language): ClubsLandingCopy {
  return BY_LANG[lang] || pt
}
